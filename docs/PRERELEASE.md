# Arynwood Grove release notes

Version: `0.7.7`

Arynwood Community is now **Arynwood Grove**: "The Grove, your community – your choices." A Community 0.3 install upgrades in place.

## 0.7.7

A maintenance release. Nothing changes for members, and an update keeps your data and settings.

Updates

- **The server runs on current packages:** FastAPI 0.168.4, Starlette 1.11.2, Pydantic 2.14.4, Uvicorn 0.58 and python-socks 3.2.2, from the hash-locked list.
- **The members' page is built with current tools.** This clears published advisories in Vite, cross-spawn and minimatch. They run only when the page is built, never on a Grove server or in a member's browser.

## 0.7.6

Fixes

- **Chat stays connected.** Public chat, and the host's own IRC client, dropped after a few minutes in a quiet room and never came back: the Grove sent the page nothing while nobody talked, so nginx (after five minutes) and Cloudflare closed the idle connection, and the page didn't try again. The Grove now tells the page it is alive every 25 seconds. A connection that drops anyway, from a phone that slept, a change of network or a server restart, connects again on its own after 2, 5, 10, 30 and then every 60 seconds, and at once when the network comes back or the page is shown again; it rejoins the rooms that were open and keeps a nickname changed with /nick. An IRC server that stops answering is dropped after about five minutes instead of hanging. **Disconnect** and /quit stay disconnected.

Changes for the host

- **Package and service metadata.** The members' page package names its description, licence (AGPL-3.0-only), homepage and repository, and every systemd unit links to `deploy/README.md`, which `systemctl status` shows. The README and the package name Arynwood LLC as the copyright holder.

## 0.7.5

Changes for the host

- **Minimum key strengths for HTTPS and backups.** New certificates are requested as ECDSA P-256. When the installer sets up HTTPS, or the Grove's address changes, it checks the certificate's public key: RSA must be at least 2048 bits, ECDSA must use P-256, P-384 or P-521, and any other key type is refused. An update leaves the existing certificate as it is. To replace a refused certificate: `sudo certbot renew --cert-name <domain> --key-type ecdsa --elliptic-curve secp256r1 --force-renewal`. Off-site backups over SFTP require RSA keys of at least 2048 bits, accept only Ed25519, NIST ECDSA and RSA-SHA2 keys, and refuse a custom SFTP command.
- **Python packages come from a hash-locked list.** Installs and updates use `requirements.lock` with `pip --require-hashes`, so a server gets exactly the versions that were tested.
- **The build attestation is a release file.** Each release carries `arynwood-grove-<version>_provenance.intoto.jsonl`. With it beside a download, add `--bundle arynwood-grove-0.7.5_provenance.intoto.jsonl` to `gh attestation verify` to check the download against the release's own copy.

Updates

- **FastAPI 0.162.0, Starlette 1.10.0 and python-socks 3.2.0.** pip-audit found no known vulnerabilities in either lock file when they were updated.
- **The members' page is built with Vite 8, TypeScript 6 and ESLint 10**, with React 19.3.1.

## 0.7.4

Changes for the host

- **Release files are verified before installation changes the server.** When using `--from file.tar.gz`, put `file.tar.gz.sha256` beside it; the checksum file must name `file.tar.gz`. A missing or mismatched checksum stops installation before any server changes.
- **Release downloads require HTTPS.** `GROVE_RELEASE_BASE` must start with `https://`; redirects from HTTPS to HTTP are refused.

## 0.7.3

Fixes

- **Drafts count toward a space's room.** What someone types in the editor is kept as a draft until they save it, and drafts weren't counted: a member could keep a large draft of each small file, past the space's storage limit and the server's free-space reserve. Drafts now count like files. A draft that would go past the limit is refused with the usual "This space is full" message, and what was typed stays in the editor; a draft that gets smaller is always kept.
- **Website imports end on time.** A site that answered very slowly, a little at a time, could keep an import going long past its ten-minute limit. The limit now holds while a page is still arriving.
- **Built with Node.js 22.23.4**, the October 21 security release. Node only builds the members' page; a Grove server doesn't run it.

## 0.7.2

Fixes

- **Website previews in Safari.** In Safari and other WebKit browsers, previews of a website (the site editor, Preview & notes, and each site's card in Webmaster tools) showed the pages without their stylesheets or pictures. A preview's pages are now allowed their own files by the preview's address, which WebKit honours in a sandboxed frame, and they still can't load anything else. Checked in WebKit and Chrome.
- **Upgrading a Community 0.3 server to 0.7.** Its service still names the `nkn/` folder, which 0.7 doesn't ship, so systemd refused to start the new version and `upgrade-from-community.sh` rolled back. The script now keeps an empty `nkn/` folder when the old install had one.

## 0.7.1

Finding your way

- **A menu down the side.** The header and its rows of buttons are now one menu on the left, behind **Menu** on a phone. The space and **Invite members** are at its top, then the website card (**Webmaster tools**, or **Website preview**), then the pages in three groups: **Talk** (Public chat, Messages, Updates, Board, and Mail for the host), **Organize** (Overview, Calendar, Tasks, Lists, Notes, Files) and **Settings** (People & identity, Grove admin, Look & feel, Workspace setup). Your name and **Sign out** are at the bottom. In the site editor the menu waits behind its button, so the editor has the whole width.

Websites

- **Websites first.** Webmaster tools lead with a card for each site, showing its front page live, with **Preview & notes**, **Open editor** and **Publish**. Members see the same cards. Bringing a site in is done once, so **Bring in a website** is folded behind its arrow, open only while there's no website yet; **Tools** and **Help** fold the same way.
- **Make a one-page site** is in **Tools**, and answers beside its button. A space that already has one is told where it is, with buttons to open it, instead of a refusal shown at the top of the page.

Lists

- **Tabs for whose lists.** **Grove** for the shared lists, **You**, and a tab for each person with lists; **Someone else** opens anyone's. Each tab's lists are down the side with how much is left, and one list is open: tick things off, add to it, and click an item's words to change them. Done items fold away. The pencil renames a list, describes it, or hands it to someone or to the Grove; the person a list is for can do that too, and clear items others added to it. The Calendar shows lists the same way, in place of every list at once.

Public chat

- **It stays in the Grove's room**, for everyone, the host included: it doesn't join, list or message other rooms, or reach ChanServ. The host's full IRC client is only on a Grove without a room.
- **Private on the IRC network.** Unless an owner opens it in Grove admin (**Who can find and join**), the room is left off the network's channel list and locked with a key only the Grove knows, so nobody wanders in from another IRC app. The Grove puts this in place whenever a member in the room is a channel operator. `GROVE_CHAT_KEY` takes a key the network's admin set.

Notifications

- **For new messages and Public chat**, chosen by each person on each device: in People & identity, with **Notify me** on Messages, or beside Public chat. Public chat can notify when you're mentioned (your nickname, or a message to you alone) or for every message. They come while the Grove is open in a tab, and not for what you're already reading.

## 0.7.0

Websites

- **The site editor.** **Open editor** on a site in Webmaster tools shows its files, their code and a live preview side by side. The preview follows what you type on any page, styles and scripts included, before anything is saved; style changes swap in without reloading. Unsaved work is kept on the server as a draft as you type, seen only by you, so closing the page loses nothing, and **Save** makes it a new version for everyone. Add pages (blank, or a copy of one), folders and pictures from the file list, click anything in the preview to find it in the code, and publish without leaving. If someone saves a file after your draft of it began, the editor offers their version or yours; every version stays in Files.
- **Preview & notes.** Everyone in the Grove sees a site before it's published, at computer, tablet and phone sizes, and the preview reloads by itself, where they'd scrolled to, whenever a webmaster saves. **Add a note**, click the part of the page it's about, and say what should change or suggest new wording. Each note is pinned where it was made. Webmasters see notes as they're left, find them in the code, put suggested wording in place with one click, reply and mark them done. Adding, closing and deleting notes is in the activity log.

Messages

- **Files in Messages.** Attach any file up to 50 MB with the paperclip, or drop or paste it in, up to six a message. Files go in pieces that pick up after a dropped connection, only the two people in the conversation can download them, and they always download rather than open in the Grove. Files never sent go with the daily sweep.
- **Private messages are gone.** The host's NKN peer-to-peer inbox is removed, with its server bridge and its Node.js library: releases are smaller, and servers no longer need Node.js. Messages, between members, stays. An old NKN identity file is left where it was, unused; `/community/messages` now opens Messages.

Files

- **CSV and TSV files open as a table**: the first row as headings, columns of numbers lined up on the right, the first 500 rows shown. **Show as text** shows the file as it is.

Fixes

- Live updates share one connection per page, and website notices travel on each member's Messages connection. A Grove reached without HTTP/2, such as one on this computer, no longer stops loading when a few of its pages are open at once.

## 0.6.1

- **Messages.** Private conversations between two members who share a space, with photos: up to six a message, shrunk to 4096 pixels across, and kept without location or camera details. Only the two people can read a conversation; owners and managers can't, and the activity log doesn't mention it. Unread messages are counted in the menu, and new ones arrive without reloading. The host's own peer-to-peer inbox is still **Private messages**, under host tools.
- **Private messages work on servers.** Releases now include the library the host's peer-to-peer inbox uses, so it runs wherever the server has Node.js 20.19+ or 22.12+, without `./setup.sh`.
- In Private messages, a chosen picture or file now waits beside the message box until you press **Send**, and can be removed first. Photos are shrunk to 2048 pixels across before they go, leaving location and camera details behind, so a phone's photos fit; a GIF goes as it is. Pictures and files can be up to 2.5 MB, up from 2 MB and 1 MB. A peer on an older Grove sees a file over 1 MB as an unsupported attachment.

## 0.6.0

Websites

- **A website at the Grove's address.** Each Grove can show a static website at its own address, such as `https://roguefest.arynwood.com/`, with the members' page at `/community`. **Webmaster tools** brings a site in from its address, as a .zip, or as a one-page starter made from the Grove's branding; it's edited in Files and previewed whole, links, scripts and 404 page included. **Publish** puts it live straight away; the last ten versions are kept to put back, and it can be taken down. Pages are served with clean addresses, as on Cloudflare Pages, and their scripts run walled off from members' sign-ins.
- **Webmasters.** Owners look after the website, and can make anyone a webmaster in Grove admin to look after it with them. Only they change a space's Website folder and publish. Everyone in the Grove can open **Website preview**. Managers are no longer webmasters unless an owner makes them one.
- Editor previews now resolve a site's own addresses (`/styles.css`), and preview links last an hour.

Look & feel

- **Owners choose the Grove's look** from the members' page: name and words, light or dark colours with readable contrast worked out, the login page's colour and picture, type, corners and logo. **Start from your website** suggests it all from the Grove's website. The host's `GROVE_BRAND_*` settings are the starting look, and **Back to the host's look** returns to them.
- A branded Grove's Overview banner shows its own logo rather than the Arynwood tree.

## 0.5.5

- **The calendar opens on the month.** A space's home is the month, with the chosen day's hours on the right and its tasks and lists under the month. Choose a day to see its schedule; **Today** comes back to today. On a phone the month comes first, then the day, then tasks and lists, and dots mark what's scheduled.

## 0.5.4

- The spreadsheet table editor, and **New spreadsheet** and **New document** in Files, are held back until documents and spreadsheets have proper editors. CSV and Markdown files open in the text editor as before.
- Workspace setup stays. Its trackers are CSV files: download one, edit it in a spreadsheet program, and upload it with the same name as a new version. The kits' guides say so.

## 0.5.3

Members

- **Public chat.** A Grove that names an IRC room (`GROVE_CHAT_CHANNEL`, e.g. `#RogueFest`) opens it to every member from the Grove. Each member starts with a nickname from `GROVE_CHAT_NICK` (every `#` a random digit, e.g. `RogueGuest###`) and can change it. The browser chooses only the nickname: the server, port and room come from the Grove's settings (`GROVE_CHAT_SERVER`, default `irc.arynwood.com:6697`), no IRC password is sent, and each member may hold two connections at once. Without a room, Public chat is the host's own IRC client, as before.
- "IRC rooms" is now **Public chat**, and "Space discussion" is now each space's **Updates**: a log of news, which a Grove can rename with `GROVE_LOG_NAME` (RogueFest's is the Event journal). Conversation belongs in Public chat.
- An unbranded Grove's welcome badge says "Arynwood Grove" rather than "Grove 0.4".

Producers

- **Workspace setup**, for space owners: stage an independent film festival or a client project in a space, with department checklists, operating notes, setup tasks, a decisions board, folders, documents and empty CSV trackers. An optional opening date adds proposed milestones. A kit is staged once per space, all at once or not at all. See docs/PRODUCER-WORKSPACE.md.
- **Spreadsheets**: CSV files open as editable tables, saved as new versions, with income, expense and net totals per currency for budget tables. Files has **New spreadsheet** and **New document**.
- `scripts/export_workspace.py` writes a kit as a .zip for review, without a Grove.

Docs

- docs/MANUAL.md: a manual for members, owners and server operators.

Workspace setup keeps its receipts in a table of its own, so a Grove rolled back to 0.5.2 keeps working on the same database.

## 0.5.2

Servers

- **Off-server copies.** `sudo arynwood-grove offsite setup <repository>` copies every Grove on the server off it each night with restic: to a Hetzner Storage Box or any SFTP server, S3, B2 or R2.
  - Each copy holds the database, everyone's files, the settings and the nginx sites.
  - The copies are encrypted and deduplicated. 14 daily, 8 weekly and 12 monthly copies are kept.
  - `offsite restore` puts a Grove back from a copy, on the same server or on a new one. The data it had is kept aside.
  - `offsite status`, `list`, `run`, `check`, `on` and `off`. `arynwood-grove status` shows the last off-server copy.

## 0.5.1

Servers

- **Several Groves on one server.** `arynwood-grove create NAME --domain …` adds a Grove with its own service, system user, data, settings and port, limited to 768 MB of memory. All of them share one copy of each release. `arynwood-grove list` shows them all, and `--grove NAME` runs any command for one of them.
- `arynwood-grove update --all` updates one Grove first (`--canary NAME`), and the rest only once it runs the new release. `backup --all` backs them all up.
- The management command always comes from the newest release on the server, so rolling one Grove back never takes commands away from the others.
- A new Grove's installer refuses a port something else already listens on.
- The installer and `arynwood-grove` work under a strict umask, such as 077 on a hardened server. Before, the release folder came out unreadable to the service, which then never started.

A server installed with 0.5.0 or earlier updates as usual (`arynwood-grove update`), and its Grove keeps its paths and has no name.

## 0.5.0

Running a Grove for a group

- **Grove roles.** The host is always an owner. Owners make people owners, managers or members; everyone else comes in as a member. Managers use everything in Grove admin except appointing people.
- **Grove admin**: everyone in the Grove, every space (including ones members start), disk use, and the activity log. The log records who did what and when, including sign-ins; private items are counted, never shown. Owners can stop members starting spaces.
- **Branding**: a Grove's name, tagline, logo, website and shop links, and a full colour theme from three colours, with readable contrast worked out automatically (`GROVE_BRAND_*`).
- **The wish lamp**, small in the bottom right: anyone can wish for a change. Owners and managers see wishes in Grove admin, and they are emailed to `GROVE_WISH_EMAIL` when the server can send mail.
- `GROVE_HOST_TOOLS=off` hides Mail, IRC and Private messages, which use the host's own accounts, on a Grove run for someone else.

Files

- **Files** in every space: folders, uploads of up to 2 GB that resume after a dropped connection, earlier versions kept, and a 30-day trash. Room for each space is set by `GROVE_SPACE_STORAGE_MB`.
- **An editor for text files**, with HTML, CSS, JavaScript, JSON and Markdown highlighting. Saving makes a new version and never overwrites someone else's newer save. HTML pages preview as you type, with their styles and images and with scripts off.
- **Webmaster tools** (owners and the webmasters they choose): bring a website in from its address, from a .zip, or as a one-page starter; edit it in Files; preview the whole site; and publish it at the Grove's address, with earlier versions to put back. Everyone in the Grove can preview it. Imports read only the same site, follow robots.txt, and never reach private addresses.

Servers

- The installer's nginx site accepts upload pieces of up to 10 MB. Sites made by an older installer or by hand still work, with smaller pieces; see deploy/README.md.
- New settings: `GROVE_HOST_TOOLS`, `GROVE_WISH_EMAIL`, `GROVE_SPACE_STORAGE_MB`, `GROVE_FILE_MAX_MB`.
- Back up `files/` in the data folder off the server too: the daily copy holds the database only.

Roles, the activity log, files, wishes and imports are tables of their own, so a Grove rolled back to 0.4.2 keeps working on the same database.

## 0.4.2

Added

- Managing a space (Manage space, or People & identity): owners rename it and give it a topic, which every member sees under its name, and can delete it for everyone after typing its name. Members' open pages move to another space and say why.
- Member roles: owners make other members owners, or members again. A space always keeps at least one owner, so the only owner can neither step down nor leave; with two owners, either can do both.
- Assigning tasks from the Calendar as well as Tasks, with the assignee shown on each goal. A private task can be assigned only to its author, the only person who can see it.

Topics are kept in a table of their own, so a Grove rolled back to 0.4.1 keeps working on the same database.

## 0.4.1

Fixes

- Private messages: importing an identity (seed or wallet file) was refused by the Grove's own cross-site request guard. It now sends the guard header like every other change, and a test checks every change the members' page makes for it.
- Three member avatar colours were too light for their white initials. All eight now meet the 4.5:1 contrast standard.

Servers

- `upgrade-from-community.sh` also updates a Grove that was upgraded in place from Community 0.3, which doesn't have the `arynwood-grove` command: run it again with the new release file. The kept folder is named after the version it replaced.

Housekeeping

- Dependency updates within their current versions (React 19.3, Vite 7.3, ESLint 9.39 and others), including the fix for the source-map-js advisory GHSA-68fv-2mgg-jv7q. npm audit and pip-audit report no known vulnerabilities.
- Code changes for the updated React lint rules.

## 0.4.0

Servers and sharing

- One-command server install for Ubuntu and Debian (`deploy/install.sh`): service user, nginx, Let's Encrypt, daily backups, and the `arynwood-grove` command (status, update, rollback, backup, restore, password recovery codes). Updates are checksum-verified, and an update that fails to start is undone automatically.
- The installer prints a setup link with a one-time code, so only the person installing can create the host account.
- A new Grove's first page offers **Join a Grove** (paste an invitation link) or **Create your Grove**.
- **Your Grove's address** (People & identity, host only): enter your domain, see the DNS record to add, and move the Grove there with HTTPS; the old address forwards. Also `sudo arynwood-grove set-domain`.
- The IRC page connects to irc.arynwood.com (`#general`) by default.
- Public invite links: one reusable link per space that anyone can use to join, which the owner can replace or turn off. One address can open only a few accounts through it in 15 minutes.
- Live updates: a change by anyone reaches every open page in the space within about a second, instead of on the next poll.
- `GROVE_PUBLIC_URL` makes invite links name the server's address.
- `deploy/upgrade-from-community.sh` upgrades a Community 0.3 server in place. Members stay signed in, 0.3 invitation links keep working, and `COMMUNITY_*` settings and `community.sqlite3` are still read.

Design

- The Grove look: charcoal surfaces and green-teal light from the tree logo. The page for members is Community only, with a calendar-first layout and a day planner.

Fixes

- Password recovery through a host-issued code (`arynwood-grove recovery-code`).

## 0.3.0

Design

- New Arynwood look: medium-dark grays, with light teal for actions and plum and slate for highlights, all taken from the tree logo. The tree logo appears in the sidebar, sign-in screen, Today banner, favicon and desktop icon.
- Peer-to-peer messaging is now called **Message** throughout the app (address, identity, Go online). The old `/p2p` address redirects to `/message`.

Fixes

- The product stylesheet was missing, so every page rendered unstyled. The full design is now in place, including the phone layout and the mobile menu.
- Members saw a stray “0” in the sidebar.
- Invite links now work for people who already have an account, and for people who are already signed in. Signing up through an invite no longer reports “Invite expired”.
- People with no spaces were stuck on “Opening your space…”. They now get a “Start a space” screen.
- An expired session now returns you to sign-in instead of failing silently.
- Google Fonts was blocked by the app’s own Content Security Policy. Fonts are now local-first.
- Background polling moved keyboard focus while a dialog was open. Escape closed every open dialog at once.
- Non-owners saw an invite button that always failed.
- Message: the page crashed when browser storage was full. Peers could send non-image content for image display. Incoming messages were missed while you were on other pages.
- IRC: a `/nick` collision after connecting renamed you to the wrong nick. Values from the browser could inject extra IRC commands.
- Mail: server errors were hidden, and the inbox showed as empty. Mail requests blocked the server. The app picked a hard-coded personal address as the default account. Account names were not validated.
- `HEAD` requests to pages returned 405.

Additions

- Settings: people in the space, owners can remove members, members can leave, password change, and connection status.
- Search in the top bar, space creation, a space switcher that remembers your choice, and chat that scrolls to the newest message.
- In-app mail compose and reply over SMTP.
- Unread badges for IRC and Message.
- Desktop launcher and installer (`desktop/`).
- 21 backend tests (up from 4), and an end-to-end browser pass on desktop and phone sizes.

Housekeeping

- Removed 648 lines of unused code (the old browser-only calendar page).
- Removed Tailwind, which was not used.
- Pinned Python dependencies. Fixed all npm audit findings (frontend and the Message bridge are now at 0). pip-audit reports no known vulnerabilities.
- The database, wallet, IRC config and `.env` are created readable by your user only.
- Built assets are cached long-term; pages are always revalidated.

## Still before a public beta

- Automated backups and a restore command
- Import from a JSON export, with validation and schema migrations
- Email delivery for invites, and password recovery (needs SMTP on the host)
- Audit history for membership changes and deletions
- Attachments, with storage limits
- A documented HTTPS deployment (reverse proxy config), plus update checks
- Manual testing on mobile Safari and Android Chrome, and with a live IMAP account, IRC server and Message contact

## Product decisions

- Spaces are the main product boundary. Members see only spaces they joined.
- Mail, IRC, and Message are host connections. They are not exposed as shared credentials.
- The release favors reliable local ownership over broad integrations.
- Public messaging should stay short: “Stay in touch. Make plans. Keep things in order.”
