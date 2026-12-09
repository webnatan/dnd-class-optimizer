import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import AbilitySelector from "./components/AbilitySelector.jsx";
import { BACKGROUNDS } from "./data_backgrounds.js";
import {
  CLASS_DATA,
  STYLE_NOTES,
  availableStyles,
  classPriority,
  effectiveWeights,
  findClass,
  resolveStyle,
} from "./data_classes.js";
import { STAT_KEYS, getStandardArray } from "./utils/ability_rules.js";

/* 2024 rules: no ability score can start above 20, and a background's
   increases can't raise a score past it. */
const SCORE_CAP = 20;

/* Option in the Background list that allows any ability for the bonuses. */
const CUSTOM_BACKGROUND = "Custom";

/* Valid range for a single base ability score entered by hand. */
const MIN_SCORE = 1;
const MAX_SCORE = SCORE_CAP;

/* Labels */
const STAT_LABELS = {
  STR: "Strength",
  DEX: "Dexterity",
  CON: "Constitution",
  INT: "Intelligence",
  WIS: "Wisdom",
  CHA: "Charisma",
};

/* Helpers */
function roll4d6DropLowestDetailed() {
  const rolls = Array.from(
    { length: 4 },
    () => Math.floor(Math.random() * 6) + 1
  );
  const sorted = [...rolls].sort((a, b) => a - b);
  const dropped = sorted[0];
  const total = sorted.slice(1).reduce((s, v) => s + v, 0);
  return { total, rolls, dropped };
}

function modifier(score) {
  return Math.floor((score - 10) / 2);
}

function permutations(arr) {
  if (!Array.isArray(arr)) return [];
  if (arr.length <= 1) return [arr.slice()];
  const res = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const p of permutations(rest)) res.push([arr[i], ...p]);
  }
  return res;
}

export default function BackgroundOptimizer() {
  const [mode, setMode] = useState("manual"); // manual | auto | standard | pointbuy
  const [rolls, setRolls] = useState(["", "", "", "", "", ""]);
  const [breakdowns, setBreakdowns] = useState([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);
  const [background, setBackground] = useState(null);
  const [bgMode, setBgMode] = useState("+2/+1"); // or "+1/+1/+1"
  const [choices, setChoices] = useState([]);
  const [selectedClass, setSelectedClass] = useState(null);
  // Chosen subclass per class name; kept when switching between classes.
  const [subclasses, setSubclasses] = useState({});
  // Chosen weapon focus (Strength/Dexterity) per class name.
  const [styles, setStyles] = useState({});
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("dnd_theme") || "dark";
    } catch {
      return "dark";
    }
  });
  const [hoverIndex, setHoverIndex] = useState(null);

  const isDark = theme === "dark";

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
    try {
      localStorage.setItem("dnd_theme", theme);
    } catch {}
  }, [isDark, theme]);

  // Switching modes resets the scores. "auto" rolls a fresh set (see selectMode).
  const selectMode = (next) => {
    if (next === "auto") {
      rerollAll();
      return;
    }
    setMode(next);
    setBreakdowns([null, null, null, null, null, null]);
    if (next === "manual") setRolls(["", "", "", "", "", ""]);
    else if (next === "standard") setRolls(getStandardArray());
    else if (next === "pointbuy") setRolls([8, 8, 8, 8, 8, 8]);
  };

  const allowed =
    background && background !== CUSTOM_BACKGROUND
      ? BACKGROUNDS[background]?.abilities || STAT_KEYS
      : STAT_KEYS;

  // `choices` holds one slot per bonus: in +2/+1 mode slot 0 is the +2 and
  // slot 1 the +1. Removing a pick empties its slot (null) instead of
  // shifting the others, so the remaining pick keeps its bonus.
  const slotCount = bgMode === "+2/+1" ? 2 : 3;
  const slotBonus = (i) => (bgMode === "+2/+1" ? (i === 0 ? 2 : 1) : 1);
  const bonusFor = (s) => {
    const i = choices.indexOf(s);
    return i < 0 ? 0 : slotBonus(i);
  };
  const openSlot = (() => {
    for (let i = 0; i < slotCount; i++) if (!choices[i]) return i;
    return -1;
  })();

  const toggleChoice = (s) => {
    setChoices((prev) => {
      const next = Array.from({ length: slotCount }, (_, i) => prev[i] || null);
      const idx = next.indexOf(s);
      if (idx >= 0) {
        next[idx] = null;
      } else if (allowed.includes(s)) {
        const free = next.indexOf(null);
        if (free >= 0) next[free] = s;
      }
      return next;
    });
  };

  const swapBonuses = () => setChoices((prev) => [prev[1] || null, prev[0] || null]);

  const applyBackgroundToAssign = (assignment) => {
    const out = { ...assignment };
    if (!background) return out;
    const raise = (s, n) => {
      if (s) out[s] = Math.min(SCORE_CAP, (out[s] || 0) + n);
    };
    if (bgMode === "+2/+1") {
      const [a, b] = choices;
      raise(a, 2);
      raise(b, 1);
    } else {
      choices.slice(0, 3).forEach((s) => raise(s, 1));
    }
    return out;
  };

  const compute = useMemo(() => {
    if (rolls.some((r) => String(r).trim() === "")) {
      return { error: "Enter all six scores or use Auto Roll to compute." };
    }
    const nums = rolls.map(Number);
    if (
      nums.some((n) => !Number.isInteger(n) || n < MIN_SCORE || n > MAX_SCORE)
    ) {
      return {
        error: `Each score must be a whole number from ${MIN_SCORE} to ${MAX_SCORE}.`,
      };
    }

    const perms = permutations(nums);
    const results = CLASS_DATA.map((cls) => {
      const weights = effectiveWeights(
        cls.name,
        subclasses[cls.name],
        styles[cls.name]
      );
      let best = { score: -Infinity, assign: null };
      for (const p of perms) {
        const assign = {};
        STAT_KEYS.forEach((s, i) => (assign[s] = p[i]));
        const withBg = applyBackgroundToAssign(assign);
        let sc = 0;
        for (const s of STAT_KEYS) {
          sc += withBg[s] * (weights[s] || 0);
        }
        if (sc > best.score) best = { score: sc, assign: assign };
      }
      return { className: cls.name, score: best.score, assign: best.assign };
    });

    results.sort((a, b) => a.className.localeCompare(b.className));
    return { results };
  }, [rolls, background, bgMode, choices, subclasses, styles]);

  const updateRoll = (i, val) => {
    // Keep the raw text; compute() validates it. Typing over a rolled value
    // discards its dice breakdown.
    const copy = [...rolls];
    copy[i] = val;
    setRolls(copy);
    setBreakdowns((prev) => {
      const out = [...prev];
      out[i] = null;
      return out;
    });
  };

  const rerollIndex = (i) => {
    const d = roll4d6DropLowestDetailed();
    const r = [...rolls];
    r[i] = d.total;
    const b = [...breakdowns];
    b[i] = d;
    setRolls(r);
    setBreakdowns(b);
  };

  const rerollAll = () => {
    const totals = [];
    const b = [];
    for (let i = 0; i < 6; i++) {
      const d = roll4d6DropLowestDetailed();
      totals.push(d.total);
      b.push(d);
    }
    setRolls(totals);
    setBreakdowns(b);
    setMode("auto");
  };

  const clearBackground = () => {
    setBackground(null);
    setChoices([]);
  };

  const normalizedMode =
    typeof mode === "string" ? mode.trim().toLowerCase() : "";

  // Shared class names (colors come from theme tokens, see src/index.css).
  const panelCls = "p-4 rounded-xl bg-panel/80 border border-line flex flex-col";
  const headingCls = "font-display text-xl font-semibold text-accent";
  const actionBtn =
    "px-3 py-1 rounded-lg border border-line bg-field text-ink hover:border-accent/70 hover:bg-accent/10 transition";
  const fieldCls =
    "border border-line rounded-lg bg-field text-ink focus:outline-none focus:ring-1 focus:ring-accent disabled:opacity-80";
  const chipCls = (active) =>
    `px-3 py-1 rounded-full border transition ${
      active
        ? "border-accent bg-accent/15 text-ink-strong font-semibold"
        : "border-line bg-field text-ink hover:border-accent/60"
    }`;

  // Subclass and weapon focus, shown inside the selected class's card in the list.
  const renderClassOptions = (className) => {
    const cls = findClass(className);
    if (!cls) return null;
    const chosen = subclasses[className] || "";
    const sub = cls.subclasses.find((x) => x.name === chosen);
    const options = availableStyles(className, chosen);
    const style = resolveStyle(className, chosen, styles[className]);
    return (
      <div className="px-3 pb-3 space-y-3">
        {cls.source && (
          <p className="-mt-2 text-xs italic text-muted">From {cls.source}</p>
        )}
        <div>
          <label className="block text-xs text-muted" htmlFor="subclass">
            Subclass (level 3)
          </label>
          <select
            id="subclass"
            value={chosen}
            onChange={(e) =>
              setSubclasses((prev) => ({ ...prev, [className]: e.target.value }))
            }
            className={`mt-1 w-full p-2 text-sm ${fieldCls}`}
          >
            <option value="">— None —</option>
            {cls.subclasses.map((x) => (
              <option key={x.name} value={x.name}>
                {x.name}
              </option>
            ))}
          </select>
          {sub && (
            <p className="mt-2 text-xs text-muted">
              {sub.note || `Same ability priorities as the ${className}.`}
            </p>
          )}
        </div>

        {options.length > 0 && (
          <div>
            <div className="text-xs text-muted" id="weapon-focus">
              Weapon focus
            </div>
            <div
              className="mt-1 grid grid-cols-2 gap-2"
              role="group"
              aria-labelledby="weapon-focus"
            >
              {options.map((st) => (
                <button
                  key={st}
                  onClick={() =>
                    setStyles((prev) => ({ ...prev, [className]: st }))
                  }
                  aria-pressed={style === st}
                  className={`text-sm ${chipCls(style === st)}`}
                >
                  {st}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted">{STYLE_NOTES[style]}</p>
          </div>
        )}
      </div>
    );
  };

  // Details panel title: class, with the chosen subclass and focus as a subtitle.
  const renderClassHeader = () => {
    const cls = findClass(selectedClass);
    if (!cls) return null;
    const chosen = subclasses[cls.name] || "";
    const style =
      availableStyles(cls.name, chosen).length > 0
        ? resolveStyle(cls.name, chosen, styles[cls.name])
        : null;
    const subtitle = [chosen, style && `${style} focus`]
      .filter(Boolean)
      .join(" · ");
    return (
      <div className="mb-3">
        <div className="font-display text-2xl font-semibold text-ink-strong">
          {cls.name}
        </div>
        {subtitle && <div className="text-xs text-muted">{subtitle}</div>}
      </div>
    );
  };

  return (
    <div className="app-bg min-h-screen flex items-start justify-center p-4 sm:p-8 text-ink">
      <div className="w-full max-w-6xl p-6 rounded-2xl border border-line bg-surface/90 shadow-[0_0_0_1px_rgba(212,180,131,0.12)_inset] backdrop-blur-[1px]">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link
              to="/"
              className="text-sm text-muted hover:text-accent transition"
            >
              ← Back
            </Link>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-ink-strong">
              D&amp;D Class Optimizer
            </h1>
            <div className="mt-2 h-px w-24 bg-gradient-to-r from-accent to-transparent" />
            <p className="text-sm mt-3 mb-4 text-muted">
              Use this tool to compare how your rolled stats and background
              bonuses fit every class for early-game play, using the D&amp;D 2024
              rules (5.5e).
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 rounded-full border border-line bg-field"
            role="group"
            aria-label="Color theme"
          >
            {["light", "dark"].map((t) => (
              <button
                key={t}
                onClick={() => setTheme(t)}
                aria-pressed={theme === t}
                className={`px-3 py-1 rounded-full text-sm capitalize transition ${
                  theme === t
                    ? "bg-accent text-accent-ink font-semibold"
                    : "text-muted hover:text-ink"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Layout:
            - mobile: 1 col
            - tablet: 2 cols (Rules + Classes), details below spanning both
            - desktop: 3 cols with ratios 2.2 / 1.4 / 0.9
        */}
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-stretch cols-md-weights">
          {/* Left column: Rules / Rolls / PointBuy / Background */}
          <div className={panelCls}>
            <AbilitySelector
              mode={mode}
              onSelectMode={selectMode}
              rolls={rolls}
              setRolls={setRolls}
              selectedClass={subclasses[selectedClass] || selectedClass}
              classPriority={classPriority(
                selectedClass,
                subclasses[selectedClass],
                styles[selectedClass]
              )}
              chipCls={chipCls}
              actionBtn={actionBtn}
            />

            {/* Auto Roll / Clear row (hidden if pointbuy) */}
            {normalizedMode !== "pointbuy" && (
              <div className="mt-1 mb-3 flex items-center gap-2">
                <button onClick={rerollAll} className={actionBtn}>
                  Auto Roll
                </button>
                <button
                  onClick={() => {
                    setRolls(["", "", "", "", "", ""]);
                    setBreakdowns([null, null, null, null, null, null]);
                    setMode("manual");
                  }}
                  className={actionBtn}
                >
                  Clear
                </button>
              </div>
            )}

            {/* Results (hidden when pointbuy is active) */}
            {normalizedMode !== "pointbuy" && (
              <>
                <h2 className={headingCls}>Results</h2>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {rolls.map((r, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-2 relative"
                      onMouseEnter={() => setHoverIndex(i)}
                      onMouseLeave={() => setHoverIndex(null)}
                    >
                      <input
                        className={`w-20 p-2 text-center font-mono ${fieldCls}`}
                        value={r}
                        onChange={(e) => updateRoll(i, e.target.value)}
                        disabled={mode === "auto" || mode === "standard"}
                        aria-label={`Score ${i + 1}`}
                      />
                      {mode !== "standard" && mode !== "pointbuy" && (
                        <button
                          className="px-2 py-1 rounded-lg border border-line bg-field text-xs text-ink hover:border-accent/70 hover:bg-accent/10 transition"
                          onClick={() => rerollIndex(i)}
                        >
                          Roll
                        </button>
                      )}

                      {/* Dice breakdown for rolled scores */}
                      {breakdowns[i] && hoverIndex === i && (
                        <div className="absolute z-20 -top-16 left-0 w-max p-2 rounded-lg border border-accent/40 bg-surface text-ink shadow-lg">
                          <div className="text-xs font-medium text-accent">
                            Roll breakdown
                          </div>
                          <div className="mt-1 text-sm font-mono">
                            {breakdowns[i].rolls.map((v, idx) => (
                              <span
                                key={idx}
                                className={
                                  v === breakdowns[i].dropped
                                    ? "line-through opacity-60 mr-1"
                                    : "mr-1"
                                }
                              >
                                {v}
                              </span>
                            ))}
                            <div className="text-xs text-muted mt-1 font-sans">
                              Dropped: {breakdowns[i].dropped}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}

            {/* Background controls */}
            <div className="mt-5">
              <h2 className={headingCls}>Background</h2>
              <div className="mt-2">
                <select
                  value={background || ""}
                  onChange={(e) => {
                    setBackground(e.target.value || null);
                    setChoices([]);
                  }}
                  className={`w-full p-2 ${fieldCls}`}
                  aria-label="Background"
                >
                  <option value="">— Choose Background —</option>
                  {Object.keys(BACKGROUNDS).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                  <option value={CUSTOM_BACKGROUND}>
                    Custom (any abilities)
                  </option>
                </select>

                <div className="mt-2">
                  <button onClick={clearBackground} className={actionBtn}>
                    Clear Background
                  </button>
                </div>

                {background && (
                  <div className="mt-3">
                    <div className="text-sm">
                      Mode:
                      <select
                        value={bgMode}
                        onChange={(e) => {
                          setBgMode(e.target.value);
                          setChoices([]);
                        }}
                        className={`ml-2 p-1 ${fieldCls}`}
                        aria-label="Background bonus mode"
                      >
                        <option value="+2/+1">+2 / +1</option>
                        <option value="+1/+1/+1">+1 / +1 / +1</option>
                      </select>
                    </div>

                    <div className="mt-2 text-sm text-muted">
                      Allowed: {allowed.map((a) => STAT_LABELS[a]).join(", ")}
                    </div>

                    <div className="mt-2 flex gap-2 flex-wrap">
                      {allowed.map((s) => {
                        const bonus = bonusFor(s);
                        return (
                          <button
                            key={s}
                            onClick={() => toggleChoice(s)}
                            aria-pressed={bonus > 0}
                            aria-label={
                              bonus > 0
                                ? `${STAT_LABELS[s]}, +${bonus}`
                                : STAT_LABELS[s]
                            }
                            className={`inline-flex items-center gap-1.5 ${chipCls(
                              bonus > 0
                            )}`}
                          >
                            {STAT_LABELS[s]}
                            {bonus > 0 && (
                              <span className="rounded-full bg-accent px-1.5 text-xs font-semibold text-accent-ink">
                                +{bonus}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-2 text-xs text-muted" aria-live="polite">
                      {openSlot >= 0 ? (
                        <>
                          Next pick gets{" "}
                          <span className="font-semibold text-accent">
                            +{slotBonus(openSlot)}
                          </span>
                          .
                        </>
                      ) : (
                        "All bonuses assigned. Click an ability to remove it."
                      )}
                    </div>

                    {bgMode === "+2/+1" && choices.some(Boolean) && (
                      <button
                        onClick={swapBonuses}
                        className={`mt-2 text-sm ${actionBtn}`}
                      >
                        Swap +2 and +1
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Middle column: Classes */}
          <div className={`${panelCls} h-full`}>
            <h2 className={headingCls}>Classes</h2>
            <div className="mt-3 space-y-2 overflow-auto pr-2 flex-1">
              {!compute.results && (
                <div className="text-sm text-muted">{compute.error}</div>
              )}
              {compute.results &&
                compute.results.map((r) => {
                  const active = selectedClass === r.className;
                  return (
                    <div
                      key={r.className}
                      className={`rounded-lg border transition ${
                        active
                          ? "border-accent bg-accent/15"
                          : "border-line bg-field hover:border-accent/60"
                      }`}
                    >
                      <button
                        onClick={() => setSelectedClass(r.className)}
                        aria-pressed={active}
                        className={`w-full text-left p-3 font-medium ${
                          active ? "text-ink-strong" : "text-ink"
                        }`}
                      >
                        {r.className}
                      </button>
                      {active && renderClassOptions(r.className)}
                    </div>
                  );
                })}
            </div>
          </div>

          {/* Right column: Selected class details
              - sm: span 2 cols (below)
              - md+: 1 col (third column)
          */}
          <div className={`${panelCls} sm:col-span-2 md:col-span-1`}>
            <h2 className={headingCls}>Selected class details</h2>
            <div className="mt-3">
              {!selectedClass && (
                <div className="text-sm text-muted">
                  Click a class to view its optimized assignment.
                </div>
              )}

              {selectedClass && renderClassHeader()}

              {selectedClass && !compute.results && (
                <div className="text-sm text-muted">
                  Complete the scores to see its assignment.
                </div>
              )}

              {selectedClass &&
                compute.results &&
                (() => {
                  const r = compute.results.find(
                    (x) => x.className === selectedClass
                  );
                  if (!r) return <div className="text-sm">No data</div>;
                  const applied = applyBackgroundToAssign(r.assign);
                  return (
                    <div>
                      {/* Mobile: vertical; tablet: 6 across; desktop: vertical again */}
                      <div className="grid grid-cols-1 sm:grid-cols-6 md:grid-cols-1 gap-3">
                        {STAT_KEYS.map((s) => (
                          <div
                            key={s}
                            className="p-2 rounded-lg border border-line bg-field text-center"
                          >
                            <div className="text-xs text-muted">
                              {STAT_LABELS[s]}
                            </div>
                            <div className="text-xl font-semibold font-mono text-ink">
                              {applied[s]}
                            </div>
                            {applied[s] > r.assign[s] && (
                              <div className="text-[11px] text-muted">
                                {r.assign[s]} + {applied[s] - r.assign[s]} background
                                {applied[s] - r.assign[s] < bonusFor(s) &&
                                  " (max 20)"}
                              </div>
                            )}
                            <div className="text-3xl font-semibold tabular-nums text-accent">
                              {modifier(applied[s]) > 0
                                ? "+" + modifier(applied[s])
                                : modifier(applied[s])}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
            </div>
          </div>
        </div>

        {/* Desktop & tablet column rules */}
        <style>{`
          @media (min-width: 768px) {
            .cols-md-weights {
              grid-template-columns: 2.2fr 1.4fr 0.9fr !important;
            }
          }
          @media (min-width: 640px) and (max-width: 767px) {
            .cols-md-weights {
              grid-template-columns: repeat(2, 1fr);
            }
          }
        `}</style>
      </div>
    </div>
  );
}
