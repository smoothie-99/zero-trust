# Scripted difficulty experiment
Source: GitHub Actions run 48950020942, commit 119fdf2b0824be73f9b3c9ade2370d6e77d1cf55.

| Pressure per incorrect verification | Wins | Score range | Median score | Failure cause |
|---|---:|---:|---:|---|
| 20 percentage points | 10/10 | 828–992 | 910 | None |
| 25 percentage points | 8/10 | 0–992 | 890 | Two sessions blocked after four errors |

Same mission, 300-second limit, paired scripted actions, synthetic one-second increments. Only pressure changes. Baseline remains the default 20 because it allows more learning attempts and avoids repeated four-error failures; 25 remains optional advanced mode. This is not a human play experiment; elapsed values are simulated engine time, not human reaction time. Original human-play CSV remains empty. See difficulty-scripted-results.csv for actual logged engine outputs.
