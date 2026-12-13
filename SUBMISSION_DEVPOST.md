# FoodLoop Campus

**GenHacks · Healthcare & Environmental**

## Inspiration

At lunch, a tray of untouched salad and an empty ramen station can tell two sides of the same story. A kitchen can prepare enough meals in total and still disappoint students. We wanted to make that mismatch visible before the first batch goes on the stove.

## What it does

FoodLoop Campus lets a dining manager simulate tomorrow's service. Choose a rainy exam day, a sunny open campus or a cold Monday. Each dish gets a demand range and a suggested batch. Adjust the cost of running out, override a quantity and download the prep sheet.

The backtest compares fixed batches, a seven-day moving average and a feature-aware model. Impact Lab shows when requests went unmet, which menus had surplus and how the differences might add up over a semester.

**This is a Synthetic Campus Dataset.** Every result comes from 90 simulated days across four menus. No university deployment or measured environmental improvement is claimed.

## How we built it

We seeded a repeatable dining simulation with shared changes in foot traffic and menu-specific responses to weather, temperature, weekdays and events. A separate ridge regression learns each dish's patterns from prior observations. Historical residuals generate plausible demand scenarios.

The Newsvendor rule converts these scenarios into a batch quantity. If a missed meal costs the kitchen more than a leftover, the recommended batch rises above median demand. The kitchen can inspect that decision and change it. Everything runs in the browser.

## Challenges

A forecast can be accurate and still lead to an expensive decision. We score forecast error separately from the consequences of cooking a particular quantity. We also count shortages per dish so leftover salad cannot hide a ramen shortage.

For each holdout day, training stops the previous evening. This approach lets us replay decisions without using tomorrow's actual demand.

## Accomplishments

Across 120 simulated holdout menu-days at the default weighting, FoodLoop reduced surplus from 1,747 to 624 meals and unmet requests from 941 to 291 against fixed batches. That represents 484.36 kg less simulated waste. Our illustrative recipe intensities translate this into 1,308.92 kg of avoided embodied CO₂e. These estimates depend on the synthetic demand process and assumed factors.

## What we learned

An open campus can make extra prep worthwhile even when it increases expected waste. Showing the unmet requests next to the environmental estimate makes that trade-off easier to discuss. A shortage penalty also needs to be distinguished from money a kitchen can actually save on ingredients.

## What's next

Work with a willing campus kitchen to measure surplus and unmet requests together, validate interval coverage and replace recipe assumptions with purchasing and lifecycle data. Then test batch limits, allergy-safe alternatives and mid-service replenishment.

## Tools, Libraries & AI Disclosure

We used React 19, React DOM, TypeScript, Vite, the React Vite plugin, Tailwind CSS, its Vite plugin and Vitest. The forecasting engine, chart, icons and illustrations are local TypeScript and SVG. OpenAI Codex assisted with design, implementation, simulation parameters, tests, verification, documentation and this submission draft. Local checks used Node.js and browser automation with Playwright and Microsoft Edge. No generative model, external data service or paid API is used during operation.
