
import { Link } from "react-router-dom";
import ConfidenceBadge from "./ConfidenceBadge";
import { formatScore } from "../utils/format";

export default function ResultCard({
  prediction,
  onAnalyzeAnother,
  showActions = true,
}) {
  if (!prediction) return null;

  const score = Number(prediction.confidence_score ?? 0);
  const safeScore = Math.min(100, Math.max(0, score));

  const barColor = {
    high: "bg-green-600",
    medium: "bg-amber-500",
    low: "bg-red-600",
  };

  const cropName = prediction.crop?.name || "Unknown crop";
  const diseaseName = prediction.disease?.name || "Unknown disease";

  return (
    <section className="mt-8 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 bg-agri-50 px-5 py-4 sm:px-6">
        <h2 className="text-xl font-bold text-gray-900">
          Analysis Result
        </h2>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <ConfidenceBadge
            level={prediction.confidence_level}
            score={prediction.confidence_score}
          />

          {prediction.ai_source === "mock" && (
            <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
              Demo result
            </span>
          )}
        </div>
      </div>

      <div className="grid gap-6 p-5 sm:p-6 md:grid-cols-2">
        {prediction.image && (
          <div>
            <img
              src={prediction.image}
              alt="Analyzed leaf"
              className="h-64 w-full rounded-xl border border-gray-200 object-cover"
            />
          </div>
        )}

        <div>
          <p className="text-sm font-medium text-gray-500">
            Predicted condition
          </p>

          <h3 className="mt-1 text-2xl font-bold text-gray-900">
            {prediction.predicted_condition || "Not available"}
          </h3>

          <div className="mt-5 space-y-4">
            <div>
              <p className="text-sm text-gray-500">Crop</p>
              <p className="font-semibold text-gray-800">{cropName}</p>
            </div>

            <div>
              <p className="text-sm text-gray-500">Disease</p>
              <p className="font-semibold text-gray-800">{diseaseName}</p>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex justify-between text-sm">
              <span className="font-medium text-gray-700">
                Confidence score
              </span>
              <span className="font-semibold text-gray-900">
                {formatScore(prediction.confidence_score)}
              </span>
            </div>

            <div
              className="mt-2 h-3 overflow-hidden rounded-full bg-gray-200"
              role="progressbar"
              aria-label="Confidence score"
              aria-valuenow={safeScore}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className={`h-full rounded-full transition-all ${
                  barColor[prediction.confidence_level] || "bg-gray-500"
                }`}
                style={{ width: `${safeScore}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {prediction.low_confidence_warning && (
        <div
          role="alert"
          className="mx-5 mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:mx-6"
        >
          <p className="font-semibold">Low confidence warning</p>
          <p className="mt-1">
            {prediction.warning_message ||
              "The AI is not fully confident about this result. Please verify it with an agricultural expert."}
          </p>
        </div>
      )}

      {prediction.care_guidance && (
        <div className="border-t border-gray-200 px-5 py-5 sm:px-6">
          <h3 className="font-semibold text-gray-900">
            Care Guidance
          </h3>
          <p className="mt-2 whitespace-pre-line text-gray-700">
            {prediction.care_guidance}
          </p>
        </div>
      )}

      {prediction.disclaimer && (
        <div className="border-t border-gray-200 bg-gray-50 px-5 py-4 sm:px-6">
          <p className="text-sm text-gray-600">
            {prediction.disclaimer}
          </p>
        </div>
      )}

      {showActions && (
        <div className="flex flex-col gap-3 border-t border-gray-200 p-5 sm:flex-row sm:justify-end sm:px-6">
          {onAnalyzeAnother && (
            <button
              type="button"
              onClick={onAnalyzeAnother}
              className="min-h-11 rounded-lg bg-agri-700 px-5 py-2.5 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600"
            >
              Analyze Another Leaf
            </button>
          )}

          <Link
            to="/history"
            className="inline-flex min-h-11 items-center justify-center rounded-lg border border-gray-300 px-5 py-2.5 font-medium text-gray-700 hover:bg-gray-50"
          >
            View History
          </Link>
        </div>
      )}
    </section>
  );
}
