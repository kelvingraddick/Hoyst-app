// PostHog HogQL definitions. All rates return their numerator, denominator and pending count.
const appFilter = `properties.platform IN ('ios', 'android') AND properties.is_internal = false
  AND coalesce(pdi.person.properties.hoyst_internal, false) = false
  AND properties.environment IN ('beta', 'production') AND timestamp >= toDateTime('2026-11-01 15:00:00', 'UTC') AND timestamp <= now()`;
const cohort = `WITH signups AS (
  SELECT person_id, min(timestamp) AS onboarded_at, argMin(properties.platform, timestamp) AS onboarding_platform FROM events
  WHERE event = 'onboarding_completed' AND ${appFilter} GROUP BY person_id
), taps AS (
  SELECT person_id, timestamp, properties.mode AS mode, properties.cadence AS cadence FROM events
  WHERE event = 'tap_in_saved' AND properties.outcome IN ('done', 'partial', 'failed') AND ${appFilter}
), activations AS (
  SELECT s.person_id, min(t.timestamp) AS activated_at,
    argMin(t.mode, t.timestamp) AS mode, argMin(t.cadence, t.timestamp) AS cadence
  FROM signups s JOIN taps t ON s.person_id = t.person_id
  WHERE t.timestamp >= s.onboarded_at AND t.timestamp < s.onboarded_at + INTERVAL 7 DAY GROUP BY s.person_id
)`;
const hogql = (name, description, query, emptyRow, ctes = '') => ({
  name,
  description,
  query: {
    kind: 'DataVisualizationNode',
    display: name === 'Onboarded testers' ? 'BoldNumber' : 'ActionsTable',
    source: {
      kind: 'HogQLQuery',
      query: emptyRow
        ? `${ctes || 'WITH'}${
            ctes ? ',' : ''
          } beta_results AS (${query}) SELECT * FROM beta_results UNION ALL ${emptyRow} WHERE (SELECT count() FROM beta_results) = 0`
        : `${ctes ? ctes + '\n' : ''}${query}`,
    },
  },
});
export const dashboardDefinition = {
  name: 'Hoyst public beta: iPhone and Android',
  description:
    'Five outside-QA first saves are a learning milestone. Promotion day zero is the actual public push; goals are 25 onboarded within seven days and 50 within fourteen. Cohorts below begin November 1, 2026. Internal events and accounts marked hoyst_internal are excluded. Optional analytics can undercount. Website sessions, store installs and app accounts are separate populations.',
  insights: [
    hogql(
      'Onboarded testers',
      'Unique observed beta accounts. Internal/development events and accounts marked hoyst_internal are excluded, including historical QA activity on public builds.',
      `SELECT uniq(person_id) AS onboarded_testers FROM events WHERE event = 'onboarding_completed' AND ${appFilter}`,
    ),
    hogql(
      'Onboarded testers by first platform',
      'Each account belongs to the platform of its earliest observed onboarding completion. Accounts used on both devices are not double counted.',
      `SELECT onboarding_platform, count() AS onboarded_testers FROM signups GROUP BY onboarding_platform`,
      `SELECT '(no onboarded cohorts)' AS onboarding_platform, 0 AS onboarded_testers`,
      cohort,
    ),
    hogql(
      'Activation: mature seven-day cohorts',
      'Accepted non-skip Tap Ins require an active Commitment membership, so their successful save also verifies setup. Seven elapsed days of observation required.',
      `SELECT 'all' AS onboarding_platform, countIf(s.onboarded_at + INTERVAL 7 DAY <= now()) AS eligible,
 countIf(s.onboarded_at + INTERVAL 7 DAY <= now() AND a.activated_at IS NOT NULL) AS activated,
 round(100.0 * countIf(s.onboarded_at + INTERVAL 7 DAY <= now() AND a.activated_at IS NOT NULL) / nullIf(countIf(s.onboarded_at + INTERVAL 7 DAY <= now()), 0), 1) AS activation_percent,
 countIf(s.onboarded_at + INTERVAL 7 DAY > now()) AS pending
FROM signups s LEFT JOIN activations a ON s.person_id = a.person_id
UNION ALL
SELECT s.onboarding_platform, countIf(s.onboarded_at + INTERVAL 7 DAY <= now()) AS eligible,
 countIf(s.onboarded_at + INTERVAL 7 DAY <= now() AND a.activated_at IS NOT NULL) AS activated,
 round(100.0 * countIf(s.onboarded_at + INTERVAL 7 DAY <= now() AND a.activated_at IS NOT NULL) / nullIf(countIf(s.onboarded_at + INTERVAL 7 DAY <= now()), 0), 1) AS activation_percent,
 countIf(s.onboarded_at + INTERVAL 7 DAY > now()) AS pending
FROM signups s LEFT JOIN activations a ON s.person_id = a.person_id GROUP BY s.onboarding_platform`,
      undefined,
      cohort,
    ),
    hogql(
      'Second-week repeat use by initial mode and cadence',
      'Window is [activation + 7 days, activation + 14 days). Monthly cadence is reported separately and is not a weekly retention pass/fail test.',
      `SELECT 'all' AS onboarding_platform, a.mode, a.cadence, countIf(a.activated_at + INTERVAL 14 DAY <= now()) AS eligible,
countIf(a.activated_at + INTERVAL 14 DAY <= now() AND coalesce(r.returns, 0) > 0) AS returned,
round(100.0 * countIf(a.activated_at + INTERVAL 14 DAY <= now() AND coalesce(r.returns, 0) > 0) / nullIf(countIf(a.activated_at + INTERVAL 14 DAY <= now()), 0), 1) AS repeat_percent,
countIf(a.activated_at + INTERVAL 14 DAY > now()) AS pending
FROM activations a LEFT JOIN returns r ON a.person_id = r.person_id GROUP BY a.mode, a.cadence
UNION ALL
SELECT s.onboarding_platform, a.mode, a.cadence, countIf(a.activated_at + INTERVAL 14 DAY <= now()) AS eligible,
countIf(a.activated_at + INTERVAL 14 DAY <= now() AND coalesce(r.returns, 0) > 0) AS returned,
round(100.0 * countIf(a.activated_at + INTERVAL 14 DAY <= now() AND coalesce(r.returns, 0) > 0) / nullIf(countIf(a.activated_at + INTERVAL 14 DAY <= now()), 0), 1) AS repeat_percent,
countIf(a.activated_at + INTERVAL 14 DAY > now()) AS pending
FROM activations a JOIN signups s ON a.person_id = s.person_id LEFT JOIN returns r ON a.person_id = r.person_id GROUP BY s.onboarding_platform, a.mode, a.cadence`,
      "SELECT '(no activated cohorts)' AS onboarding_platform, '' AS mode, '' AS cadence, 0 AS eligible, 0 AS returned, NULL AS repeat_percent, 0 AS pending",
      `${cohort}, returns AS (
SELECT a.person_id, count() AS returns FROM activations a JOIN taps t ON a.person_id = t.person_id
WHERE t.timestamp >= a.activated_at + INTERVAL 7 DAY AND t.timestamp < a.activated_at + INTERVAL 14 DAY GROUP BY a.person_id
)`,
    ),
    hogql(
      'Stage reach and Circle requests',
      'Independent PostHog identities, including guests, not Firebase account counts or an attributed ordered funnel. Requests, accepted memberships and owner review actions remain separate.',
      `SELECT event, uniq(person_id) AS identities FROM events WHERE ${appFilter} AND event IN ('app_opened','onboarding_started','onboarding_completed','commitment_created','circle_join_requested','circle_joined','circle_join_reviewed','tap_in_saved','invite_opened') GROUP BY event ORDER BY identities DESC`,
      "SELECT '(no observed stages)' AS event, 0 AS identities",
    ),
    hogql(
      'Website campaign sessions and beta destination clicks',
      'Anonymous browser sessions cannot be joined to store installs or authenticated app accounts.',
      `SELECT properties.utm_campaign AS campaign, properties.utm_source AS source, properties.utm_medium AS medium, properties.utm_content AS content,
uniqIf(distinct_id, event = 'website_session_started') AS browser_sessions,
uniqIf(distinct_id, event = 'testflight_clicked') AS sessions_clicking_testflight,
uniqIf(distinct_id, event = 'android_beta_clicked') AS sessions_clicking_android
FROM events WHERE properties.platform = 'web' AND properties.is_internal = false AND timestamp >= toDateTime('2026-11-01 15:00:00', 'UTC') AND event IN ('website_session_started','testflight_clicked','android_beta_clicked') GROUP BY campaign, source, medium, content ORDER BY browser_sessions DESC`,
      "SELECT '(no campaign activity)' AS campaign, '' AS source, '' AS medium, '' AS content, 0 AS browser_sessions, 0 AS sessions_clicking_testflight, 0 AS sessions_clicking_android",
    ),
    hogql(
      'Self-reported discovery',
      'Optional source question after onboarding. Separate from website campaign attribution.',
      `SELECT properties.source AS source, uniq(person_id) AS accounts FROM events WHERE event = 'acquisition_source_selected' AND ${appFilter} GROUP BY source ORDER BY accounts DESC`,
      "SELECT '(no responses)' AS source, 0 AS accounts",
    ),
    hogql(
      'Feedback contact attempts',
      'Opening an email draft or Instagram profile does not prove feedback was sent.',
      `SELECT properties.intent AS intent, properties.channel AS channel, uniq(person_id) AS accounts FROM events WHERE event = 'feedback_contact_opened' AND ${appFilter} GROUP BY intent, channel`,
      "SELECT '(no contact attempts)' AS intent, '' AS channel, 0 AS accounts",
    ),
  ],
};
