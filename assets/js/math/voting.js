// Voting methods on a preference schedule: ballots = [{rank: ['A','C','D','B'], count: 2}, ...].
// Ties are reported, never broken silently.
export const total = ballots => ballots.reduce((a, b) => a + b.count, 0);

export function firstChoices(ballots, alive) {
  const c = Object.fromEntries(alive.map(x => [x, 0]));
  for (const b of ballots) {
    const top = b.rank.find(x => alive.includes(x));
    if (top !== undefined) c[top] += b.count;
  }
  return c;
}

const winners = scores => {
  const top = Math.max(...Object.values(scores));
  return Object.keys(scores).filter(k => scores[k] === top);
};

export function plurality(ballots, cands) {
  const counts = firstChoices(ballots, cands);
  const w = winners(counts);
  const V = total(ballots);
  return { counts, winners: w, majority: w.length === 1 && 2 * counts[w[0]] > V };
}

// Course convention (Math in Society): last place 1 point, ..., first place n points.
export function borda(ballots, cands) {
  const n = cands.length;
  const pts = Object.fromEntries(cands.map(c => [c, 0]));
  for (const b of ballots) b.rank.forEach((c, i) => { pts[c] += b.count * (n - i); });
  return { points: pts, winners: winners(pts) };
}

export function headToHead(ballots, x, y) {
  let a = 0, b = 0;
  for (const bl of ballots) {
    if (bl.rank.indexOf(x) < bl.rank.indexOf(y)) a += bl.count; else b += bl.count;
  }
  return [a, b];
}

export function pluralityWithElimination(ballots, cands) {
  const V = total(ballots);
  let alive = [...cands];
  const rounds = [];
  while (alive.length) {
    const counts = firstChoices(ballots, alive);
    const top = Math.max(...Object.values(counts));
    const leader = alive.filter(c => counts[c] === top);
    if (2 * top > V) { rounds.push({ counts, eliminated: null }); return { rounds, winners: leader, tie: null }; }
    if (alive.length === 2 && leader.length === 2) { rounds.push({ counts, eliminated: null }); return { rounds, winners: leader, tie: 'final' }; }
    const low = Math.min(...Object.values(counts));
    const losers = alive.filter(c => counts[c] === low);
    if (losers.length > 1) { rounds.push({ counts, eliminated: null, tiedForFewest: losers }); return { rounds, winners: [], tie: 'fewest' }; }
    rounds.push({ counts, eliminated: losers[0] });
    alive = alive.filter(c => c !== losers[0]);
  }
  return { rounds, winners: [], tie: 'none-left' };
}

// Pairwise comparison (Copeland's method): 1 point per head-to-head win, 1/2 per tie.
export function pairwise(ballots, cands) {
  const pts = Object.fromEntries(cands.map(c => [c, 0]));
  const matches = [];
  for (let i = 0; i < cands.length; i++) for (let j = i + 1; j < cands.length; j++) {
    const [x, y] = [cands[i], cands[j]];
    const [a, b] = headToHead(ballots, x, y);
    matches.push({ x, y, a, b, winner: a > b ? x : b > a ? y : null });
    if (a > b) pts[x] += 1; else if (b > a) pts[y] += 1; else { pts[x] += 0.5; pts[y] += 0.5; }
  }
  const condorcet = cands.find(c => matches.every(m => (m.x !== c && m.y !== c) || m.winner === c)) || null;
  return { points: pts, matches, winners: winners(pts), condorcet };
}

export const METHODS = {
  plurality: ['Plurality', plurality],
  borda: ['Borda count', borda],
  pwe: ['Plurality with elimination', pluralityWithElimination],
  pairwise: ['Pairwise comparison (Copeland\'s method)', pairwise],
};

export function allWinners(ballots, cands) {
  return Object.fromEntries(Object.entries(METHODS).map(([k, [, f]]) => [k, f(ballots, cands).winners]));
}

// Fairness criteria for one method on this election. Returns {violated: bool|null, explanation}.
export function checkMajority(ballots, cands, method) {
  const p = plurality(ballots, cands);
  if (!p.majority) return { violated: null, why: 'No candidate has a majority of first-place votes, so the criterion does not apply here.' };
  const m = p.winners[0];
  const w = METHODS[method][1](ballots, cands).winners;
  return { violated: !(w.length === 1 && w[0] === m), why: `${m} has a majority of first-place votes; the method chooses ${w.join(' and ') || 'no single winner'}.` };
}
export function checkHeadToHead(ballots, cands, method) {
  const c = pairwise(ballots, cands).condorcet;
  if (!c) return { violated: null, why: 'No candidate wins every head-to-head matchup, so the criterion does not apply here.' };
  const w = METHODS[method][1](ballots, cands).winners;
  return { violated: !(w.length === 1 && w[0] === c), why: `${c} wins every head-to-head matchup; the method chooses ${w.join(' and ') || 'no single winner'}.` };
}
export function checkIIA(ballots, cands, method) {
  const w = METHODS[method][1](ballots, cands).winners;
  if (w.length !== 1) return { violated: null, why: 'The method does not choose a single winner here.' };
  const changes = [];
  for (const loser of cands.filter(c => c !== w[0])) {
    const rest = cands.filter(c => c !== loser);
    const nb = ballots.map(b => ({ rank: b.rank.filter(c => c !== loser), count: b.count }));
    const w2 = METHODS[method][1](nb, rest).winners;
    if (!(w2.length === 1 && w2[0] === w[0])) changes.push(`removing ${loser} changes the winner to ${w2.join(' and ') || 'a tie'}`);
  }
  return { violated: changes.length > 0, why: changes.length ? `Winner ${w[0]}; ${changes.join('; ')}.` : `Removing any losing candidate leaves ${w[0]} as the winner.` };
}
// Monotonicity: compare the original election with a re-vote in which the winner only gained support.
export function checkMonotonicity(ballots, revote, cands, method) {
  const w = METHODS[method][1](ballots, cands).winners;
  if (w.length !== 1) return { violated: null, why: 'The method does not choose a single winner in the original vote.' };
  const onlyGained = revoteOnlyHelps(ballots, revote, w[0]);
  if (!onlyGained) return { violated: null, why: `The re-vote must only move ${w[0]} higher on some ballots, keeping everything else the same.` };
  const w2 = METHODS[method][1](revote, cands).winners;
  return { violated: !(w2.length === 1 && w2[0] === w[0]), why: `${w[0]} won and then gained support; the re-vote chooses ${w2.join(' and ') || 'a tie'}.` };
}
function revoteOnlyHelps(a, b, winner) {
  const expand = bs => bs.flatMap(x => Array(x.count).fill(x.rank.join('>')));
  const ea = expand(a).sort(), eb = expand(b);
  if (ea.length !== eb.length) return false;
  // every re-vote ballot must equal some original ballot with the winner moved up
  const pool = [...ea];
  for (const r of eb) {
    const rr = r.split('>');
    const idx = pool.findIndex(o => {
      const oo = o.split('>');
      const without = (arr) => arr.filter(c => c !== winner).join('>');
      return without(oo) === without(rr) && rr.indexOf(winner) <= oo.indexOf(winner);
    });
    if (idx < 0) return false;
    pool.splice(idx, 1);
  }
  return true;
}
