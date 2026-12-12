# Channels.WBSps.ca

**CHANNELS** (M470B) of the Ward-Beck XTM: the CONSOLE's bank keys on a module. One stands at the right of each FADERS
bank, in the room a rack of ten leaves after its eight M470F faders: a latching key per bank, **1-8 · 9-16 · 17-24**,
lit = the bank it stands in (if it glows it goes). A key pressed banks the console: every rack showing FADER ROUTE,
FADERS or the CONSOLE EQ turns to that bank, so the routing always stands over its own faders. The FADER ROUTE and
CONSOLE EQ racks' CHANNELS modules carry the view keys **ROUTE · EQ · FADER** under the banks, the rack's own lit; the
EQ rack's stands after its eight equalizers, in the same place as in the FADER ROUTE rack.

## Layout

| | |
|---|---|
| `web/channels.ts` | the module (`channelsHtml(bank, views)`), the view keys (`consoleViews`), its click (`channelsClick`: `bankClick` + `viewKeyClick`) and `bankTo(bank)`, which sends `xtm-console-bank` |
| `web/channels.css` | the bank keys' size on the module |

Mounted in [XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca) as `Channels.WBSps.ca/`; drawn by the FADERS
and FADER ROUTE racks ([Faders.WBSps.ca](https://github.com/WardBeckSystems/Faders.WBSps.ca), `web/index.ts`) and the
CONSOLE EQ rack (`web/console-inserts.ts`, an InsertFace's `after`); the XTM's footer
switcher (`src/app/lower-unit-switcher.ts`) does the banking and shows the same banks as keys on the bar while FADER
ROUTE and FADERS are stacked. No Tap code of its own: banking is what the screen shows, nothing is sent.

Test procedure and link check: [TEST.md](TEST.md).

Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
