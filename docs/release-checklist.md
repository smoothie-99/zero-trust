# Release verification (manual evidence)
Commit 9a36934438e1c534f41b039131561ba2b79d951d: CI run 48946960319 succeeded. New commit requires separate verification.

| Check | Expected | Actual |
|---|---|---|
| 1366x768 and 1920x1080 | Controls visible; no horizontal clipping | Prior CI browser checks passed for tested views |
| Open laptop and start | Five-minute clock | Not run |
| Esc and close button before deadline | Safe withdrawal, fresh next attempt | Not run |
| Timeout / 100 risk | Arrest and respawn, previous gear retained | Player reported failure observed; exact trigger not recorded |
| Complete each of four targets | One reward each, no duplicate | Player reported success and keyring received; not all four manually verified |
| Refresh with valid / invalid storage | Persist valid records / safe defaults | Not run |
| Focus change and resize | No unexpected pause, state maintained | Not run |
| Explicit pause / resume | Timer, evidence, damage, stage frozen; resume same state | Automated tests added; results pending |
| Blue six incidents | Existing behavior preserved | Not run |
| Ten-minute session | Playable; zero console errors | Real-time CI test added, result pending |
| Public deployment and source | Anonymous access | Not run |

C15 pause implemented; verify frozen timer, state and resumed progress. 10 baseline + 10 changed-pressure plays still need actual measurements. Record score, elapsed seconds, result and failure reason for each. No invented results. Production deployment not executed.
