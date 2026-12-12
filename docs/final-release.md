# Final release candidate
- Red: four fictional assessment missions, evidence checklist and next-action guide, cosmetic collection, safe exit and fictional arrest.
- Blue: six incident scenarios, current-stage guide, incident checklist, single execution per input and result scene.
- Local browser simulation only; no real shell or external target requests.
- Previous Red guidance commit CI passed. This commit requires its own CI result.
- Manual acceptance: two desktop sizes, all four Red missions, full Blue campaign, timeouts, close and retry, storage corruption, 10-minute session, console errors, audio mute, and difficulty trials. Actual play measurements not recorded.
- Deployment: use Vercel Vite preset on feat/open-world, build npm run build, output dist. No production deployment performed.
- C15 pause implemented in both mission modes; actual verification results must be checked. No claim of full assignment compliance.
