# ZERO TRUST — ZERO CITY
Third-person browser-based fictional cyber range. Explore four buildings, open a laptop, investigate synthetic systems, complete objectives and collect cosmetic rewards. Blue Team retains six SOC response scenarios.

## Run locally
npm install
npm test
npm run build
npm run dev

## Controls
WASD / arrows move, Shift runs, mouse free orbit (or right-drag), wheel zooms, M map, E opens laptop near a building. Start a mission for a five-minute countdown. Esc or close safely withdraws before timeout; timeout or risk 100 triggers fictional arrest and respawn. Success grants a cosmetic reward once, stored locally. Withdrawal resets the unfinished attempt.

## Red Team
ORBIT BANK: role and policy comparison, SQL input boundary mini lab.
NIMBUS CLOUD: synthetic object storage audit.
SIGNAL TECH: API and dependency health, web output boundary mini lab.
NEXUS IDC: read-only virtual Linux filesystem and permission audit.

All systems are fictional, no real shell, external requests, exploit execution or credentials. Mini labs use fixed benign inputs. Procedural graphics and simplified systems; no full penetration testing engine or LLM.
## Deploy
Vercel: Vite preset, npm install, npm run build, dist output. See vercel.json. Deployment not yet performed. CI validates tests/build; manual browser and difficulty play records required. Explicit mission pause/resume is supported in both modes; paused duration is excluded from the countdown. MIT.

## Camera and collision
Move the mouse over the 3D scene for free orbit (toggle in settings); right-drag mode is available. Wheel zoom. Arcade recoil on walking/running into buildings, selected props and moving street objects; stronger at sprint speed. Reduced motion or recoil toggle disables launch. Collision is an approximate game model, not full rigid-body physics.

Space jumps. Impact launches cause a brief tumble-like pose and recovery; moving traffic can trigger recoil even when standing still. Reduced motion disables jumps and launches. This is arcade physics, not articulated ragdoll or rigid-body simulation.

Collision, jump and landing have short synthesized sound effects, with a mute toggle. Both keyboard and button laptop interaction are gated during airborne/recovery states. No additional physics dependency.

## Mission flow
Red: start, collect required evidence, choose the finding, verify and claim proof, close laptop to view animated outcome. Blue: start, select alerted host, inspect, remediate and verify all six incidents; the guide tracks progress. Block characters and outcome scenes, local progress, optional sounds. See docs/final-release.md for verification and deployment status.
