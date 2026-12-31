# Admin sections: More, Recipes kitchen, Ranking, Sample CVs, Finance, Activity (v39)

## Navigation
- Five sections had no group and fell into a catch-all "More" heading:
  Recipes kitchen and Sample CVs are now under Content, Ranking and Activity under Growth,
  and Finance under Revenue. No admin tab falls into "More" any more.

## Charts and summaries (new shared kit: src/components/admin-charts.tsx)
- Activity: four summary tiles, a 24-hour trend of events per hour, and a donut of the mix
  of activity types. The live feed and filters are unchanged.
- Ranking: a score bar chart for the top items of the chosen method, above the ranked list.
- Finance: a bar chart of balance by account, and a donut of money reserved for pending
  rewards and pending payments. The existing cards and queue are unchanged.

## Not changed in this release
- Recipe kitchen and Sample CVs: only their navigation placement changed. Their editors keep
  their existing layout and behaviour.
- Public pages for recipes and sample CVs were not re-checked in this release.

## Not verified here
The database and the running app are not available here, so the checks were made by reading
the code. Please test: open Activity and confirm the trend and mix charts show data; open
Ranking, load analytics, and confirm the score chart matches the list; open Finance and
confirm the account and reserved charts match the cards above them; confirm the sidebar shows
no "More" heading for admins.
