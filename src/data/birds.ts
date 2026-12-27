import type { BirdDef, BirdId, LayerDef, MaterialId } from './types';

export const ITEMS_PER_LAYER = 4;

const layer = (material: MaterialId): LayerDef => ({
  material,
  itemsNeeded: ITEMS_PER_LAYER,
  settleSound: material === 'mud_pellets' ? 'squish' : 'rustle',
});

export const BIRDS: Record<BirdId, BirdDef> = {
  robin: {
    id: 'robin',
    region: 'garden',
    nestSite: 'tree_fork',
    layers: [layer('leaves_twigs'), layer('moss_grass'), layer('hair_roots')],
    wrongItems: ['pine_cone', 'plastic_bag', 'stone'],
  },
  weaver: {
    id: 'weaver',
    region: 'savanna',
    nestSite: 'hanging_branch',
    layers: [layer('green_grass'), layer('palm_strips'), layer('seed_heads_feathers')],
    wrongItems: ['stone', 'thorny_twig', 'plastic_bag'],
  },
  swallow: {
    id: 'swallow',
    region: 'barn',
    nestSite: 'barn_beam',
    layers: [layer('mud_pellets'), layer('straw_stems'), layer('feathers')],
    wrongItems: ['big_leaf', 'pine_cone', 'plastic_bag'],
  },
};

export const BIRD_ORDER: readonly BirdId[] = ['robin', 'weaver', 'swallow'];
