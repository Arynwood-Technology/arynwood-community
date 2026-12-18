import { afterEach, expect, it, vi } from 'vitest'
import { ircConnect, ircDisconnect } from './irc-manager'
import { useAppStore } from '../store/useAppStore'

const sockets: FakeSocket[] = []
class FakeSocket {
  onopen?: () => void; onmessage?: ((e: { data: string }) => void) | null; onclose: (() => void) | null = null; onerror?: (() => void) | null
  sent: string[] = []
  constructor() { sockets.push(this) }
  send(data: string) { this.sent.push(data) }
  close() {}
}
afterEach(() => { ircDisconnect(); vi.useRealTimers(); vi.unstubAllGlobals(); sockets.length = 0 })

function line(raw: string) { sockets.at(-1)?.onmessage?.({ data: JSON.stringify({ type: 'irc', msg: { raw } }) }) }
function ping() { sockets.at(-1)?.onmessage?.({ data: JSON.stringify({ type: 'ping' }) }) }
function lastText() { const m = useAppStore.getState().ircMessages['server'] ?? []; return m.at(-1)?.text ?? '' }

it('treats nicknames such as constructor and __proto__ as ordinary names', () => {
  vi.stubGlobal('WebSocket', FakeSocket)
  ircConnect({ host: 'irc.example.test', port: 6697, nick: 'me', channels: ['#room'] })
  for (const nick of ['constructor', '__proto__', 'toString']) {
    expect(() => line(`:${nick}!u@h PRIVMSG me :hello from ${nick}`)).not.toThrow()
    expect(() => line(`:${nick}!u@h JOIN #room`)).not.toThrow()
  }
  const { ircMessages, ircUsers } = useAppStore.getState()
  expect(Object.prototype.hasOwnProperty.call(ircMessages, 'constructor')).toBe(true)
  expect(Object.prototype.hasOwnProperty.call(ircMessages, '__proto__')).toBe(true)
  expect(ircUsers['#room']).toEqual(expect.arrayContaining(['constructor', '__proto__', 'toString']))
  expect(({} as Record<string, unknown>).polluted).toBeUndefined()
})

it('connects again after a drop, rejoining every room that was open, until Disconnect', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  ircConnect({ host: 'irc.example.test', port: 6697, nick: 'me', channels: ['#room'] })
  sockets.at(-1)!.onopen!()
  line(':server 001 me :Welcome')
  line(':me!u@h JOIN #more')
  expect(useAppStore.getState().ircChannelList).toEqual(expect.arrayContaining(['#room', '#more']))

  sockets.at(-1)!.onclose!()
  expect(useAppStore.getState().ircConnected).toBe(false)
  expect(lastText()).toMatch(/Connection lost\. Connecting again in 2 s/)
  expect(sockets).toHaveLength(1)
  vi.advanceTimersByTime(2_000)
  expect(sockets).toHaveLength(2)
  sockets.at(-1)!.onopen!()
  const hello = JSON.parse(sockets.at(-1)!.sent[0])
  expect(hello.nick).toBe('me')
  expect(hello.channels).toEqual(expect.arrayContaining(['#room', '#more']))
  line(':server 001 me :Welcome back')
  expect(useAppStore.getState().ircConnected).toBe(true)

  // A second drop soon after waits longer; Disconnect cancels the retry.
  sockets.at(-1)!.onclose!()
  expect(lastText()).toMatch(/in 5 s/)
  ircDisconnect()
  vi.advanceTimersByTime(120_000)
  expect(sockets).toHaveLength(2)
})

it('drops a socket that goes silent once the Grove has been heard pinging', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  ircConnect({ host: 'irc.example.test', port: 6697, nick: 'me', channels: ['#room'] })
  sockets.at(-1)!.onopen!()
  line(':server 001 me :Welcome')
  ping()
  vi.advanceTimersByTime(60_000)
  ping()                                   // still alive: the clock starts again
  vi.advanceTimersByTime(69_000)
  expect(sockets).toHaveLength(1)
  vi.advanceTimersByTime(2_000)            // 70 s of nothing
  expect(useAppStore.getState().ircConnected).toBe(false)
  vi.advanceTimersByTime(2_000)
  expect(sockets).toHaveLength(2)
})

it('keeps a quiet socket open when the Grove never pings (an older Grove)', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  ircConnect({ host: 'irc.example.test', port: 6697, nick: 'me', channels: ['#room'] })
  sockets.at(-1)!.onopen!()
  line(':server 001 me :Welcome')
  vi.advanceTimersByTime(600_000)
  expect(sockets).toHaveLength(1)
  expect(useAppStore.getState().ircConnected).toBe(true)
})

it('does not retry a first connection that never reached the IRC server', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  ircConnect({ host: 'nowhere.test', port: 6697, nick: 'me', channels: ['#room'] })
  sockets.at(-1)!.onopen!()
  sockets.at(-1)!.onmessage!({ data: JSON.stringify({ type: 'error', message: 'Could not connect to nowhere.test:6697' }) })
  sockets.at(-1)!.onclose!()
  vi.advanceTimersByTime(120_000)
  expect(sockets).toHaveLength(1)
})

it('reconnects under the nick chosen with /nick', () => {
  vi.useFakeTimers()
  vi.stubGlobal('WebSocket', FakeSocket)
  ircConnect({ host: 'irc.example.test', port: 6697, nick: 'me', channels: ['#room'] })
  sockets.at(-1)!.onopen!()
  line(':server 001 me :Welcome')
  line(':me!u@h NICK newme')
  sockets.at(-1)!.onclose!()
  vi.advanceTimersByTime(2_000)
  sockets.at(-1)!.onopen!()
  expect(JSON.parse(sockets.at(-1)!.sent[0]).nick).toBe('newme')
})
