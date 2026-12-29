
import ConfidenceBadge from "./ConfidenceBadge";
import { formatDate } from "../utils/format";

export default function PredictionCard({
  prediction,
  onView,
  onDelete,
}) {
  if (!prediction) return null;

  const cropName = prediction.crop?.name || "Unknown crop";
  const diseaseName = prediction.disease?.name || "Unknown disease";

  return (
    <article className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md">
      {prediction.image && (
        <img
          src={prediction.image}
          alt="Analyzed leaf"
          className="h-48 w-full object-cover"
          loading="lazy"
        />
      )}

      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              {prediction.predicted_condition || "Unknown condition"}
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {formatDate(prediction.created_at) || "Date unavailable"}
            </p>
          </div>

          <ConfidenceBadge
            level={prediction.confidence_level}
            score={prediction.confidence_score}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Crop
            </p>
            <p className="mt-1 font-medium text-gray-800">
              {cropName}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Disease
            </p>
            <p className="mt-1 font-medium text-gray-800">
              {diseaseName}
            </p>
          </div>
        </div>

        {prediction.ai_source === "mock" && (
          <p className="mt-3 text-xs text-gray-500">
            Demo result
          </p>
        )}

        {(onView || onDelete) && (
          <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
            {onView && (
              <button
                type="button"
                onClick={() => onView(prediction)}
                className="min-h-11 flex-1 rounded-lg bg-agri-700 px-4 py-2 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600"
              >
                View Details
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(prediction)}
                className="min-h-11 rounded-lg border border-red-300 px-4 py-2 font-medium text-red-700 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Delete
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
