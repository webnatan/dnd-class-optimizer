/* Per-class ability weights used by the optimizer. Higher = more important. */
export const CLASS_DATA = [
  { name: "Barbarian", weights: { STR: 5, DEX: 2, CON: 4, INT: 0, WIS: 1, CHA: 0 } },
  { name: "Bard", weights: { STR: 0, DEX: 2, CON: 2, INT: 1, WIS: 1, CHA: 5 } },
  { name: "Cleric", weights: { STR: 1, DEX: 1, CON: 3, INT: 0, WIS: 5, CHA: 2 } },
  { name: "Druid", weights: { STR: 0, DEX: 2, CON: 3, INT: 1, WIS: 5, CHA: 1 } },
  { name: "Fighter", weights: { STR: 4, DEX: 3, CON: 4, INT: 1, WIS: 1, CHA: 0 } },
  { name: "Monk", weights: { STR: 1, DEX: 5, CON: 3, INT: 1, WIS: 4, CHA: 0 } },
  { name: "Paladin", weights: { STR: 4, DEX: 0, CON: 3, INT: 0, WIS: 1, CHA: 5 } },
  { name: "Ranger", weights: { STR: 2, DEX: 5, CON: 3, INT: 1, WIS: 4, CHA: 0 } },
  { name: "Rogue", weights: { STR: 0, DEX: 6, CON: 2, INT: 2, WIS: 1, CHA: 1 } },
  { name: "Sorcerer", weights: { STR: 0, DEX: 1, CON: 3, INT: 0, WIS: 0, CHA: 6 } },
  { name: "Warlock", weights: { STR: 0, DEX: 1, CON: 3, INT: 0, WIS: 0, CHA: 6 } },
  { name: "Wizard", weights: { STR: 0, DEX: 2, CON: 3, INT: 6, WIS: 1, CHA: 0 } },
];

/* Abilities ordered from most to least important for a class (ties keep STR..CHA order). */
export function classPriority(className) {
  const cls = CLASS_DATA.find((c) => c.name === className);
  if (!cls) return [];
  return Object.keys(cls.weights).sort((a, b) => cls.weights[b] - cls.weights[a]);
}
