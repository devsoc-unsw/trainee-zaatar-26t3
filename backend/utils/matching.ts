/** Rules
 *
 * When does this run?
 * > when the cohort phase reaches LEADS_CLOSED or TEAMS_CLOSE,
 * the algo will run once and write to teams.
 * > running results again should replace not add to previous teams formation.
 * >> although most cases of editing e.g. lead leaves after LEADS_CLOSED are
 * done through admin's manual drag and drop, not the algo.
 *
 * Who is included?
 * > only cohort members (have an account and joined the cohort), picks that
 * aren't are ignored.
 * > cohort members without preferences still get a team
 *
 * Completing lists
 * > after a cohort member's ranked picks, everyone else of a valid role is
 * ranked by compatibility from which multi-choice they answered for cohort profile.
 * >> e.g. 999 + 0(all multi-choice match, rmb lower score = more preferenced)
 * >> trainees compare with the union of leads' answers
 * > tie-break with ids
 *
 * Co-leads (greedy, not guaranteed stable)
 * > Pairs, one trio if odd (admins can form a 3+ leads team if need be).
 * > if we went down the rows and each takes highest available preference, then
 * the order would determine the output (organised by last edited). There are
 * also cases where ppl that mutually ranked 1st are split.
 * > instead we will sum their ranks for eachother and organise by lowest score
 * >> unranked picks use their position in the completed list, so one-sided
 * picks still beat no pick, and compatibility breaks the rest.
 * > Ties go to id.
 *
 * Team (like hospitals and residency, guaranteed stable)
 * > Trainees pitch to teams in rank order, and teams keeps best-ranked
 * trainees up to capcity.
 * > A team's rank of a trainee is sum of the individual leads' rank for them in
 * their completed list. Ties go to id
 * > The algo will satisfy trainee picks team that didn't pick them, over a
 * team that picked a trainee who didn't pick them.
 *
 * Team sizes
 * > The algo will prioritise spreading trainees evenly, so
 * base = floor(trainees/teams) extra = trainees % teams
 * > Every team accepts up to base. The extra slot(s) go to whichever teams
 * want to accept beyond base, so larger teams come from preferences, not order.
 * >> Ties go to id
 * > Capacity adds up to trainees, so no one is stranded
 *
 * Edge cases
 * > Fewer than 2 leads, return error
 * > If more teams than trainees, base = 0 so some teams don't have trainees
 * (admins will see during editing phase).
 * > Late joiners, admins can create teams or add people to existing ones
 *
 * Notes
 * > deleting a team will delete the preferences of it, should be fine as
 * admins delete after the algo has given results. Also delete team route
 * will probably be guarded.
 */

const UNRANKED = 999;

// Replace with enums for focus and timeline when decided
type Answers = { focus: string | null; timeline: string | null };

export type RankedPicks = { [memberId: string]: string[] };
export type Member = { id: string; answers: Answers };
export type Team = { id: string; leadIds: string[] };
export type AnswersById = { [memberId: string]: Answers };
type Pair = { a: Member; b: Member; score: number; best: number };
type TeamAssignments = { [teamId: string]: string[] };

// So callers can return a 409 for bad cohort data, while unexpected errors stay 500
export class MatchingError extends Error {}

// Safeguard if a member is missing from answersById, shouldn't happen as all
// cohortMembers have cohort profile but to elegantly deal with bugs in wrapper.
const EMPTY_ANSWERS: Answers = { focus: null, timeline: null };

/**
 * Find how many multi-choice questions are not answered the same
 * (for people that are unranked).
 * mismatch = 0 if all multi-choice are answered the same
 */
function answersMismatch(member: Answers, others: Answers[]): number {
  let mismatch = 2;
  if (
    member.focus !== null &&
    others.some((other) => other.focus === member.focus)
  ) {
    mismatch--;
  }
  if (
    member.timeline !== null &&
    others.some((other) => other.timeline === member.timeline)
  ) {
    mismatch--;
  }
  return mismatch;
}

/**
 * Score member (leads choosing co-leads or trainees)
 * Use rank, if none then use const + mismatch
 */
function memberRank(
  picks: string[],
  pickedId: string,
  mismatch: number,
): number {
  // if ranked then return it
  const position = picks.indexOf(pickedId);
  if (position !== -1) {
    return 1 + position; // as ranks start at 1
  }
  // else return unranked + mismatch
  return UNRANKED + mismatch;
}

/**
 * A team's score for trainee being the sum of its leads' ranks for them
 * (lower = more preferred).
 * Used by the team to decide which trainee is more preferred.
 * Sums the mismatches which may resolve in duplicates but that's fine
 * in terms of comparison.
 */
function teamRank(
  team: Team,
  trainee: Member,
  leadPicks: RankedPicks,
  answersById: AnswersById,
): number {
  let total = 0;
  for (const leadId of team.leadIds) {
    const mismatch = answersMismatch(answersById[leadId] ?? EMPTY_ANSWERS, [
      trainee.answers,
    ]);
    total += memberRank(leadPicks[leadId] ?? [], trainee.id, mismatch);
  }
  return total;
}

/** co-lead pairing
 * edge case  of < 2 leads
 */
export function pairLeads(
  leads: Member[],
  coleadPicks: RankedPicks,
): string[][] {
  // if leads.length < 2 return error
  if (leads.length < 2) {
    throw new MatchingError("Need at least 2 leads to form co-lead groups.");
  }

  // sort by id first so the input order never changes the result
  const sortedLeads = [...leads].sort((x, y) => x.id.localeCompare(y.id));

  let pairs: Pair[] = [];
  // for two different leads A and B
  for (let i = 0; i < sortedLeads.length; i++) {
    for (let j = i + 1; j < sortedLeads.length; j++) {
      const a = sortedLeads[i];
      const b = sortedLeads[j];

      const mismatch = answersMismatch(a.answers, [b.answers]);
      // rank AB = memberRank(colead picks by A, B, AnswersMismatch(A,B))
      const rankAB = memberRank(coleadPicks[a.id] ?? [], b.id, mismatch);
      // rank BA = memberRank(colead picks by B, A, AnswersMismatch(B,A))
      const rankBA = memberRank(coleadPicks[b.id] ?? [], a.id, mismatch);
      // pairs.push({A,B, score: rankAB + rankBA, best: min(rankAB, rankBA)})
      const score = rankAB + rankBA;
      // When the sum is the same e.g. 4, pick one of best rank
      // E.g. rankAB = 1, rankBA = 3. rankCD = 2, rankDC = 2. Then pair AB.
      const best = Math.min(rankAB, rankBA);
      pairs.push({ a, b, score, best });
    }
  }

  // Sort pairs by score then best then id
  pairs.sort((x, y) => {
    if (x.score !== y.score) {
      return x.score - y.score;
    }
    if (x.best !== y.best) {
      return x.best - y.best;
    }
    // two pairs can share a person
    if (x.a.id !== y.a.id) {
      return x.a.id.localeCompare(y.a.id);
    }
    return x.b.id.localeCompare(y.b.id);
  });

  // paired = empty set
  const paired: string[] = [];
  // teams = []
  const teams: string[][] = [];
  // for each pair in pairs
  for (const pair of pairs) {
    // if A not in paired and B not in paired
    if (!(paired.includes(pair.a.id) || paired.includes(pair.b.id))) {
      // teams.push([A,B])
      teams.push([pair.a.id, pair.b.id]);
      // add A, B to paired
      paired.push(pair.a.id);
      paired.push(pair.b.id);
    }
  }

  // leftover = lead not in pair (only exists if total is odd, only one)
  const leftover = leads.find((lead) => !paired.includes(lead.id));
  // if leftover exists
  if (leftover) {
    let bestIndex = 0;
    let bestScore = Infinity; // remember lower the more preferences
    // for each team, trioScore = sum of rankOf(members) + rankof(members)
    for (let t = 0; t < teams.length; t++) {
      let trioScore = 0;
      for (const memberId of teams[t]) {
        const member = leads.find((lead) => lead.id === memberId)!;
        const mismatch = answersMismatch(leftover.answers, [member.answers]);
        trioScore += memberRank(
          coleadPicks[leftover.id] ?? [],
          member.id,
          mismatch,
        );
        trioScore += memberRank(
          coleadPicks[member.id] ?? [],
          leftover.id,
          mismatch,
        );
      }
      if (trioScore < bestScore) {
        bestScore = trioScore;
        bestIndex = t;
      }
    }
    // add leftover to team with lowest trioscore
    teams[bestIndex].push(leftover.id);
  }

  // return teams
  return teams;
}

/**
 * Order a trainee pitches by rank, then the rest by mistmatch then id.
 * Used by a trainee to determine which team to pitch to next
 */
function pitchList(
  trainee: Member,
  teams: Team[],
  traineePicks: RankedPicks,
  answersById: AnswersById,
): string[] {
  const scored: { teamId: string; score: number }[] = [];
  // ranked = trainee's ranked picks (only valid team ids)
  // compare traineePicks vs teams (mutual score)
  for (const team of teams) {
    const leadAnswers = team.leadIds.map(
      (leadId) => answersById[leadId] ?? EMPTY_ANSWERS,
    );
    const mismatch = answersMismatch(trainee.answers, leadAnswers);
    const score = memberRank(traineePicks[trainee.id] ?? [], team.id, mismatch);
    scored.push({ teamId: team.id, score });
  }
  // ranked teams, then unranked by mismatch, then id
  scored.sort((x, y) => {
    if (x.score !== y.score) {
      return x.score - y.score;
    }
    return x.teamId.localeCompare(y.teamId);
  });

  // turn sorted array into just their ids
  return scored.map((entry) => entry.teamId);
}

/** teams pairing, gale shapley algo
 *
 */
export function assignTrainees(
  teams: Team[],
  trainees: Member[],
  leadPicks: RankedPicks,
  traineePicks: RankedPicks,
  answersById: AnswersById,
): TeamAssignments {
  if (teams.length === 0) {
    throw new MatchingError("Need at least one team to assign trainees.");
  }
  // Team sizes, every team gets base number of trainees by default
  const base = Math.floor(trainees.length / teams.length);
  // Tumber of extra trainees, the max team size is base + 1
  const extra = trainees.length % teams.length;

  // Count of trainees that ranked each team #1
  const firstPicks: { [teamId: string]: number } = {};
  for (const team of teams) {
    firstPicks[team.id] = 0;
  }
  for (const trainee of trainees) {
    const firstPick = traineePicks[trainee.id]?.[0];
    if (firstPick !== undefined && firstPicks[firstPick] !== undefined) {
      firstPicks[firstPick]++;
    }
  }

  // Most picked teams first so they get the extra trainees that preferered them
  const byPopularity = [...teams].sort((x, y) => {
    if (firstPicks[x.id] !== firstPicks[y.id]) {
      return firstPicks[y.id] - firstPicks[x.id];
    }
    return x.id.localeCompare(y.id);
  });

  const capacity: { [teamId: string]: number } = {};
  for (let i = 0; i < byPopularity.length; i++) {
    if (i < extra) {
      capacity[byPopularity[i].id] = base + 1;
    } else {
      capacity[byPopularity[i].id] = base;
    }
  }

  // Lookups from id back to the object
  const teamsById: { [teamId: string]: Team } = {};
  for (const team of teams) {
    teamsById[team.id] = team;
  }

  const traineesById: { [traineeId: string]: Member } = {};
  for (const trainee of trainees) {
    traineesById[trainee.id] = trainee;
  }

  // Trainees each team is currently holding
  const held: TeamAssignments = {};
  for (const team of teams) {
    held[team.id] = [];
  }

  // Each trainee's full order of teams and how far they've pitched
  const pitchLists: { [traineeId: string]: string[] } = {};
  const nextIndex: { [traineeId: string]: number } = {};
  for (const trainee of trainees) {
    pitchLists[trainee.id] = pitchList(
      trainee,
      teams,
      traineePicks,
      answersById,
    );
    nextIndex[trainee.id] = 0;
  }

  const free = [...trainees].sort((x, y) => x.id.localeCompare(y.id));

  // Keep going until every trainee is held by a team
  while (free.length > 0) {
    // Take the first unplaced trainee and their next team to pitch to
    const trainee = free.shift()!;
    const teamId = pitchLists[trainee.id][nextIndex[trainee.id]];
    nextIndex[trainee.id]++;
    const team = teamsById[teamId];

    // Team has room: accept (for now, they can still be bumped later)
    if (held[teamId].length < capacity[teamId]) {
      held[teamId].push(trainee.id);
      continue;
    }

    // Team takes no trainees at all (capacity 0): turn down
    if (capacity[teamId] === 0) {
      free.push(trainee);
      continue;
    }

    // Team is full: is trainee a less wanted than trainee b? (higher score, then bigger id)
    const isWorse = (aId: string, bId: string): boolean => {
      const aScore = teamRank(team, traineesById[aId], leadPicks, answersById);
      const bScore = teamRank(team, traineesById[bId], leadPicks, answersById);
      if (aScore !== bScore) {
        return aScore > bScore;
      }
      return aId.localeCompare(bId) > 0;
    };

    // Find the team's least-wanted held trainee
    let worstId = held[teamId][0];
    for (const heldId of held[teamId]) {
      if (isWorse(heldId, worstId)) {
        worstId = heldId;
      }
    }

    if (isWorse(worstId, trainee.id)) {
      // New trainee is wanted more: swap them in, the bumped one pitches again
      held[teamId] = held[teamId].filter((id) => id !== worstId);
      held[teamId].push(trainee.id);
      free.push(traineesById[worstId]);
    } else {
      // Turned down: try their next team
      free.push(trainee);
    }
  }

  return held;
}
