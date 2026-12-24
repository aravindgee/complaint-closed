# Complaint Closed

Run a fictional Chennai ward for five years. Sixty complaints, five neighbourhoods, one road crew. A birthday cutout can undo a perfectly good footpath.

## Play

Open [index.html](index.html) in a desktop or mobile browser with WebGL 2. It works offline. The game remembers one term in browser storage when available.

- Choose your difficulty and start with the guided crash course or jump straight in. The opening course advances your term. Replay it from **Guide** to practise on a temporary ward.
- Select a pin or a pedestrian to hear a complaint. **People** lists the ward team and the two residents who speak about each file. Quick fixes last up to five months. A paper closure gets reviewed after two months.
- Use **Sites** to switch neighbourhoods. Each has nine intersections. Open **Files** and select **Show on map** to find a distant complaint. The budget and crew are shared.
- Select **Next month** to receive a grant and free up the crew. Resolve council votes to keep time moving. October through December bring extra wear.
- Check **Election** for voter support. Residents weigh current repairs, the monthly record, trust and integrity. Below the party threshold you run independently with a six-point penalty. Win more than half the weighted vote after 60 months.
- Drag to pan, scroll to zoom, and press R to rotate. Use **Guide** to restart.

| Difficulty | Starting cash | Monthly grant | Lasting repair points | Party threshold |
| --- | ---: | ---: | ---: | ---: |
| do you know who my dad is? (Easy) | ₹65 lakh | ₹10 lakh | 40 | 35 |
| Mayoral Aspirations (Standard) | ₹44 lakh | ₹7 lakh | 30 | 45 |
| Suyachi Candidate (Hard) | ₹26 lakh | ₹5 lakh | 22 | 55 |

Existing saves use Standard rules. When an older four-file neighbourhood expands, its additional streets inherit the same proportion of working repairs to preserve local approval.

The cast, political events, neighbourhoods, costs and scoring rules are fictional.

## Build

Run `node test.mjs` to check the simulation and `node build.mjs` to regenerate the standalone [index.html](index.html) from the HTML shell, CSS, JavaScript and bundled Three.js. No package installation is required.

The rendering helpers and portrait system adapt the local Data Center Tycoon project. Three.js is distributed under the [MIT licence](vendor/Three-LICENSE.txt).
