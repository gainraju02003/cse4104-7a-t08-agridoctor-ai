
import ConfidenceBadge from "./ConfidenceBadge";
import { formatDate } from "../utils/format";

export default function PredictionDetailModal({
  prediction,
  open,
  onClose,
}) {
  if (!open || !prediction) return null;

  const cropName = prediction.crop?.name || "Unknown crop";
  const diseaseName = prediction.disease?.name || "Unknown disease";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="prediction-modal-title"
        className="my-8 max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 p-5">
          <h2
            id="prediction-modal-title"
            className="text-xl font-bold text-gray-900"
          >
            Prediction Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex h-11 w-11 items-center justify-center rounded-lg text-2xl text-gray-500 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        <div className="space-y-5 p-5">
          {prediction.image && (
            <img
              src={prediction.image}
              alt="Analyzed leaf"
              className="max-h-80 w-full rounded-xl border border-gray-200 object-contain"
            />
          )}

          <div>
            <p className="text-sm text-gray-500">
              Predicted condition
            </p>
            <h3 className="mt-1 text-2xl font-bold text-gray-900">
              {prediction.predicted_condition || "Not available"}
            </h3>
          </div>

          <div>
            <p className="text-sm text-gray-500">Confidence</p>
            <div className="mt-2">
              <ConfidenceBadge
                level={prediction.confidence_level}
                score={prediction.confidence_score}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Crop</p>
              <p className="mt-1 font-semibold text-gray-900">
                {cropName}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-sm text-gray-500">Disease</p>
              <p className="mt-1 font-semibold text-gray-900">
                {diseaseName}
              </p>
            </div>
          </div>

          <div>
            <p className="text-sm text-gray-500">Analyzed on</p>
            <p className="mt-1 font-medium text-gray-800">
              {formatDate(prediction.created_at) || "Date unavailable"}
            </p>
          </div>

          {prediction.low_confidence_warning && (
            <div
              role="alert"
              className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
            >
              <p className="font-semibold">Low confidence warning</p>
              <p className="mt-1">
                {prediction.warning_message ||
                  "Please verify this result with an agricultural expert."}
              </p>
            </div>
          )}

          {prediction.care_guidance && (
            <div>
              <h3 className="font-semibold text-gray-900">
                Care Guidance
              </h3>
              <p className="mt-2 whitespace-pre-line text-gray-700">
                {prediction.care_guidance}
              </p>
            </div>
          )}

          {prediction.disclaimer && (
            <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
              {prediction.disclaimer}
            </p>
          )}
        </div>

        <div className="border-t border-gray-200 p-5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-11 w-full rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
