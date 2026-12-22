/** "Saved just now", "Saved 5 min ago", "Saved 3 Dec" for brief timestamps. */
export function formatUpdated(timestamp: number, now = Date.now()): string {
  const minutes = Math.round((now - timestamp) / 60_000);
  if (minutes < 1) return "Saved just now";
  if (minutes < 60) return `Saved ${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `Saved ${hours} h ago`;
  return `Saved ${new Date(timestamp).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`;
}
