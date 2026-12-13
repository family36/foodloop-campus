# FoodLoop Campus

A browser-only campus dining simulator for GenHacks, Healthcare & Environmental. Change tomorrow's weather and campus schedule, choose a shortage penalty, and export a four-menu prep sheet. Replay the last 30 days to see how much each policy would have discarded and how many requests it would have missed.

**Synthetic Campus Dataset.** All 360 menu observations, kitchen parameters, prices and emissions intensities are simulated. No university supplied records, deployed the system or verified these savings.

## Run locally

Use Node.js 22.13+ and npm. From the project root, in an environment with registry access, run

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. There are no keys, credentials, remote fonts, backend services or runtime API requests. Reloading resets the simulation.

```sh
npm test
npm run build
npm run preview
```

Vitest checks reproducibility, ridge coefficients, temporal separation, moving averages, quantiles, overrides, error and impact calculations, holdout regression values and CSV escaping. The build type-checks the project before bundling into `dist/`.

## Try a decision

1. Start with **Rainy Exam Week** at the default 40/60 waste-to-stockout weighting. Compare predicted demand for ramen and salad against fixed batches.
2. Switch to **Sunny Open Campus**. A busier service can justify more prep even when expected surplus rises. Check the unmet-meals line and the loss comparison.
3. Move a menu slider, compare all three plans and export the selected batches. Each menu can return to its recommendation. Changing conditions, priority or preset clears manual edits.
4. Choose **Semester Holdout Backtest**. Changing priority updates production and cost in both reports while the demand errors stay constant. Tomorrow's conditions do not rewrite the historical data.
5. In **Impact Lab**, inspect individual days and switch heatmaps between policies. Report exports contain the three model summaries for days 61–90.

## Data and forecasting

`src/data/campusData.ts` generates 90 consecutive service days beginning on a Monday with a seeded 32-bit linear congruential generator. Four menus share traffic variation. Individual demand also reflects weekday, weather, temperature, scheduled events, menu preferences and noise. Demand includes requests that the kitchen could not fulfill. Real sales data would need a way to count missed requests.

`src/engine/forecaster.ts` compares three policies.

- **Fixed Batch** uses the same planned portions each day as both forecast and production.
- **7-Day Moving Average** rounds the mean of the previous seven observed counts. The first day uses fixed prep and the next six use available history.
- **FoodLoop Feature-Aware Forecaster** fits each menu separately. Inputs are an intercept, temperature scaled as `(°C − 18) / 10`, and one-hot indicators for weekday, weather and event. It never reads the generator's traffic or preference coefficients to fit the model.

For a history of length n, the least-squares objective is

```text
minimize  ||y − Xβ||² + 0.6 Σ(j > 0) βⱼ²
β = (XᵀX + 0.6 diag(0,1,…,1))⁻¹ Xᵀy
```

The implementation solves the linear system by elimination. It leaves the intercept unpenalized. For each historical residual, form a possible new demand

```text
Dᵢ = max(0, round(x_new β + (yᵢ − xᵢ β) √(n / max(5, n − 13))))
```

The 13 approximates independent feature degrees of freedom. This residual adjustment is heuristic. Sorted scenarios supply nearest-rank P10, P50 and P90. The middle 80% is a model interval with no guarantee of coverage on new campuses. For the first 14 chart days FoodLoop uses the moving-average policy. Tomorrow's forecast uses all 90 days.

### From demand to prep

For each menu, let `Co` equal ingredient cost per wasted meal. The stockout share `p` runs from 0.10 to 0.90. Define `Cu = Co × p / (1 − p)`. At the default 60%, a missed meal incurs 1.5 times the wasted serving's cost.

```text
overage  = max(Q − D, 0)
shortage = max(D − Q, 0)
loss     = Co × overage + Cu × shortage
Q*       = empirical quantile at Cu / (Cu + Co) = quantile at p
```

This is the single-period Newsvendor solution for equally likely empirical outcomes. The planner averages overage and shortage separately across the scenarios, so both expectations can be positive. Fractional expected meals are averages. Actual production is integer. There is no capacity constraint, carryover or substitution across dishes.

### Evaluation and impact

For every day t, predictors see the day's conditions and observations through t−1. The last 30 predictions per menu form a rolling-origin holdout with 120 errors. After each day its realized demand becomes available for the next fit. With `e = point forecast − demand`, MAE is `mean(|e|)` and RMSE is `sqrt(mean(e²))`. FoodLoop uses P50 for this score. Waste and shortages use prep quantities, summed across menu-days without netting them against each other.

At 40/60, fixed batches waste 1,747 meals and miss 941 requests. FoodLoop wastes 624 and misses 291. These synthetic results depend on how closely the simulated patterns match the model. The 7-day average can perform worse than fixed prep when weekly cycles are strong.

| Menu | Fixed meals | kg/meal | USD/meal | kg CO₂e/kg food |
| --- | ---: | ---: | ---: | ---: |
| Plant-Based Curry | 122 | 0.44 | 2.15 | 1.4 |
| Grilled Chicken | 148 | 0.48 | 3.20 | 4.6 |
| Ramen & Gyoza | 110 | 0.56 | 2.65 | 3.2 |
| Seasonal Salad | 86 | 0.36 | 1.95 | 1.2 |

**Source and scope.** These are illustrative recipe-level assumptions authored for the simulator in `menus`. They have no measured or published provenance. Replace them with weighed portions, purchasing records and region-specific lifecycle assessments before operational use. Embodied production emissions associated with waste equal surplus servings × kg/serving × intensity. Packaging, disposal, cooking energy and alternative food purchases are excluded.

Savings equal fixed minus comparison. Estimated cost saved includes the modeled shortage penalty. Ingredient savings count only avoided surplus ingredient cost. The semester projection multiplies each holdout difference by 105/30, assuming seven service days per week for 15 weeks and the same demand mix. Avoided surplus meal equivalents do not count donated meals. Negative savings are possible.

## Deployment

- **Vercel** — Import the repository, select Vite, use `npm run build` and publish `dist`. No environment variables are needed.
- **GitHub Pages** — Run the build. In Settings → Pages choose GitHub Actions, then upload `dist` with `actions/upload-pages-artifact` and deploy via `actions/deploy-pages` with Pages write and ID token write permissions. Alternatively publish the contents of `dist` at the root of a dedicated `gh-pages` branch and select that branch in Pages settings. The relative Vite base supports project subpaths.

## Tools and AI disclosure

React 19 and React DOM render the UI. TypeScript, Vite, the React Vite plugin, Tailwind CSS with its Vite plugin, and Vitest provide the toolchain. Local SVG components draw all charts, icons and food illustrations. OpenAI Codex assisted with product design, code, synthetic data generation, test design, verification and writing the submission package. No AI inference runs in the app.

See [the Devpost draft](SUBMISSION_DEVPOST.md) and [the demo guide](DEMO_SCRIPT_180S.md).
