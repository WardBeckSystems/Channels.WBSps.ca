/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * CHANNELS (M470B): the bank keys of the CONSOLE on one module.
 *
 * Why: the user asked for it (user, 2026-12-10: "maybe a new module that says - Channels and allows the user to bank
 * over ... all on a module"). One CHANNELS module stands at the right of each FADERS bank, in the space that the rack
 * of ten has after its eight M470F faders.
 *
 * - The banks are a ring on a red two-row screen with BACK / NEXT (dot-step.ts; user, 2026-12-13: "Make the console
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
import { stepHtml, paintStep, stepScreenClick, type StepOpt } from '../../src/views/xtm/lib/dot-step';
import { closeDotMenu } from '../../src/views/xtm/lib/dot-select';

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
 * The banks as a ring: each its channels on the screen's first row, the user's name on the second. A wide rack holds
 * `per` banks a row (user, 2026-12-14: "fill it with the others"): the ring then steps by rows, 1-24 · 25-48 …
 * Why: the M470B screen and its list.
 */
const bankOpts = (per = 1): StepOpt[] => Array.from({ length: Math.ceil(BANKS / per) }, (_, i): StepOpt => {
  const b = i * per, l = banksLabel(b, per);
  return [String(b), bankName(b) ? `${l} ${bankName(b)}` : l, `CHANNELS ${l}: the console buckets to these channels`, [l, bankName(b)]];
});
/** The data attribute of a BACK / NEXT key that goes to bank `v` (bankClick reads it). */
const ringAttrs = (v: string) => ({ 'bank-key': v });
/** The painted ring of each bank, by bank and names. Why: the racks ask for the module at each build; the dots are drawn once. */
const ringCache = new Map<string, string>();
/** Gives the HTML of the bank ring of the module of bank `bank`: the screen painted, BACK / NEXT pointed at its neighbours. */
function ringHtml(bank: number, per = 1): string {
  const id = `${bank}|${per}|${localStorage.getItem(NAMES_KEY) ?? ''}`;
  let h = ringCache.get(id);
  if (h === undefined) {
    const d = document.createElement('div');
    d.innerHTML = stepHtml('BANK', 'bank', `CHANNELS: ${banksLabel(bank, per)}`);
    paintStep(d.firstElementChild!, bankOpts(per), String(bank), ringAttrs);
    h = d.innerHTML;
    if (ringCache.size > 256) ringCache.clear();
    ringCache.set(id, h);
  }
  return h;
}

/**
 * Double-click the bank screen: rename the bank in place; the channels stay in front of the name (user, 2026-12-14: "double
 * clicking one of these should start renaming it and putting the channels pre-pended to the user edit"). Enter or
 * leaving keeps it, Esc gives up, an empty name takes it off. Every CHANNELS module shows it at once.
 */
function renameOnDblClick(e: MouseEvent): void {
  const k = (e.target as HTMLElement).closest<HTMLElement>('.mf-banks .dm-step-scr');
  if (!k || k.querySelector('input')) return;
  e.preventDefault();
  e.stopPropagation();
  closeDotMenu(); // the two clicks before the double-click opened and closed the list
  const b = +k.closest<HTMLElement>('.mf-banks')!.dataset.mfBank!;
  const was = k.innerHTML;
  k.classList.add('mf-bank-naming');
  k.innerHTML = `<span class="mf-bank-ch">${bankLabel(b)}</span> <input class="mf-bank-edit" maxlength="12" spellcheck="false" aria-label="Name of bank ${bankLabel(b)}">`;
  const box = k.querySelector<HTMLInputElement>('input')!;
  box.value = bankName(b);
  box.addEventListener('click', (x) => x.stopPropagation());
  box.addEventListener('dblclick', (x) => x.stopPropagation());
  let done = false;
  const end = (keep: boolean) => {
    if (done) return;
    done = true;
    if (keep) setBankName(b, box.value);
    k.innerHTML = was;
    k.classList.remove('mf-bank-naming');
    // every M470B screen at once (the module of bank b shows the name; the others' lists and key titles have it)
    document.querySelectorAll<HTMLElement>('.mf-banks[data-mf-bank] .dm-step').forEach((g) => {
      const s = g.querySelector<HTMLElement>('.dm-step-scr');
      if (s) delete s.dataset.dm;
      const m = g.closest<HTMLElement>('.mf-banks')!;
      paintStep(g, bankOpts(+(m.dataset.mfPer || 1)), m.dataset.mfBank!, ringAttrs);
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
    body: ringHtml(bank, per),
    groups: [bankKeys(bank, per), ...(views.length ? [{
      cols: 1,
      keys: views.map((v) => ({ label: v.label, title: v.title, on: v.on, attrs: { 'data-rack-to': v.to } })),
    }] : [])],
  });
}

/**
 * Gives the bank keys under the ring: one latching key for each stop of the ring ("1-8" … "121-128", or "1-24" … on a
 * wide rack), two a row, the module's own bank lit. A click banks the console as NEXT does (`data-bank-key`).
 * Why: the user missed them when the ring came (user, 2026-12-14: "i miss the buttons per grouping bank"); the ring
 * stays for the names and BACK / NEXT.
 */
function bankKeys(bank: number, per = 1) {
  const n = Math.ceil(BANKS / per);
  return {
    cols: 2,
    keys: Array.from({ length: n }, (_, i) => {
      const b = i * per, l = banksLabel(b, per), name = bankName(b);
      return { label: l, title: `CHANNELS ${l}${name ? ` ${name}` : ''}: the console buckets to these channels`, on: b === bank, cls: 'mf-bank-key', attrs: { 'bank-key': String(b) } };
    }),
  };
}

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
  // the bank screen: the list of the 16 banks; a pick goes through NEXT (bankClick)
  const per = +((e.target as Element).closest<HTMLElement>('.mf-banks')?.dataset.mfPer || 1);
  if ((e.target as Element).closest('.mf-banks .dm-step-scr') && stepScreenClick(e, () => bankOpts(per), (_g, v) => ringAttrs(v))) return true;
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
