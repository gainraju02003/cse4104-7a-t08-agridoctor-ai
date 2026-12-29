
import { levelLabel, formatScore } from "../utils/format";

const STYLES = {
  high: "bg-green-100 text-green-800 border-green-200",
  medium: "bg-amber-100 text-amber-800 border-amber-200",
  low: "bg-red-100 text-red-800 border-red-200",
};

const DOTS = {
  high: "bg-green-600",
  medium: "bg-amber-500",
  low: "bg-red-600",
};

export default function ConfidenceBadge({ level, score }) {
  const style =
    STYLES[level] || "bg-gray-100 text-gray-700 border-gray-200";

  const dot = DOTS[level] || "bg-gray-400";

  const hasScore = score !== null && score !== undefined;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium ${style}`}
    >
      <span
        className={`h-2 w-2 rounded-full ${dot}`}
        aria-hidden="true"
      />

      <span>{levelLabel(level) || "Unknown confidence"}</span>

      {hasScore && <span>{formatScore(score)}</span>}
    </span>
  );
}
