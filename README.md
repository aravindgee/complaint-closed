# Complaint Closed

Run a fictional Chennai ward for five years. Sixty complaints, five neighbourhoods, one road crew. A birthday cutout can undo a perfectly good footpath.

## Play

Open [index.html](index.html) in a desktop or mobile browser with WebGL 2. It works offline. The game remembers one term in browser storage when available.

Acknowledge the fiction and entertainment disclaimer, then choose a difficulty. Every career opens with a briefing about the election, its political challenges and your starting budget. Choose **Play the first 90 days** for a guided first quarter, or skip the tutorial to go straight to the ward.

## Your first 90 days

Decide what to do about the missing crossing at Anbu School. Schedule a quick fix, build a lasting crossing, or close the file on paper and face an inspection. Pick the other repairs yourself or ask Kayal to recommend work. When Flex Babu calls, vote and check the impact on your campaign before finishing the quarter.

These choices count toward your term. The April report compares your opening budget, approval, forecast and complaints with the actual results. Skipping partway through keeps your decisions. To practise without changing your save, select the game logo and **Replay the first 90 days**.

## Plan a quarter

Win over 50% of the vote after 20 quarters. Each quarter covers three months, with one repair crew shared by all five neighbourhoods.

1. Select **Plan quarter** or press Space. Tap a month, choose a neighbourhood and select a quick fix or lasting repair. You can also queue work directly from a complaint.
2. **Fill empty months** suggests jobs, starting with local priorities. Review costs, change a job or clear a slot. The estimate includes grants up to the last month of the quarter. Empty slots leave the crew idle.
3. Select **Run quarter**. The game pauses for council votes and the year-five manifesto. It resumes automatically after your choice unless you select **Keep the plan paused after voting**. If a repair becomes unavailable or too expensive, change or clear it to continue.
4. Tap the green report to review repairs, reopened files, finances and changes in voter support. **Journal → Quarters** keeps the quarterly reports.

You can run just the current month to make calls, hold meetings or adjust the plan between jobs. Grants, wear, permits and inspections still apply monthly. October through December bring extra wear. Older saves resume in their current month.

## Around the ward

- **City** lets you change neighbourhoods, switch map layers or pause traffic and pedestrians with Reduced motion. The normal map highlights three urgent files. Zoom in to see more. Drag to pan, scroll to zoom and press R to rotate.
- **Inbox** lists required decisions, local priorities and resident stories. Select a pin or a pedestrian to hear a complaint. Use **All local files → Show on map** to locate a distant complaint. Quick fixes last up to five months. A paper closure gets reviewed after two months.
- **Career** tracks your vote forecast, nomination, yearly objectives and standing. Select a year for its report, a metric to see what changed or **Up next** for the calendar. The **Ward directory** lists officials, political contacts and residents.
- **Journal** lets you review spending, decisions, audits and achievements. Older saves begin recording monthly comparisons when you first open them in this version.

Use **Your next move** for the next required action and a timely suggestion. Select the re-election meter to see your progress in Career. Tap the date to see the monthly briefing, then **What changed?** for a breakdown.

Use **Inbox → Political requests** for one call each month without consuming the repair crew. Media affects approval. Goodwill of 65 or more lowers lasting repair costs by ₹1 lakh. Below 35, costs rise by ₹1 lakh. Suspect contracts can trigger blacklisting and support losses at audit.

In February of year five, publish five promises. Keep each service working in at least three neighbourhoods at the election. Each promise kept adds a point and each one broken costs a point. Win over 50% of the vote weighted by population and turnout after 20 quarters. A win unlocks a fresh term with selected career statistics carried forward.

## Map layers

Choose **City** or tap the layer name above the map. Tap the key for local details. Switch back to **Normal** to see the three most urgent complaints.

- **Infrastructure** traces the roads in blue. Service symbols show remaining repair points. Orange marks failed services, yellow marks 1–5 points left and green marks 6 or more.
- **Political** shows the neighbourhood’s vote split, approval, turnout and active events. Tap the ring to compare races or a flag to investigate an obstruction.
- **Safety** highlights open hazards by their effect on the safety score. Larger red areas carry more risk. Rain makes blocked drains more dangerous.
- **Complaints** distinguishes priority files, open cases and paper closures awaiting review.
- **Street voices** highlights the street where this quarter’s story takes place. Tap the residents to hear both sides.

## Street voices

Open **Inbox → Community meetings** or the matching complaint to hear two residents describe the same situation. Each neighbourhood gets a different story every quarter. You can use a single free ward meeting per month, fund a response for ₹2 lakh, or let residents continue on their own. A response lasts through the quarter and leaves the crew available.

Neighbours already helping give +2 safety. An obstruction costs 3 safety while the complaint remains unresolved. Meetings and funded responses replace these modifiers with +4 and +6 respectively, capped at 100. At quarter end, neighbours who help prevent one point of wear on the affected repair. An unresolved street obstruction adds one. Civic action alone never closes the repair file.

## Careers

| Career | Starting cash | Monthly grant | Starting support | Nomination |
| --- | ---: | ---: | --- | --- |
| Political Heir (Easy) | ₹65 lakh | ₹10 lakh | 68 party | 35 points |
| MLA Aspirant (Standard) | ₹44 lakh | ₹7 lakh | 50 party | 45 points |
| Independent Candidate (Hard) | ₹26 lakh | ₹5 lakh | 15 volunteers | Guaranteed ballot place |

Every career starts new lasting repairs at 30 points. The monsoon and freight rules apply equally. Older saves retain existing repair points and any party ticket already awarded. Saves without a difficulty use Standard.

**Political Heir** faces family favours and inherited scandals. **MLA Aspirant** needs to impress party leadership while serving the ward. For both, the ticket score includes party support, approval, integrity, disputed contracts and the last election. Missing the threshold means standing independently with a six-point penalty.

**Independent Candidate** starts with the Tiffin Box symbol. Open **Inbox → Political requests** to canvass or crowdfund. Both use the monthly call. Canvassing costs ₹1 lakh and adds four volunteers and one recognition level, up to three levels. Donations are available every three months and rise with volunteer numbers. A lasting repair gains a volunteer. Closing a file on paper loses three.

Independents start with a campaign adjustment of −12. Recover one point per 15 volunteers, recognition level and local endorsement. Each neighbourhood endorses you while at least three services work, including its priority. Each quarter’s last month delays non-priority lasting work unless the neighbourhood endorses you or goodwill reaches 50. In year five Thalaivar offers a party ticket. Accepting ends the volunteer campaign and costs trust, integrity and media support.

See [career design notes](CAREERS.md) for playtesting goals and future ideas.

The cast, political events, neighbourhoods, costs and scoring rules are fictional.

## Build

Run `node test.mjs` to check the simulation and `node build.mjs` to regenerate the standalone [index.html](index.html) from the HTML shell, CSS, JavaScript and bundled Three.js. No package installation is required.

The rendering helpers and portrait system adapt the local Data Center Tycoon project. Three.js is distributed under the [MIT licence](vendor/Three-LICENSE.txt).
