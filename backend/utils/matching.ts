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
 * > Pairs, one trio if odd (admins can form a 4 lead team if need be).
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
 * > A team's rank of a trainee is sum of the leads' rank for them in their
 * completed list. Ties go to id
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

// replace with enums for focus and timeline when decided
type Answers = { focus: string[], timeline: string[]}

type RankedPicks = { [memberId: string]: string[] };
type Member = { id: string; answers: Answers };
type Team = { id: string; leadIds: string[] };
type AnswersById = { [memberId: string]: Answers };

/**
 * Find tier element (for people that are unranked)
 * tier = 0 if all multi-choice are answered the same
 */
function tier(a: Answers, b: Answers): number {

    throw new Error("not implemented");
}

/**
 * Score member (leads choosing co-leads or trainees)
 * Use rank, if none then use const + tier
 */
function memberRank(picks: string[], pickedId: string, tier: number): number {
    // if ranked then return it
    // else return unranked + tier
    throw new Error("not implemented");
}

/**
 * Score of teams, by trainee's rank
 */
function teamRank(
  team: Team,
  trainee: Member,
  leadPicks: RankedPicks,
  answersById: AnswersById,
): number {
  throw new Error("not implemented");
}

/** co-lead pairing
 * edge case  of < 2 leads
 */
export function pairLeads(leads: Member[], coleadPicks: RankedPicks): string[][] {
    // if leads.length < 2 return error
    // pair = []
    // for two different leads A and B
        // rank AB = memberRank(colead picks by A, B, tier(A,B))
        // rank BA = memberRank(colead picks by B, A, tier(B,A))
        // pairs.push({A,B, score: rankAB + rankBA, best: min(rankAB, rankBA)})
    // sort pairs by score then best then id

    // paired = empty set
    // teams = []
    // for each pair in pairs
        // if A not in paired and B not in paired
            // teams.push([A,B])
            // add A, B to paired

    // leftover = lead not in pair (only exists if total is odd)
    // if leftover exists
        // for each team, trioScore = sum of rankOf(members) + rankof(members)
        // add leftover to team with lowest trioscore

    // return teams
    throw new Error("not implemented");
}

/**
 * Order a trainee pitches in: ranked teams, then the rest by tier then id
 */
function proposalList(
  trainee: Member,
  teams: Team[],
  traineePicks: RankedPicks,
  answersById: AnswersById,
): string[] {
  // ranked = trainee's ranked picks (only valid team ids)
  // rest = all other teams sorted by tier (against union of leads' answers) then id
  // return ranked, then rest
  throw new Error("not implemented");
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
): { [teamId: string]: string[] } {
  // fixed capacity of base and extra
  // held = empty list for each team
  // nextIndex = 0 for each trainee
  // free = queue of all trainees by id

  //while free not empty:
    //T = take from free
    //list = proposalList(T)
    //team = list[nextIndex[T]]
    //nextIndex[T] += 1
  //
  //if held[team].length < capacity[team]:
    //add T to held[team]
  //else:
    //worst = trainee in held[team] with highest teamRank (tie --> bigger id)
  //if teamRank(team, T) < teamRank(team, worst):   tie--> smaller id wins
    //replace worst with T
    // put worst back in free
  //else:
    // put T back in free

  // return held
    throw new Error("not implemented");
}