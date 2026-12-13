# FoodLoop Campus · 2 minute 48 second demo

## Recording setup

Use a desktop browser around 1440 × 950 at 100% zoom. Start from a fresh load with the 40/60 cost weighting. Keep the synthetic dataset badge visible in the opening shot. Hide notifications and bookmarks. Rehearse both downloads and use a short cut between views if needed. Leave the last 12 seconds of the three-minute limit as margin.

| Time | Screen direction | Narration |
| --- | --- | --- |
| 0:00–0:16 | Start on the planner. Point to the dataset badge and the menu cards. | A kitchen can have meals left over while students leave without their preferred lunch. FoodLoop Campus lets a manager test tomorrow's menu before cooking. We're using four menus and 90 days of synthetic data. |
| 0:16–0:37 | Show Rainy Exam Week. Scroll to compare salad and ramen against fixed quantities. | It's a rainy Friday during exams. Look at the change in the mix. The model recommends fewer salads and more ramen. The total is close to the fixed batch, but the expected number of missed requests falls. |
| 0:37–0:55 | Select Sunny Open Campus. Pause on the banner and the unmet-meals line. | Now visitors arrive. More portions can mean more expected waste. Here's the other side of the decision, the number of requests we'd miss if we kept the usual batches. |
| 0:55–1:17 | Select Cold Monday. Move stockout priority up to 80%, then back to 60%. Show the menu cards. | Each dish has its own forecast. P50 is median demand. The range shows the central 80 percent of modeled outcomes. When we put a bigger penalty on running out, the kitchen cooks further into that range. The forecast itself stays the same. |
| 1:17–1:37 | Raise one batch manually and show Compare prep choices. Return to the top and export the prep sheet. | The manager still has the final say. Moving one slider shows the cost of that judgment against both fixed and recommended prep. The CSV includes the manager's actual selection. |
| 1:37–2:04 | Choose Semester Holdout Backtest. Highlight MAE, waste and stockouts. Export backtest. | We replayed the last 30 days. Each day's model learned only from earlier observations. At the default weighting, fixed batches wasted 1,747 meals. FoodLoop wasted 624. Missed requests also fell, from 941 to 291. These are simulated results. |
| 2:04–2:29 | Open Impact Lab. Scrub the timeline. Alternate fixed and FoodLoop heatmaps. | The chart shows all 90 service days. Green marks the evaluation period. The heatmaps separate waste from shortages by dish and weather. This is where a manager can investigate a pattern behind the totals. |
| 2:29–2:48 | Show Model & impact assumptions and return to the semester projection. | We translate surplus into mass and estimated emissions using explicit recipe assumptions. A 15-week projection shows the potential scale. Our next step is validating those assumptions with a campus kitchen, measuring both leftovers and missed meals. |

Keep the 60% stockout setting during the backtest to match the spoken numbers. If recording with different settings, read the current table instead.
