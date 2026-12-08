import React, { useMemo } from 'react';
import {
  computePointBuyCost,
  suggestPointBuyForClass,
  STAT_KEYS,
} from '../utils/ability_rules.js';

const ACTION_BTN =
  'px-3 py-1 border rounded bg-slate-700 text-white hover:bg-slate-600 transition';
const STEP_BTN =
  'w-7 h-7 border rounded bg-slate-700 text-white hover:bg-slate-600 transition disabled:opacity-30 disabled:cursor-not-allowed';

const STAT_LABELS = {
  STR: 'Strength',
  DEX: 'Dexterity',
  CON: 'Constitution',
  INT: 'Intelligence',
  WIS: 'Wisdom',
  CHA: 'Charisma',
};

const KEY_INDEX = { STR: 0, DEX: 1, CON: 2, INT: 3, WIS: 4, CHA: 5 };
const POINTBUY_LIMIT = 27;
const POINTBUY_MIN = 8;
const POINTBUY_MAX = 15;

export default function AbilitySelector({
  mode,
  onSelectMode,
  rolls,
  setRolls,
  selectedClass,
  classPriority = [],
}) {
  // Show the selected class's most important abilities first.
  const orderedKeys = useMemo(() => {
    const prio = classPriority.slice(0, 3);
    return [...prio, ...STAT_KEYS.filter((k) => !prio.includes(k))];
  }, [classPriority.join(',')]);

  const scores = useMemo(
    () =>
      Array.isArray(rolls) && rolls.length === 6
        ? rolls.map((v) => {
            const n = Number(v);
            return Number.isInteger(n) ? n : POINTBUY_MIN;
          })
        : new Array(6).fill(POINTBUY_MIN),
    [rolls]
  );
  const pointsLeft = POINTBUY_LIMIT - computePointBuyCost(scores);

  // Returns the new scores if the change is legal (in range and within budget), else null.
  const tryStep = (index, delta) => {
    const next = [...scores];
    next[index] += delta;
    if (next[index] < POINTBUY_MIN || next[index] > POINTBUY_MAX) return null;
    if (computePointBuyCost(next) > POINTBUY_LIMIT) return null;
    return next;
  };

  const step = (index, delta) => {
    const next = tryStep(index, delta);
    if (next) setRolls(next);
  };

  const applySuggestion = () => {
    setRolls(suggestPointBuyForClass(classPriority));
  };

  const clearPointBuy = () => {
    setRolls(new Array(6).fill(POINTBUY_MIN));
  };

  const buttons = [
    { key: 'manual', label: 'Manual Input' },
    { key: 'standard', label: 'Standard Array' },
    { key: 'pointbuy', label: 'Point Buy' },
    { key: 'auto', label: 'Auto Roll' },
  ];

  return (
    <div>
      {/* Rules selector */}
      <div className="flex flex-wrap gap-2 mb-3">
        {buttons.map((opt) => (
          <button
            key={opt.key}
            onClick={() => onSelectMode(opt.key)}
            className={
              'px-3 py-1 rounded-full border transition ' +
              (mode === opt.key
                ? 'bg-slate-800 text-white font-bold border-slate-800'
                : 'bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-600')
            }
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Point Buy Mode */}
      {mode === 'pointbuy' && (
        <div className="mt-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <button onClick={clearPointBuy} className={ACTION_BTN}>
                Clear
              </button>
              {selectedClass && (
                <button onClick={applySuggestion} className={ACTION_BTN}>
                  Suggest for {selectedClass}
                </button>
              )}
            </div>
            <div className="text-sm text-slate-700 dark:text-slate-200">
              Points left: {pointsLeft} / {POINTBUY_LIMIT}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            {orderedKeys.map((stat) => {
              const i = KEY_INDEX[stat];
              return (
                <div
                  key={stat}
                  className="relative flex items-center justify-between border p-2 rounded dark:border-slate-600"
                >
                  <span className="text-sm font-medium">{STAT_LABELS[stat]}</span>
                  <div className="flex items-center gap-1">
                    <button
                      className={STEP_BTN}
                      onClick={() => step(i, -1)}
                      disabled={!tryStep(i, -1)}
                      aria-label={`Decrease ${STAT_LABELS[stat]}`}
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-mono">{scores[i]}</span>
                    <button
                      className={STEP_BTN}
                      onClick={() => step(i, 1)}
                      disabled={!tryStep(i, 1)}
                      aria-label={`Increase ${STAT_LABELS[stat]}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
