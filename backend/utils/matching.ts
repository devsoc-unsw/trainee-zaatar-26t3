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
 * ranked by compatibility from which multi-select they answered for cohort profile.
 * >> e.g. 999 + 0(all multi-select match, rmb lower score = more preferenced)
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

/** co-lead pairing
 * 
 */

/** teams pairing, gale shapley algo
 * 
 */
