const LEVEL_LABELS = {
  high: "High confidence",
  medium: "Medium confidence",
  low: "Low confidence",
};

export function formatDate(iso) {
  const date = new Date(iso);
  if (!iso || Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatScore(n) {
  if (n === null || n === undefined) return "";
  return `${Number(n).toFixed(1)}%`;
}

export function levelLabel(level) {
  return LEVEL_LABELS[level] ?? "";
}