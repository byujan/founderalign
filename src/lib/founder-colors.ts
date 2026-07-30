/**
 * Founder identity colors, consistent between the dashboard roster and the
 * report. Founder A green, B red, third ochre, then repeat.
 */
export const FOUNDER_COLORS = ["#14713f", "#bf3428", "#8a6a12"] as const;

export function founderColor(index: number): string {
  return FOUNDER_COLORS[index % FOUNDER_COLORS.length];
}
