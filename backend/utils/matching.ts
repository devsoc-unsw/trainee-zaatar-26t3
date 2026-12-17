/** Rules
 *
 * When does this run?
 * > when the cohort phase reaches LEADS_CLOSED or TEAMS_CLOSE,
 * the algo will run once and write to teams.
 * > running results again should replace not add to previous teams formation.
 * >> although most cases of editing e.g. lead leaves after LEADS_CLOSE are
 * done through admin's manual drag and drop, not the algo.
 *
 * Who is included?
 * > only cohort members (have an account and joined the cohort), invalid input
 * is ignored.
 * > cohort members without preferences still get a team
 *
 * Co-leads (greedy, not guaranteed stable)
 * > if we went down the rows and each takes highest available preference, then
 * the order would determine the output (organised by last edited). There are
 * also cases where ppl that mutually ranked 1st are split.
 * > instead we will sum their ranks for eachother and organise by lowest score
 * >> no rank is 999, infinity would hide when the pick is one-sided
 *
 * Team (like hospitals and residency, guaranteed stable)
 * > Trainees propose to teams in rank order, and teams keeps best-ranked
 * trainees up to capcity.
 * > A team's rank of a trainee is sum of the leads' rank for them with
 * unranked as 999.
 * > The algo will satisfy trainee picks team that didn't pick them, over a
 * team that picked a trainee who didn't pick them.
 *
 * Team sizes
 * > The algo will prioritise spreading trainees evenly, so
 * base = floor(trainees/teams) extra = trainees % teams
 * > Every team accepts up to base. The extra slot are shared across all
 * teams, and go to whichever teams want to accept beyond base, so larger
 * teams come from preferences, not order.
 * > Capacity adds up to trainees, so no one is stranded
 *
 * Fallbacks
 * > Fewer than 2 leads, return error
 * > If more teams than trainees, base = 0 so some teams don't have trainees
 * (admins will see during editing phase).
 *
 * Edge cases
 * > Late joiners, admins can create teams or add people to existing ones
 *
 * Notes
 * > deleting a team will delete the preferences of it, should be fine given
 * delete team route will probably be guarded.
 */

/** co-lead pairing
 *
 */
