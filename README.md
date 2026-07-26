# Iron Log

A calorie and gym progress tracker: daily calorie/macro logging, workout sets
and volume, and a bodyweight trend chart. Dark, gym-logbook-inspired UI.

## Structure

```
src/
  main.jsx              entry point
  App.jsx                top-level state, tab routing, storage wiring
  index.css              font imports and resets
  lib/
    theme.js              colors and shared inline style objects
    dates.js              date helpers (today, add days, formatting)
    storage.js             localStorage persistence wrapper
  components/
    CalorieRing.jsx        calorie gauge on the dashboard
    MacroBar.jsx            protein/carb/fat progress bar
    TallyMarks.jsx          chalk tally marks for set counts
    DateNav.jsx              day-by-day navigation header
    EmptyState.jsx           empty list placeholder
    GoalsModal.jsx            edit daily calorie/macro goals
  tabs/
    DashboardTab.jsx          "Today" summary view
    FoodTab.jsx                 food log for a selected day
    WorkoutTab.jsx                exercise/set log for a selected day
    ProgressTab.jsx                bodyweight log + trend chart
```

## Running it

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually http://localhost:5173).

## Data storage

All data (goals, food log, workout log, bodyweight log) is saved to the
browser's `localStorage` under keys prefixed with `iron-log:`, so it
persists between sessions on the same browser/device. There's no backend —
if you want to sync across devices later, swap out `src/lib/storage.js`
for calls to a real API and the rest of the app won't need to change.

## Notes

- Weights are in kilograms throughout — search for `kg` in `tabs/` and
  `components/` if you'd rather switch to pounds.
- Clearing your browser's site data will wipe the log, since it's local
  only.
