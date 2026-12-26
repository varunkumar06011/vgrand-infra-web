/** "₹76 Lakhs (All Inclusive — Registration & End-to-End)" → the figure, and the small print after it */
export function splitPrice(price: unknown): { main: string; note?: string } {
  const [main, ...rest] = String(price ?? '').split(' (');
  const note = rest.join(' (').replace(/\)$/, '').replace(/\s+—\s+/g, ', ');
  return { main: main.trim(), note: note || undefined };
}
