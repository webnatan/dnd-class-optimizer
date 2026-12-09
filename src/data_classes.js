/* Per-class ability weights used by the optimizer. Higher = more important.

   Classes and subclasses come from the 2024 Player's Handbook unless they
   have a `source` (other 2024-compatible books). Subclasses are chosen at
   level 3.
   `weights` on a subclass overrides only the abilities it lists; the rest
   come from the class. Subclasses without `weights` keep the class priorities.

   `styles` (weapon focus) lets weapon users build on Strength or Dexterity.
   The first style listed is the default. A subclass's `styles` replace the
   class's. Order applied: class weights, then subclass, then style. */

export const STYLE_NOTES = {
  Strength: "Heavy weapons and armor; Strength drives attacks and damage.",
  Dexterity: "Finesse or ranged weapons in lighter armor; Dexterity drives attacks and AC.",
};

export const CLASS_DATA = [
  {
    // Intelligence caster in light/medium armor; CON and INT saves.
    name: "Artificer",
    source: "Eberron: Forge of the Artificer",
    weights: { STR: 0, DEX: 3, CON: 3, INT: 6, WIS: 1, CHA: 0 },
    subclasses: [
      { name: "Alchemist" },
      {
        name: "Armorer",
        weights: { DEX: 1, CON: 4 },
        note: "Arcane Armor is heavy armor with no Strength requirement, and its weapons use Intelligence: Dexterity matters less, Constitution more.",
      },
      { name: "Artillerist" },
      {
        name: "Battle Smith",
        note: "Magic weapon attacks use Intelligence instead of Strength or Dexterity, so the Artificer priorities still apply.",
      },
      { name: "Cartographer" },
    ],
  },
  {
    name: "Barbarian",
    weights: { STR: 5, DEX: 2, CON: 4, INT: 0, WIS: 1, CHA: 0 },
    subclasses: [
      { name: "Path of the Berserker" },
      { name: "Path of the Wild Heart" },
      { name: "Path of the World Tree" },
      { name: "Path of the Zealot" },
    ],
  },
  {
    name: "Bard",
    weights: { STR: 0, DEX: 2, CON: 2, INT: 1, WIS: 1, CHA: 5 },
    subclasses: [
      {
        name: "College of Dance",
        weights: { DEX: 4 },
        note: "Unarmored defense and unarmed strikes use Dexterity.",
      },
      { name: "College of Glamour" },
      { name: "College of Lore" },
      {
        name: "College of Valor",
        weights: { DEX: 3, CON: 3 },
        styles: {
          Dexterity: { STR: 0, DEX: 3 },
          Strength: { STR: 3, DEX: 1 },
        },
        note: "Armored front-liner with weapon attacks: Dexterity and Constitution matter more.",
      },
    ],
  },
  {
    name: "Cleric",
    weights: { STR: 1, DEX: 1, CON: 3, INT: 0, WIS: 5, CHA: 2 },
    subclasses: [
      { name: "Life Domain" },
      { name: "Light Domain" },
      {
        name: "Trickery Domain",
        weights: { DEX: 2 },
        note: "Stealthy trickster: Dexterity matters a little more.",
      },
      {
        name: "War Domain",
        weights: { STR: 3, CON: 4 },
        styles: {
          Strength: { STR: 3, DEX: 1 },
          Dexterity: { STR: 0, DEX: 3 },
        },
        note: "Weapon-focused front-liner: Strength and Constitution matter more.",
      },
    ],
  },
  {
    name: "Druid",
    weights: { STR: 0, DEX: 2, CON: 3, INT: 1, WIS: 5, CHA: 1 },
    subclasses: [
      { name: "Circle of the Land" },
      {
        name: "Circle of the Moon",
        weights: { CON: 4 },
        note: "Fights in Wild Shape: Constitution matters more.",
      },
      { name: "Circle of the Sea" },
      { name: "Circle of the Stars" },
    ],
  },
  {
    name: "Fighter",
    weights: { STR: 4, DEX: 3, CON: 4, INT: 1, WIS: 1, CHA: 0 },
    styles: {
      Strength: { STR: 5, DEX: 1 },
      Dexterity: { STR: 0, DEX: 5 },
    },
    subclasses: [
      { name: "Battle Master" },
      { name: "Champion" },
      {
        name: "Eldritch Knight",
        weights: { INT: 4 },
        note: "Casts wizard spells: Intelligence becomes important.",
      },
      {
        name: "Psi Warrior",
        weights: { INT: 3 },
        note: "Psionic powers use Intelligence.",
      },
    ],
  },
  {
    name: "Monk",
    weights: { STR: 1, DEX: 5, CON: 3, INT: 1, WIS: 4, CHA: 0 },
    subclasses: [
      { name: "Warrior of Mercy" },
      { name: "Warrior of Shadow" },
      { name: "Warrior of the Elements" },
      { name: "Warrior of the Open Hand" },
    ],
  },
  {
    name: "Paladin",
    weights: { STR: 4, DEX: 0, CON: 3, INT: 0, WIS: 1, CHA: 5 },
    styles: {
      Strength: { STR: 4, DEX: 0 },
      Dexterity: { STR: 0, DEX: 4 },
    },
    subclasses: [
      { name: "Oath of Devotion" },
      { name: "Oath of Glory" },
      { name: "Oath of the Ancients" },
      { name: "Oath of Vengeance" },
    ],
  },
  {
    name: "Ranger",
    weights: { STR: 2, DEX: 5, CON: 3, INT: 1, WIS: 4, CHA: 0 },
    styles: {
      Dexterity: { STR: 0, DEX: 5 },
      Strength: { STR: 5, DEX: 2 },
    },
    subclasses: [
      {
        name: "Beast Master",
        weights: { WIS: 5 },
        note: "Your beast companion scales with Wisdom.",
      },
      {
        name: "Fey Wanderer",
        weights: { WIS: 5 },
        note: "Fey features add Wisdom to social checks and attacks.",
      },
      {
        name: "Gloom Stalker",
        weights: { WIS: 5 },
        note: "Ambush features scale with Wisdom.",
      },
      { name: "Hunter" },
    ],
  },
  {
    name: "Rogue",
    weights: { STR: 0, DEX: 6, CON: 2, INT: 2, WIS: 1, CHA: 1 },
    subclasses: [
      {
        name: "Arcane Trickster",
        weights: { INT: 4 },
        note: "Casts wizard spells: Intelligence becomes important.",
      },
      { name: "Assassin" },
      { name: "Soulknife" },
      { name: "Thief" },
    ],
  },
  {
    name: "Sorcerer",
    weights: { STR: 0, DEX: 1, CON: 3, INT: 0, WIS: 0, CHA: 6 },
    subclasses: [
      { name: "Aberrant Sorcery" },
      { name: "Clockwork Sorcery" },
      { name: "Draconic Sorcery" },
      { name: "Wild Magic Sorcery" },
    ],
  },
  {
    name: "Warlock",
    weights: { STR: 0, DEX: 1, CON: 3, INT: 0, WIS: 0, CHA: 6 },
    subclasses: [
      { name: "Archfey Patron" },
      { name: "Celestial Patron" },
      { name: "Fiend Patron" },
      { name: "Great Old One Patron" },
    ],
  },
  {
    name: "Wizard",
    weights: { STR: 0, DEX: 2, CON: 3, INT: 6, WIS: 1, CHA: 0 },
    subclasses: [
      { name: "Abjurer" },
      { name: "Diviner" },
      { name: "Evoker" },
      { name: "Illusionist" },
    ],
  },
];

export function findClass(className) {
  return CLASS_DATA.find((c) => c.name === className) || null;
}

function findSubclass(cls, subclassName) {
  return cls?.subclasses?.find((s) => s.name === subclassName) || null;
}

/* Weapon focus options for a class/subclass, default first ([] if none). */
export function availableStyles(className, subclassName) {
  const cls = findClass(className);
  const styles = findSubclass(cls, subclassName)?.styles || cls?.styles;
  return styles ? Object.keys(styles) : [];
}

/* The chosen style if it applies, otherwise the default (or null). */
export function resolveStyle(className, subclassName, styleName) {
  const styles = availableStyles(className, subclassName);
  return styles.includes(styleName) ? styleName : styles[0] || null;
}

/* Weights for a class with subclass and weapon focus overrides applied. */
export function effectiveWeights(className, subclassName, styleName) {
  const cls = findClass(className);
  if (!cls) return null;
  const sub = findSubclass(cls, subclassName);
  const styles = sub?.styles || cls.styles || {};
  const style = resolveStyle(className, subclassName, styleName);
  return {
    ...cls.weights,
    ...(sub?.weights || {}),
    ...(style ? styles[style] : {}),
  };
}

/* Abilities ordered from most to least important (ties keep STR..CHA order). */
export function classPriority(className, subclassName, styleName) {
  const w = effectiveWeights(className, subclassName, styleName);
  if (!w) return [];
  return Object.keys(w).sort((a, b) => w[b] - w[a]);
}
