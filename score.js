// A day is a number: 5 bits for the 5 prayers, and 32 for a rest day.
export const REST = 32, ALL = 31;
export const count = mask => { let n = 0; for (let i = 0; i < 5; i++) n += mask >> i & 1; return n; };
const at = (log, day) => log?.[day] ?? 0;
export const total = log => Object.values(log ?? {}).reduce((n, m) => n + count(m), 0);
export const week = (log, today, weekday) => { const monday = today - (weekday(today) + 6) % 7; let n = 0; for (let d = monday; d <= today; d++) n += count(at(log, d)); return n; };
// Full days in a row. Today still open does not end it. A rest day neither adds nor breaks.
const run = (state, today) => { let n = 0; for (let d = today; d > today - 4000; d--) { const s = state(d); if (s === 1) n++; else if (s === 0 && d !== today) break; } return n; };
export const streak = (log, today) => { const first = Math.min(...Object.keys(log ?? {}).map(Number)); return run(d => d < first ? 0 : (at(log, d) & ALL) === ALL ? 1 : at(log, d) & REST ? 2 : 0, today); };
export const streakOf = (log, i, today) => { const first = Math.min(...Object.keys(log ?? {}).map(Number)); return run(d => d < first ? 0 : at(log, d) >> i & 1 ? 1 : at(log, d) & REST ? 2 : 0, today); };
// The gang's day: 1 when everyone finished, 2 when all rested, 0 else. Someone counts from the day after they joined.
export const gangDay = (members, d) => {
  let who = members.filter(m => m.joined < d); if (!who.length) who = members.filter(m => m.joined <= d); if (!who.length) return 0;
  const s = who.map(m => (at(m.log, d) & ALL) === ALL ? 1 : at(m.log, d) & REST ? 2 : 0); return s.includes(0) ? 0 : s.includes(1) ? 1 : 2;
};
export const gangStreak = (members, today) => run(d => gangDay(members, d), today);
export const STAGES = [["Seed", 0], ["Sprout", 5], ["Seedling", 15], ["Sapling", 35], ["Young tree", 100], ["Full tree", 200], ["Blossom", 450], ["Lantern tree", 900]];
// After a Lantern tree the next prayer starts a new tree. The finished ones stand in the grove.
export const treeOf = n => {
  const grove = n > 900 ? Math.floor((n - 1) / 900) : 0, got = n - grove * 900, stage = STAGES.filter(s => s[1] <= got).length - 1, next = STAGES[stage + 1];
  return { grove, got, stage, name: STAGES[stage][0], next: next?.[0], left: next ? next[1] - got : 0, share: next ? (got - STAGES[stage][1]) / (next[1] - STAGES[stage][1]) : 1 };
};
