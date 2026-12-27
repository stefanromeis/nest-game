import type { RegionId } from '../data/types';

export interface RegionColours {
  sky: number;
  far: number;
  near: number;
  ground: number;
  accent: number;
}

/** Soft pastel colour moods: green garden, warm savanna, rusty barn. */
export const REGION_PALETTE: Record<RegionId, RegionColours> = {
  garden: { sky: 0xd6eef8, far: 0xbfe0a8, near: 0x9cc86b, ground: 0x86b85a, accent: 0xf6a5b5 },
  savanna: { sky: 0xfbe8c4, far: 0xf2d58a, near: 0xe3bf62, ground: 0xd3aa4f, accent: 0xe98a4e },
  barn: { sky: 0xdbe8f2, far: 0xc9dba8, near: 0xa9c97a, ground: 0x9bb96c, accent: 0xc0583e },
};

export const INK = 0x2b2b38;
export const CREAM = 0xfff8ec;
export const BLUSH = 0xf7a8b8;
export const SPARKLE = 0xffd65c;
export const HEART = 0xff7f9f;
