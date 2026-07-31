# Signal ↔ asset map — data reconciliation notes

The **Signal ↔ asset map** tab is the evidence layer that joins EXTERNAL vendor
intelligence (security advisories + lifecycle milestones) to INTERNAL governed
assets. Its KPI aggregates are **derived from the same rows the table renders**
(`signalKpis` in `src/data/assetIntelligence.ts`), so the headline numbers, the
tab badge, and the pagination totals can never drift from each other.

Where the original mock (the reference screenshots) disagreed with the other
tabs, the numbers were reconciled to the canonical source and the discrepancy is
recorded here, per the task's data-consistency rule.

## Reconciled against the other tabs

| Figure | Source of truth | Signal-map value | Note |
| --- | --- | --- | --- |
| **Affected assets** | Asset inventory "123 with findings"; Verra insight "6 vendor signals affect **123** governed assets" | **123** (of 474 scanned) | The reference mock showed **239**. That contradicts both the inventory tab and the Verra insight, so the headline is **123** — the post-filter matched population — with "of 474 scanned" (the pre-filter governed total) exposed as subtext. The 123 assets with findings already include lifecycle-exposed devices, so advisory **and** lifecycle matches roll up into the same 123. |
| **Security advisories** | Source overview "Signals retained = **6**"; Verra insight "**6** vendor signals" | **6** | Matches the mock and the other screens. Interpreted as *distinct vendor advisories* — the "6 vendor signals" the other tabs count. |
| **Lifecycle milestones** | (no conflicting figure elsewhere) | **30** | Matches the mock. These are EOL/EOS events, a distinct category from the "6 vendor signals"; they are not double-counted in the "signals retained" figure. |
| **Signal-asset links** | (no conflicting figure elsewhere) | **405** | Matches the mock. Total signal↔asset matches (grain = one row per link), used for the tab badge and pagination total. 6 advisories + 30 lifecycle milestones = 36 distinct signals producing 405 links across the 123 affected assets. |

## Points worth flagging

1. **"239 affected assets" in the mock was dropped.** Using it would have made
   this tab disagree with the Asset inventory ("123 with findings") and the
   Verra insight ("123 governed assets"). Headline is 123; 474 is surfaced as
   the scanned population, not as the headline.

2. **"Signals retained = 6" counts advisories only.** This tab surfaces 6
   advisories **plus** 30 lifecycle milestones (36 signals total). The 6 stays
   consistent as the advisory subset the Source overview / Verra insight refer
   to; lifecycle milestones are additive and not part of that count.

3. **Generated hostnames vs. the 8-row inventory sample.** The 405 links span
   123 distinct hostnames. Eight of them are the real assets from
   `assets` (e.g. `CORE-SW-NYC-01`, `CORE-CHI-01`) so the "View asset" /
   "Investigate" cross-links resolve to a populated Asset inventory row; the
   remaining ~115 are generated screenshot-style hostnames
   (`nyc-dc2-9500-pri018`, …). Following "View asset" for a generated host lands
   on the inventory tab filtered to that host, which shows the inventory empty
   state because those hosts are not in the 8-row demo inventory. This mirrors
   the existing demo convention (KPIs say "474 governed" while the inventory
   table ships 8 sample rows).

4. **"Affected assets" filter chip.** The Verra "Review affected assets ›" deep
   link applies an `affected=1` filter, rendered as the removable **"Affected
   assets"** chip. Since every row on this tab is already a match against a
   deployed asset, the chip narrows to the materially-exposed rows
   (Critical/High severity) so its effect is observable rather than a no-op.
