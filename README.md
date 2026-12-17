# CHANNELS (M470B): the bank keys of the console

Channels.WBSps.ca holds the CHANNELS module (M470B) of the Ward-Beck XTM. The module banks the CONSOLE.

- The XTM shows it at the right of each FADERS bank, in the space that the bucket of ten has after its eight M470F
  faders. The FADER ROUTE and CONSOLE EQ buckets show it too.
- It has no Tap code. Banking changes only what the screen shows. Nothing goes to the Tap.
- The user asked for it (user, 2026-12-10: "maybe a new module that says - Channels and allows the user to bank over
  ... all on a module").
- A wide bucket holds more banks in one row (`banksPerRow`; user, 2026-12-14: "fill it with the others"): their strips,
  one blank plate (`GAP_HTML`), then one CHANNELS module for the row. Its screen shows the channels of the row (1-24),
  and BACK / NEXT step by rows.

## How to use

The console has 128 channels, and a bucket shows eight of them. The M470B picks which eight. The routing, the equalizers
and the faders move together, so a channel always stays below its own routing.

## Controls

| Control | What it does |
|---|---|
| BANK screen | The channels of the bank, and its name on the second row. Push it for the list of all banks. Double-click it to write a name (12 letters); an empty name takes it off. |
| BACK · NEXT | The bank before, the bank after |
| Bank keys | One latching key for each bank: **1-8 · 9-16** and on to **121-128**. The key of the bank on the screen is lit. A key turns each bucket that shows FADER ROUTE, FADERS or the CONSOLE EQ to that bank. Thus the routing stays above its faders. |
| ROUTE · EQ · FADER | The view keys, only on the FADER ROUTE and CONSOLE EQ buckets, below the bank keys. The key of the bucket is lit. A key turns the bucket to that view, at the same bank. |

The footer switcher (`src/app/lower-unit-switcher.ts` in the XTM) does the banking. While FADER ROUTE and FADERS are
stacked, the footer bar shows the same banks as keys.

## Events

| Event | Sent by | Contents |
|---|---|---|
| `xtm-console-bank` | `bankTo(b)`: a bank key | `{bank}` (0 … 15) |
| `xtm-rack-swap` | a view key | `{from, to, page}`: the view of the bucket, the new view, the bank |
| `xtm-bank-names` | the BANK screen, after a new name | none |

## Reuse it

`channelsHtml(bank, views)` gives the module as HTML, and `channelsClick` handles its keys. A bank key only sends the
event `xtm-console-bank`, so any page can use the module to pick a group of eight ([docs/example.ts](docs/example.ts)).

## Files

| File | Job |
|---|---|
| `web/channels.ts` | The module (`channelsHtml(bank, views)`), the view keys (`consoleViews`), the click (`channelsClick`: `bankClick` + `viewKeyClick`) and `bankTo(bank)` |
| `web/channels.css` | The size of the bank keys on the module |
| `module.json` | The card of the module: its name, its guide and where its code is |
| `docs/example.ts` | The shortest use of the module |
| `test/module-test.json` | The checks for `tools/module-test.mjs` (see [TEST.md](TEST.md)) |

The XTM mounts this repo as `Channels.WBSps.ca/`. The FADERS and FADER ROUTE buckets
([Faders.WBSps.ca](https://github.com/WardBeckSystems/Faders.WBSps.ca), `web/index.ts`) and the CONSOLE EQ bucket
(`web/console-inserts.ts`) draw the module through the XTM shell (`src/modules/channels-bank.ts`). This repo gets the
number of channels through the shell (`src/modules/console-size.ts`), not from Faders.WBSps.ca.

## Licence

Licensed under the Apache License 2.0 (see LICENSE and NOTICE). © 2016 Tony Kuzub, contributor and maintainer.
Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca).
