export type BirdId = 'robin' | 'weaver' | 'swallow';
export type RegionId = 'garden' | 'savanna' | 'barn';
export type NestSite = 'tree_fork' | 'hanging_branch' | 'barn_beam';

export type MaterialId =
  // robin
  | 'leaves_twigs'
  | 'moss_grass'
  | 'hair_roots'
  // weaver
  | 'green_grass'
  | 'palm_strips'
  | 'seed_heads_feathers'
  // swallow
  | 'mud_pellets'
  | 'straw_stems'
  | 'feathers'
  // wrong items
  | 'pine_cone'
  | 'plastic_bag'
  | 'stone'
  | 'thorny_twig'
  | 'big_leaf';

export const MATERIAL_IDS: readonly MaterialId[] = [
  'leaves_twigs', 'moss_grass', 'hair_roots',
  'green_grass', 'palm_strips', 'seed_heads_feathers',
  'mud_pellets', 'straw_stems', 'feathers',
  'pine_cone', 'plastic_bag', 'stone', 'thorny_twig', 'big_leaf',
];

export interface LayerDef {
  readonly material: MaterialId;
  readonly itemsNeeded: number;
  readonly settleSound: 'rustle' | 'squish';
}

export interface BirdDef {
  readonly id: BirdId;
  readonly region: RegionId;
  readonly nestSite: NestSite;
  readonly layers: readonly [LayerDef, LayerDef, LayerDef];
  readonly wrongItems: readonly MaterialId[];
}
