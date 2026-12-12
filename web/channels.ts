/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * CHANNELS (M470B): the CONSOLE's bank keys on a module (user, 2026-12-10: "maybe a new module that says - Channels and
 * allows the user to bank over ... all on a module"). One stands at the right of each FADERS bank, in the room the
 * rack of ten leaves after its eight M470Fs: a latching key per bank, 1-8 · 9-16 · 17-24 · 25-32 · 33-40 · 41-48 (25-48 since 2026-12-12), lit = the bank it stands in
 * (if it glows it goes: the bank on screen). A key pressed banks the console: the switcher (src/app/lower-unit-switcher.ts,
 * 'xtm-console-bank') turns every rack showing FADER ROUTE, FADERS or the CONSOLE EQ to that bank, so the routing stays
 * over its faders. The FADER ROUTE and CONSOLE EQ racks carry the console's view keys under the banks (consoleViews),
 * the EQ rack's after its eight equalizers (user, 2026-12-12: "when in console mode, I would like to see the channel and
 * eq selectors with the EQ as well"); every one of them is drawn from here and banks the one console.
 */

import { module } from '../../src/modules/wbs-module';
import { CHANNELS } from '../../Faders.WBSps.ca/web/faders';

/** channels to a bank: a rack of eight */
export const BANK = 8;
/** the console's banks */
export const BANKS = Math.ceil(CHANNELS / BANK);
/** "1-8", "9-16" … "41-48" */
export const bankLabel = (b: number): string => `${b * BANK + 1}-${Math.min((b + 1) * BANK, CHANNELS)}`;
/** the bank channel n is in (0: 1-8) */
export const bankOf = (n: number): number => Math.floor((n - 1) / BANK);

/** The CHANNELS module of bank `bank`, its key lit. */
/** `views`: the rack's own view keys under the banks (the FADER ROUTE rack: ROUTE lit, EQ; user, 2026-12-10: "the top
 *  row … then be buttons for routing, for eq") */
export function channelsHtml(bank: number, views: { label: string; title: string; on: boolean; to: string }[] = []): string {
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
    }, ...(views.length ? [{
      cols: 1,
      keys: views.map((v) => ({ label: v.label, title: v.title, on: v.on, attrs: { 'data-rack-to': v.to } })),
    }] : [])],
  });
}

/** a rack of the console's triangle: the routing, the equalizers, the faders */
export type ConsoleView = 'fadersroute' | 'consoleeq' | 'faders';

/** The console's view keys under the banks, the rack's own lit: ROUTE · EQ · FADER (user, 2026-12-10: "this is missing
 *  the FADER in the M470B") */
export const consoleViews = (on: ConsoleView) => ([
  ['ROUTE', 'ROUTE: this rack, the bank routing (M470R)', 'fadersroute'],
  ['EQ', 'EQ: this rack, the bank equalizers', 'consoleeq'],
  ['FADER', 'FADER: this rack, the bank faders (M470F)', 'faders'],
] as const).map(([label, title, to]) => ({ label, title, on: to === on, to }));

/** A click on a CHANNELS module in the rack showing `from`: a bank key banks the console, a view key turns the rack
 *  (true: handled) */
export function channelsClick(e: Event, from: string): boolean {
  if (bankClick(e)) return true;
  const bk = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks')?.dataset.mfBank;
  return bk !== undefined && viewKeyClick(e, from, +bk);
}

/** A click on a CHANNELS view key: the rack it is on turns to that view, the same bank (true: handled). */
export function viewKeyClick(e: Event, from: string, bank: number): boolean {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks [data-rack-to]');
  if (!k) return false;
  e.stopPropagation();
  const to = k.dataset.rackTo!;
  if (to !== from) window.dispatchEvent(new CustomEvent('xtm-rack-swap', { detail: { from, to, page: bank } }));
  return true;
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
