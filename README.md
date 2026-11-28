# Wedding Cost Simulator

A 10-level, 2-minute game that adds up an Indian wedding (tent, khana, daaru, sona, honeymoon),
then shows how much comes from savings, how much from a loan, the EMI, and a month-by-month
calendar of the years after.

- `wedding-cost-simulator.html` - the whole app (HTML + CSS + JS, no dependencies except Google Fonts).
- `build.sh` - wraps it into `index.html`, the page GitHub Pages serves.
- `Code.gs` - Google Apps Script that appends leads to a Google Sheet.

## Host on GitHub Pages
1. `./build.sh`
2. Commit `index.html`, then Settings > Pages > Deploy from branch > `main` / root.

## Lead capture (name, phone, email)
1. Create a Google Sheet. Extensions > Apps Script, paste `Code.gs`.
2. Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**. Copy the URL.
3. Set `LEAD_ENDPOINT` at the top of the script in `wedding-cost-simulator.html`, run `./build.sh`, push.
4. `REQUIRE_LEAD = true` makes phone + email compulsory at the bill level.

Two rows are written per visitor: `lead` (at the bill level) and `completed` (at the final screen).

## Share link
`GAME_URL` at the top of the script is the link printed on the share card and added to the caption.
On its own domain the page uses its real address instead.

## Changing prices
All rates sit in the "price book" block at the top of the script (tier-1 rupees; `TIER` holds the
tier-2 / tier-3 factors). Sources are listed inside the app under "Ye numbers kahan se aaye?".
