import type { BirdId } from './types';

/** Everything the game uses that someone else made. Shown on the about screen. */
export interface Credit {
  what: string;
  author: string;
  licence: string;
  url: string;
}

export const CREDITS: readonly Credit[] = [
  { what: 'Phaser', author: 'Phaser Studio Inc.', licence: 'MIT', url: 'https://phaser.io' },
  { what: 'Baloo 2', author: 'Ek Type', licence: 'SIL OFL 1.1', url: 'https://github.com/EkType/Baloo2' },
  // Songs: converted to AAC (no other changes); shared under the same licence.
  { what: 'XC1197570 Erithacus rubecula', author: 'Walter Wallner', licence: 'CC BY-NC-SA 4.0', url: 'https://xeno-canto.org/1197570' },
  { what: 'XC1200785 Hirundo rustica', author: 'Petter Westberg', licence: 'CC BY-NC-SA 4.0', url: 'https://xeno-canto.org/1200785' },
];

/** Real song recordings per bird (served from public/audio). Birds not listed use a synth chirp phrase. */
export const SONG_FILES: Partial<Record<BirdId, string>> = {
  robin: 'audio/robin-song.m4a',
  swallow: 'audio/swallow-song.m4a',
};
