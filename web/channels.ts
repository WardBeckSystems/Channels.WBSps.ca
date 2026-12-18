/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * CHANNELS (M470B): the bank keys of the CONSOLE on one module.
 *
 * Why: the user asked for it (user, 2026-12-10: "maybe a new module that says - Channels and allows the user to bank
 * over ... all on a module"). One CHANNELS module stands at the right of each FADERS bank, in the space that the rack
 * of ten has after its eight M470F faders.
 *
 * - The banks are sixteen dot-matrix buttons under BANK, two a row, nothing else (user, 2026-12-17: "i would like to
 *   see just 16 dot matrixes as buttons", "no next and back", "BANK BOOM"): the module's own bank lit green, the others
 *   red; a press banks the console; a double-click names the bank. Before: a ring on a red two-row screen with BACK / NEXT (dot-step.ts; user, 2026-12-13: "Make the console
 *   128 channels wide", 16 banks: 1-8 … 121-128). The screen shows the module's own bank and its name; a click on it
 *   gives the whole list, a pick banks the console. Before 2026-12-14 it was one latching key per bank (six).
 * - A key banks the console. The switcher (src/app/lower-unit-switcher.ts, 'xtm-console-bank') turns each rack that
 *   shows FADER ROUTE, FADERS or the CONSOLE EQ to that bank. Thus the routing stays above its faders.
 * - The FADER ROUTE and CONSOLE EQ racks show the view keys of the console below the banks (consoleViews). On the EQ
 *   rack, the module stands after the eight equalizers (user, 2026-12-12: "when in console mode, I would like to see
 *   the channel and eq selectors with the EQ as well").
 *
 * This file draws each CHANNELS module, and each one banks the same console. Used by: Faders.WBSps.ca/web/index.ts
 * and console-inserts.ts (through src/modules/channels-bank.ts), src/app/lower-unit-switcher.ts.
 */

import { module } from '../../src/modules/wbs-module';
import { CHANNELS } from '../../src/modules/console-size';
import { dotName } from '../../src/views/xtm/lib/dot-name';

/** The number of channels in a bank: one rack of eight. Why: the banks, the racks and the switcher count in eights. */
export const BANK = 8;
/** The number of banks of the console. Why: the module shows one key for each bank. */
export const BANKS = Math.ceil(CHANNELS / BANK);
/** Gives the label of bank `b`: "1-8", "9-16" … "121-128". Why: the keys and the footer bar show this label. */
export const bankLabel = (b: number): string => `${b * BANK + 1}-${Math.min((b + 1) * BANK, CHANNELS)}`;
/** The localStorage key of the user's bank names: { "<bank>": "NAME" } (so in the whole-console .WBS too). */
const NAMES_KEY = 'xtm.banks.names';
/** Reads the user's bank names. */
function bankNames(): Record<string, string> {
  try { const v = JSON.parse(localStorage.getItem(NAMES_KEY) || '{}'); return v && typeof v === 'object' ? v : {}; } catch { return {}; }
}
/** Gives the user's name of bank `b` ("" for none). */
export const bankName = (b: number): string => bankNames()[String(b)] ?? '';
/** Gives the key label of bank `b`: its channels, then the user's name after them ("9-16 DRUMS"). */
export const bankKeyLabel = (b: number): string => { const n = bankName(b); return n ? `${bankLabel(b)} ${n}` : bankLabel(b); };
/** Sets the user's name of bank `b` ("" takes it off). */
function setBankName(b: number, name: string): void {
  const all = bankNames();
  const v = name.trim().toUpperCase().slice(0, 12);
  if (v) all[String(b)] = v; else delete all[String(b)];
  try { if (Object.keys(all).length) localStorage.setItem(NAMES_KEY, JSON.stringify(all)); else localStorage.removeItem(NAMES_KEY); } catch { /* private window */ }
}

/** Gives the label of `per` banks from bank `b`: "1-24" (one bank: bankLabel). Why: a wide rack holds more banks than one. */
export const banksLabel = (b: number, per = 1): string => `${b * BANK + 1}-${Math.min((b + per) * BANK, CHANNELS)}`;
/**
 * Double-click a bank button: rename the bank in place (user, 2026-12-14: "double clicking one of these should start
 * renaming it"). Enter or
 * leaving keeps it, Esc gives up, an empty name takes it off. Every CHANNELS module shows it at once.
 */
function renameOnDblClick(e: MouseEvent): void {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks .mf-bank-dm');
  if (!k || k.querySelector('input')) return;
  e.preventDefault();
  e.stopPropagation();
  const b = +k.dataset.bankKey!;
  const was = k.innerHTML;
  k.innerHTML = `<input class="mf-bank-edit" maxlength="12" spellcheck="false" aria-label="Name of bank ${bankLabel(b)}">`;
  const box = k.querySelector<HTMLInputElement>('input')!;
  box.value = bankName(b);
  for (const t of ['click', 'dblclick', 'pointerdown'] as const) box.addEventListener(t, (x) => x.stopPropagation());
  let done = false;
  const end = (keep: boolean) => {
    if (done) return;
    done = true;
    if (keep) setBankName(b, box.value);
    k.innerHTML = was;
    // every M470B at once
    document.querySelectorAll<HTMLElement>('.mf-banks .mf-bank-dm').forEach((x) => {
      const m = x.closest<HTMLElement>('.mf-banks')!;
      x.outerHTML = bankDot(+x.dataset.bankKey!, +m.dataset.mfBank!, +(m.dataset.mfPer || 1));
    });
    window.dispatchEvent(new CustomEvent('xtm-bank-names'));
  };
  box.addEventListener('keydown', (x) => { x.stopPropagation(); if (x.key === 'Enter') end(true); else if (x.key === 'Escape') end(false); });
  box.addEventListener('blur', () => end(true));
  box.focus();
}
if (typeof document !== 'undefined') document.addEventListener('dblclick', renameOnDblClick, true);

/**
 * Gives the banks that one row of a rack `across` modules wide holds: its strips, one blank, then the CHANNELS module
 * (user, 2026-12-14: "fill it with the others", "the grouping modules should follow with a space between"). A rack of
 * ten: one bank (8 + 1 + 1).
 */
export const banksPerRow = (across: number): number => Math.max(1, Math.min(BANKS, Math.floor((across - 2) / BANK)));
/** The blank between a row's strips and its CHANNELS module: a plate the size of one module (not a rack-ratio blank). */
export const GAP_HTML = '<div class="wbs-mod rack-gap" aria-hidden="true"><div class="wbs-mod-top"><span></span><i class="wbs-screw"></i><span></span></div></div>';

/** Gives the bank of channel `n` (0: 1-8). Why: the faders and the EQ racks find the bank of a channel. */
export const bankOf = (n: number): number => Math.floor((n - 1) / BANK);

/**
 * Gives the HTML of the CHANNELS module of bank `bank`, with the key of that bank lit.
 *
 * `views`: the view keys of the rack below the banks. On the FADER ROUTE rack, ROUTE is lit (user, 2026-12-10: "the
 * top row … then be buttons for routing, for eq").
 *
 * Why: the FADERS, FADER ROUTE and CONSOLE EQ racks each draw this module beside their bank.
 */
export function channelsHtml(bank: number, views: { label: string; title: string; on: boolean; to: string }[] = [], per = 1): string {
  return module({
    model: 'M470B',
    does: 'CHANNELS',
    cls: 'mf-banks',
    attrs: { 'data-mf-bank': bank, ...(per > 1 ? { 'data-mf-per': per } : {}), 'aria-label': `CHANNELS: ${banksLabel(bank, per)}` },
    body: bankDots(bank, per),
    groups: [...(views.length ? [{
      cols: 1,
      keys: views.map((v) => ({ label: v.label, title: v.title, on: v.on, attrs: { 'data-rack-to': v.to } })),
    }] : [])],
  });
}

/** The columns of a bank's dot screen: "121-128" (or the bank's name, its first seven letters). */
const DOT_COLS = 7;
/**
 * Gives the dot-matrix button of bank `b`: its channels, or its name when it has one; green when it is the module's own
 * bank (`bank`), red otherwise. A press banks the console (`data-bank-key`, bankClick).
 */
function bankDot(b: number, bank: number, per = 1): string {
  const l = banksLabel(b, per), name = bankName(b), on = b === bank;
  return `<button type="button" class="mf-bank-dm${on ? ' on' : ''}" data-bank-key="${b}" aria-pressed="${on}" title="CHANNELS ${l}${name ? ` ${name}` : ''}: the console buckets to these channels (double-click: name it)">${dotName(name || l, DOT_COLS, '', on ? 'green' : 'red')}</button>`;
}
/** Gives BANK and the sixteen bank buttons (`per` banks each on a wide rack), two a row. */
const bankDots = (bank: number, per = 1): string =>
  `<div class="wbs-mod-grp mf-bank-grp" data-title="BANK" role="group" aria-label="BANK"><div class="mf-bank-dots">${Array.from({ length: Math.ceil(BANKS / per) }, (_, i) => bankDot(i * per, bank, per)).join('')}</div></div>`;

/** One rack of the console: the routing, the equalizers or the faders. Why: the view keys turn a rack to one of these. */
export type ConsoleView = 'fadersroute' | 'consoleeq' | 'faders';

/**
 * Gives the view keys of the console below the banks: ROUTE · EQ · FADER, with the key of the rack `on` lit.
 *
 * Why: the user asked for the FADER key (user, 2026-12-10: "this is missing the FADER in the M470B").
 */
export const consoleViews = (on: ConsoleView) => ([
  ['ROUTE', 'ROUTE: this bucket, the bank routing (M470R)', 'fadersroute'],
  ['EQ', 'EQ: this bucket, the bank equalizers', 'consoleeq'],
  ['FADER', 'FADER: this bucket, the bank faders (M470F)', 'faders'],
] as const).map(([label, title, to]) => ({ label, title, on: to === on, to }));

/**
 * Handles a click on a CHANNELS module in the rack that shows `from`. A bank key banks the console. A view key turns
 * the rack. Returns true when the click is handled.
 *
 * Why: the FADER ROUTE and CONSOLE EQ racks use the same click handler.
 */
export function channelsClick(e: Event, from: string): boolean {
  if (bankClick(e)) return true;
  const bk = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks')?.dataset.mfBank;
  return bk !== undefined && viewKeyClick(e, from, +bk);
}

/**
 * Handles a click on a CHANNELS view key: the rack of the key turns to that view, at the same bank. Returns true when
 * the click is handled.
 *
 * Why: the switcher swaps the rack when it gets 'xtm-rack-swap'.
 */
export function viewKeyClick(e: Event, from: string, bank: number): boolean {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks [data-rack-to]');
  if (!k) return false;
  e.stopPropagation();
  const to = k.dataset.rackTo!;
  if (to !== from) window.dispatchEvent(new CustomEvent('xtm-rack-swap', { detail: { from, to, page: bank } }));
  return true;
}

/**
 * Banks the console: each rack that shows FADER ROUTE or FADERS turns to bank `b`.
 *
 * Why: the bank keys of the module and of the footer bar use it. The switcher gets 'xtm-console-bank'.
 */
export function bankTo(b: number): void {
  window.dispatchEvent(new CustomEvent('xtm-console-bank', { detail: { bank: Math.max(0, Math.min(BANKS - 1, b)) } }));
}

/** Handles a click on a CHANNELS bank key: it banks the console. Returns true when the click is handled. Why: channelsClick uses it. */
export function bankClick(e: Event): boolean {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks [data-bank-key]');
  if (!k) return false;
  e.stopPropagation();
  bankTo(+k.dataset.bankKey!);
  return true;
}
