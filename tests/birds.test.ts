import { describe, expect, it } from 'vitest';
import { BIRDS, BIRD_ORDER, ITEMS_PER_LAYER } from '../src/data/birds';
import type { BirdId } from '../src/data/types';

const ids: BirdId[] = ['robin', 'weaver', 'swallow'];

describe('bird data', () => {
  it('lists the three birds in order', () => {
    expect(BIRD_ORDER).toEqual(ids);
  });

  it('each bird has three layers with distinct materials', () => {
    for (const id of ids) {
      expect(new Set(BIRDS[id].layers.map((l) => l.material)).size).toBe(3);
    }
  });

  it("no material is used by two birds' layers", () => {
    const all = ids.flatMap((id) => BIRDS[id].layers.map((l) => l.material));
    expect(new Set(all).size).toBe(9);
  });

  it('plastic bag is wrong for every bird', () => {
    for (const id of ids) expect(BIRDS[id].wrongItems).toContain('plastic_bag');
  });

  it("wrong items never overlap a bird's own layers", () => {
    for (const id of ids) {
      const own = BIRDS[id].layers.map((l) => l.material);
      for (const w of BIRDS[id].wrongItems) expect(own).not.toContain(w);
    }
  });

  it('layers and wrong items match the spec', () => {
    expect(BIRDS.robin.layers.map((l) => l.material)).toEqual(['leaves_twigs', 'moss_grass', 'hair_roots']);
    expect(BIRDS.weaver.layers.map((l) => l.material)).toEqual(['green_grass', 'palm_strips', 'seed_heads_feathers']);
    expect(BIRDS.swallow.layers.map((l) => l.material)).toEqual(['mud_pellets', 'straw_stems', 'feathers']);
    expect(BIRDS.robin.wrongItems).toEqual(['pine_cone', 'plastic_bag', 'stone']);
    expect(BIRDS.weaver.wrongItems).toEqual(['stone', 'thorny_twig', 'plastic_bag']);
    expect(BIRDS.swallow.wrongItems).toEqual(['big_leaf', 'pine_cone', 'plastic_bag']);
  });

  it('regions and nest sites match the spec', () => {
    expect([BIRDS.robin.region, BIRDS.robin.nestSite]).toEqual(['garden', 'tree_fork']);
    expect([BIRDS.weaver.region, BIRDS.weaver.nestSite]).toEqual(['savanna', 'hanging_branch']);
    expect([BIRDS.swallow.region, BIRDS.swallow.nestSite]).toEqual(['barn', 'barn_beam']);
  });

  it('mud layers squish, all others rustle', () => {
    for (const id of ids) {
      for (const l of BIRDS[id].layers) {
        expect(l.settleSound).toBe(l.material === 'mud_pellets' ? 'squish' : 'rustle');
      }
    }
  });

  it('every layer needs ITEMS_PER_LAYER items', () => {
    expect(ITEMS_PER_LAYER).toBe(4);
    for (const id of ids) for (const l of BIRDS[id].layers) expect(l.itemsNeeded).toBe(ITEMS_PER_LAYER);
  });
});
