export const CHARACTER_CATALOG = {
  heroes: {
    spiderman: {
      id: 'spiderman',
      name: 'Spider-Man',
      modelUrl: '/characters/heroes/spiderman/spiderman.glb',
    },
  },
  villains: {
    // Yeni villain karakterleri bu bolume eklenebilir.
  },
};

export function getCharacterAssetPath(group, id) {
  const character = CHARACTER_CATALOG[group]?.[id];
  return character?.modelUrl ?? null;
}

export function getCharacterLabel(group, id) {
  const character = CHARACTER_CATALOG[group]?.[id];
  return character?.name ?? `${group}/${id}`;
}
