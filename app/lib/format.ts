const MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

/** "20260622" -> "22 Jun 2026" */
export function fmtDay(yyyymmdd: string): string {
  const y = yyyymmdd.slice(0, 4);
  const m = parseInt(yyyymmdd.slice(4, 6), 10);
  const d = parseInt(yyyymmdd.slice(6, 8), 10);
  return `${d} ${MONTHS[m - 1] ?? "?"} ${y}`;
}

/** "1200" -> "12:00" */
export function fmtUTC(slot: string): string {
  return `${slot.slice(0, 2)}:${slot.slice(2, 4)}`;
}

/** PKT = UTC + 5. "1200" -> "17:00" */
export function fmtPKT(slot: string): string {
  const h = (parseInt(slot.slice(0, 2), 10) + 5) % 24;
  return `${String(h).padStart(2, "0")}:${slot.slice(2, 4)}`;
}

/** "1200" -> "12:00 UTC (17:00 PKT)" */
export function slotLabel(slot: string): string {
  return `${fmtUTC(slot)} UTC (${fmtPKT(slot)} PKT)`;
}

/** Human display order for the product groups; unknown groups sort last. */
export const GROUP_ORDER = [
  "Infrared/Visible channel",
  "Infrared channel",
  "Water vapour channel",
  "Visible channel",
  "RGB composite",
];

export function groupRank(group: string): number {
  const i = GROUP_ORDER.indexOf(group);
  return i === -1 ? 99 : i;
}

/** Is this group a single channel (vs. an RGB composite)? */
export function isChannelGroup(group: string): boolean {
  return /channel/i.test(group);
}
