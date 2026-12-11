# Test: CHANNELS

The CHANNELS module (M470B) at the right of each FADERS bank, and the bank keys on the footer bar.

## Automated

From the XTM ([XTM.WBSps.ca](https://github.com/WardBeckSystems/XTM.WBSps.ca), where this repo is a submodule):

```sh
node tools/module-test.mjs Channels.WBSps.ca
```

It runs what [test/module-test.json](test/module-test.json) lists:

- links: every link in this repo's Markdown and HTML resolves, files tracked by git, `#anchors` on their headings
- browser: the XTM built and opened headless, CONSOLE → FADERS pressed: `.mf-banks` (one CHANNELS module a bank),
  model M470B; no part spilling out of a module, no script error

Exit 0: every part passed or was skipped. A failure says why under the summary table; the screenshot is in the scratch folder.

## By hand

Open the XTM in a window big enough for two racks (quadrants, or the APK.audio theme).

1. Put FADERS in one rack and FADER ROUTE in the other: both show the same bank (channels 1-8), and the footer bar shows
   the keys 1-8 · 9-16 · 17-24, 1-8 lit.
2. Press 9-16 on the CHANNELS module: both racks turn to channels 9-16; the module there has 9-16 lit, and so has the bar.
3. Press 17-24 on the bar: both racks turn to channels 17-24.
4. Pick FADER ROUTE 2 in either rack (the CONSOLE drop-up, Shift + click for the second rack, or a side panel): the
   other rack follows to FADERS 2.
5. One rack only (a small window): the CHANNELS keys still bank the FADERS rack; the bar shows no bank keys.

## Links

[.github/workflows/links.yml](.github/workflows/links.yml) checks every Markdown link on each push, pull request and weekly
(two at a time; a 429 counts as fine). Outside links from here: add `--external` to the command above.
