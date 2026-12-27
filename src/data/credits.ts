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
];
