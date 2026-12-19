# ShiftPatch
Original local demo for Merry Shipmas (Open Build). Open index.html in a modern browser. No setup, accounts, API, backend or network requests. The default full-day Bay A closure shows one job flagged for follow-up. Choose the 10:00–13:00 closure to compare. Click a customer draft to reveal the copy button. If clipboard access is blocked for local files, the text is selected for manual copy.
 
Tests: node --test planner.test.js
 
Fixture assumptions: one fictional workday (08:00–18:00), 15-minute increments, no customer info, three bays, one outage, bay capability matching only. Fixed bookings remain untouched. Jobs affected by the outage are placed greedily, earliest existing appointment first, into the earliest compatible slot at or after their original start. This is feasible scheduling, not global optimization; staff/parts/travel constraints are not modeled. Copy is manual and no message is sent. No contest submission or public deployment included.
## 60-second walkthrough
0–10s: Bay A’s lift is down for the full day. The original schedule remains visible alongside the proposed recovery plan.
10–25s: Four jobs stay put, three move, and one needs follow-up. SP-04’s 16:00 suspension diagnostic cannot move earlier, and the flex lift is busy until closing.
25–40s: Open SP-04’s customer draft and copy it. It says a replacement slot is not yet confirmed. ShiftPatch does not send anything.
40–60s: Try the 10:00–13:00 closure. Six stay put and two move. The morning brake inspection and afternoon suspension diagnostic aren’t affected. Use the bay timelines to compare.


## Build disclosure
Creator: **Mudher Ahmad (مظهر أحمد)**

OpenAI ChatGPT/Codex assisted in implementation, design, and testing at the entrant’s direction. This is a prototype with no live workshop connections, customer data, or model-powered runtime.