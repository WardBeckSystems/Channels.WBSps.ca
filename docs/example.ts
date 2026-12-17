/*! Copyright (c) 2016 Tony Kuzub, contributor and maintainer (i@like.audio). Licensed under the Apache License, Version 2.0 (http://www.apache.org/licenses/LICENSE-2.0). Ward-Beck Systems is a trademark (Ward-Beck.com - Ward-Beck.ca). */
/**
 * Puts a CHANNELS module (M470B) on a page and says which bank the user picks.
 * Why: the shortest use of the module outside the console.
 */
import { channelsHtml, channelsClick, bankLabel } from '../web/channels';

/** Shows the module of bank 1-8 in `el`. `picked` gets the channels of each bank that the user picks: "9-16". */
export function showChannels(el: HTMLElement, picked: (channels: string) => void): void {
  el.innerHTML = channelsHtml(0);
  el.addEventListener('click', (e) => channelsClick(e, 'faders'));
  window.addEventListener('xtm-console-bank', (e) => {
    const { bank } = (e as CustomEvent<{ bank: number }>).detail;
    el.innerHTML = channelsHtml(bank);
    picked(bankLabel(bank));
  });
}
