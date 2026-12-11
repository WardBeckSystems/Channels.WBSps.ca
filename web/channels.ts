/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * CHANNELS (M470B): the CONSOLE's bank keys on a module (user, 2026-12-10: "maybe a new module that says - Channels and
 * allows the user to bank over ... all on a module"). One stands at the right of each FADERS bank, in the room the
 * rack of ten leaves after its eight M470Fs: a latching key per bank, 1-8 · 9-16 · 17-24, lit = the bank it stands in
 * (if it glows it goes: the bank on screen). A key pressed banks the console: the switcher (src/app/lower-unit-switcher.ts,
 * 'xtm-console-bank') turns every rack showing FADER ROUTE or FADERS to that bank, so the routing stays over its faders.
 */

import { module } from '../../src/modules/wbs-module';
import { CHANNELS } from '../../Faders.WBSps.ca/web/faders';

/** channels to a bank: a rack of eight */
export const BANK = 8;
/** the console's banks */
export const BANKS = Math.ceil(CHANNELS / BANK);
/** "1-8", "9-16", "17-24" */
export const bankLabel = (b: number): string => `${b * BANK + 1}-${Math.min((b + 1) * BANK, CHANNELS)}`;
/** the bank channel n is in (0: 1-8) */
export const bankOf = (n: number): number => Math.floor((n - 1) / BANK);

/** The CHANNELS module of bank `bank`, its key lit. */
export function channelsHtml(bank: number): string {
  return module({
    model: 'M470B',
    does: 'CHANNELS',
    cls: 'mf-banks',
    attrs: { 'data-mf-bank': bank, 'aria-label': `CHANNELS: bank ${bankLabel(bank)}` },
    groups: [{
      cols: 1,
      keys: Array.from({ length: BANKS }, (_, b) => ({
        label: bankLabel(b),
        title: `CHANNELS ${bankLabel(b)}: both console racks to this bank`,
        on: b === bank,
        attrs: { 'data-bank-key': b },
      })),
    }],
  });
}

/** Bank the console: every rack showing FADER ROUTE or FADERS to bank `b` (the switcher listens). */
export function bankTo(b: number): void {
  window.dispatchEvent(new CustomEvent('xtm-console-bank', { detail: { bank: Math.max(0, Math.min(BANKS - 1, b)) } }));
}

/** A click on a CHANNELS key: the console banked (true: handled). */
export function bankClick(e: Event): boolean {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks [data-bank-key]');
  if (!k) return false;
  e.stopPropagation();
  bankTo(+k.dataset.bankKey!);
  return true;
}
