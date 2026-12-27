import { BIRDS } from '../data/birds';
import type { BirdDef, BirdId, MaterialId } from '../data/types';
import type { StringKey } from '../i18n/strings';

export const CARRY_LIMIT = 2;
const LAYER_COUNT = 3;

export interface RoundState {
  readonly birdId: BirdId;
  /** 0..2 while building, 3 when the nest is finished. */
  readonly layerIndex: number;
  readonly placedInLayer: number;
  readonly carried: readonly MaterialId[];
}

export type MaterialStatus = 'needed' | 'locked' | 'done' | 'wrong';
/** Every wrong item has a `wrong.<id>` message (checked by the word-list tests). */
export type WrongMessageKey = Extract<StringKey, `wrong.${string}`>;

export type PickupResult =
  | { kind: 'picked' }
  | { kind: 'wrong'; messageKey: WrongMessageKey }
  | { kind: 'locked' }
  | { kind: 'handsFull' }
  | { kind: 'enough' };

const bird = (s: RoundState): BirdDef => BIRDS[s.birdId];
const ownLayer = (s: RoundState, m: MaterialId): number => bird(s).layers.findIndex((l) => l.material === m);

export function createRound(birdId: BirdId): RoundState {
  return { birdId, layerIndex: 0, placedInLayer: 0, carried: [] };
}

export function isComplete(s: RoundState): boolean {
  return s.layerIndex >= LAYER_COUNT;
}

export function materialStatus(s: RoundState, m: MaterialId): MaterialStatus {
  const i = ownLayer(s, m);
  if (i < 0) return 'wrong';
  if (i < s.layerIndex) return 'done';
  return i === s.layerIndex ? 'needed' : 'locked';
}

export function tryPickup(s: RoundState, m: MaterialId): { state: RoundState; result: PickupResult } {
  const status = materialStatus(s, m);
  if (status === 'wrong') {
    const messageKey = (bird(s).wrongItems.includes(m) ? `wrong.${m}` : 'wrong.not_mine') as WrongMessageKey;
    return { state: s, result: { kind: 'wrong', messageKey } };
  }
  if (status === 'locked') return { state: s, result: { kind: 'locked' } };
  if (status === 'done' || isComplete(s)) return { state: s, result: { kind: 'enough' } };
  if (s.carried.length >= CARRY_LIMIT) return { state: s, result: { kind: 'handsFull' } };
  const stillNeeded = bird(s).layers[s.layerIndex]!.itemsNeeded - s.placedInLayer;
  if (s.carried.length >= stillNeeded) return { state: s, result: { kind: 'enough' } };
  return { state: { ...s, carried: [...s.carried, m] }, result: { kind: 'picked' } };
}

export function placeOne(s: RoundState): {
  state: RoundState;
  placed: MaterialId | null;
  layerCompleted: boolean;
  roundComplete: boolean;
} {
  const placed = s.carried[0];
  if (placed === undefined || isComplete(s)) {
    return { state: s, placed: null, layerCompleted: false, roundComplete: false };
  }
  const carried = s.carried.slice(1);
  const placedInLayer = s.placedInLayer + 1;
  const layerCompleted = placedInLayer >= bird(s).layers[s.layerIndex]!.itemsNeeded;
  const state: RoundState = layerCompleted
    ? { ...s, carried, layerIndex: s.layerIndex + 1, placedInLayer: 0 }
    : { ...s, carried, placedInLayer };
  return { state, placed, layerCompleted, roundComplete: isComplete(state) };
}

export function layerFill(s: RoundState): number {
  if (isComplete(s)) return 1;
  return s.placedInLayer / bird(s).layers[s.layerIndex]!.itemsNeeded;
}

/** Flying out is only for fetching more; once the nest is finished the egg comes next. */
export function canFlyOut(s: RoundState): boolean {
  return !isComplete(s);
}
