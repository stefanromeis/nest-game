import { describe, expect, it } from 'vitest';
import {
  CARRY_LIMIT,
  canFlyOut,
  createRound,
  isComplete,
  layerFill,
  materialStatus,
  placeOne,
  tryPickup,
  type RoundState,
} from '../src/logic/round';
import { en } from '../src/i18n/strings';

const pick = (s: RoundState, m: Parameters<typeof tryPickup>[1]) => tryPickup(s, m).state;

function fillLayer(s: RoundState, material: Parameters<typeof tryPickup>[1]): RoundState {
  for (let i = 0; i < 2; i++) {
    s = pick(pick(s, material), material);
    s = placeOne(placeOne(s).state).state;
  }
  return s;
}

describe('round rules', () => {
  it('starts at layer 0 with empty hands', () => {
    const r = createRound('robin');
    expect(r).toEqual({ birdId: 'robin', layerIndex: 0, placedInLayer: 0, carried: [] });
    expect(CARRY_LIMIT).toBe(2);
  });

  it("picks up the current layer's material", () => {
    const { state, result } = tryPickup(createRound('robin'), 'leaves_twigs');
    expect(result).toEqual({ kind: 'picked' });
    expect(state.carried).toEqual(['leaves_twigs']);
  });

  it("locks a later layer's material", () => {
    const r = createRound('robin');
    const { state, result } = tryPickup(r, 'moss_grass');
    expect(result).toEqual({ kind: 'locked' });
    expect(state).toBe(r);
  });

  it('gives wrong items their own message', () => {
    const { state, result } = tryPickup(createRound('robin'), 'pine_cone');
    expect(result).toEqual({ kind: 'wrong', messageKey: 'wrong.pine_cone' });
    expect(state.carried).toEqual([]);
  });

  it("treats another bird's material as wrong with a generic message", () => {
    const { result } = tryPickup(createRound('robin'), 'mud_pellets');
    expect(result).toEqual({ kind: 'wrong', messageKey: 'wrong.not_mine' });
    expect(en['wrong.not_mine']).toBe('Not for this nest!');
  });

  it('refuses a third item when the beak is full', () => {
    const s = pick(pick(createRound('robin'), 'leaves_twigs'), 'leaves_twigs');
    const { state, result } = tryPickup(s, 'leaves_twigs');
    expect(result).toEqual({ kind: 'handsFull' });
    expect(state.carried).toHaveLength(2);
  });

  it('refuses an item the layer no longer needs (enough)', () => {
    let s = createRound('robin');
    s = pick(pick(s, 'leaves_twigs'), 'leaves_twigs');
    s = placeOne(placeOne(s).state).state;
    s = pick(s, 'leaves_twigs');
    s = placeOne(s).state; // 3 of 4 placed
    s = pick(s, 'leaves_twigs'); // carrying the last one needed
    const { state, result } = tryPickup(s, 'leaves_twigs');
    expect(result).toEqual({ kind: 'enough' });
    expect(state.carried).toHaveLength(1);
  });

  it('fills and completes a layer after four placements', () => {
    let s = createRound('robin');
    const done: boolean[] = [];
    for (let i = 0; i < 2; i++) {
      s = pick(pick(s, 'leaves_twigs'), 'leaves_twigs');
      for (let j = 0; j < 2; j++) {
        const r = placeOne(s);
        done.push(r.layerCompleted);
        s = r.state;
      }
    }
    expect(done).toEqual([false, false, false, true]);
    expect(s.layerIndex).toBe(1);
    expect(s.placedInLayer).toBe(0);
  });

  it('placeOne with empty hands changes nothing', () => {
    const r = createRound('robin');
    const out = placeOne(r);
    expect(out.placed).toBeNull();
    expect(out.state).toBe(r);
    expect(out.layerCompleted).toBe(false);
  });

  it('completes the round after the third layer', () => {
    let s = createRound('weaver');
    s = fillLayer(s, 'green_grass');
    s = fillLayer(s, 'palm_strips');
    s = pick(pick(s, 'seed_heads_feathers'), 'seed_heads_feathers');
    s = placeOne(placeOne(s).state).state;
    s = pick(pick(s, 'seed_heads_feathers'), 'seed_heads_feathers');
    s = placeOne(s).state;
    expect(isComplete(s)).toBe(false);
    const last = placeOne(s);
    expect(last.roundComplete).toBe(true);
    expect(last.layerCompleted).toBe(true);
    expect(isComplete(last.state)).toBe(true);
    expect(last.state.layerIndex).toBe(3);
  });

  it('refuses pickups once the round is complete', () => {
    let s = createRound('swallow');
    s = fillLayer(s, 'mud_pellets');
    s = fillLayer(s, 'straw_stems');
    s = fillLayer(s, 'feathers');
    expect(isComplete(s)).toBe(true);
    expect(tryPickup(s, 'feathers').result.kind).not.toBe('picked');
  });

  it('reports material status for drawing', () => {
    let s = createRound('robin');
    expect(materialStatus(s, 'leaves_twigs')).toBe('needed');
    expect(materialStatus(s, 'moss_grass')).toBe('locked');
    expect(materialStatus(s, 'stone')).toBe('wrong');
    expect(materialStatus(s, 'feathers')).toBe('wrong');
    s = fillLayer(s, 'leaves_twigs');
    expect(materialStatus(s, 'leaves_twigs')).toBe('done');
    expect(materialStatus(s, 'moss_grass')).toBe('needed');
  });

  it('reports how full the current layer is', () => {
    let s = createRound('robin');
    expect(layerFill(s)).toBe(0);
    s = pick(pick(s, 'leaves_twigs'), 'leaves_twigs');
    s = placeOne(placeOne(s).state).state;
    expect(layerFill(s)).toBe(0.5);
  });
});

describe('canFlyOut', () => {
  it('allows flying out while the nest is unfinished', () => {
    expect(canFlyOut(createRound('robin'))).toBe(true);
  });

  it('refuses to fly out once the last item is placed (the egg comes next)', () => {
    const last: RoundState = { birdId: 'swallow', layerIndex: 2, placedInLayer: 3, carried: ['feathers'] };
    const { state, roundComplete } = placeOne(last);
    expect(roundComplete).toBe(true);
    expect(canFlyOut(state)).toBe(false);
  });
});
