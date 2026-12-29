
import { useCallback, useEffect, useState } from "react";
import { getPredictions, deletePrediction } from "../api/predictionsApi";
import { getErrorMessage } from "../api/axiosClient";
import { useToast } from "../components/Toast";
import Loader from "../components/Loader";
import EmptyState from "../components/EmptyState";
import ConfirmDialog from "../components/ConfirmDialog";
import PredictionCard from "../components/PredictionCard";
import PredictionDetailModal from "../components/PredictionDetailModal";

export default function History() {
  const toast = useToast();

  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedPrediction, setSelectedPrediction] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getPredictions();
      setPredictions(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err, "Could not load prediction history."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleDelete() {
    if (!deleteTarget || deleting) return;

    setDeleting(true);

    try {
      await deletePrediction(deleteTarget.id);

      setPredictions((current) =>
        current.filter((item) => item.id !== deleteTarget.id)
      );

      if (selectedPrediction?.id === deleteTarget.id) {
        setSelectedPrediction(null);
      }

      setDeleteTarget(null);
      toast?.success("Prediction deleted successfully.");
    } catch (err) {
      toast?.error(getErrorMessage(err, "Could not delete prediction."));
    } finally {
      setDeleting(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Prediction History
          </h1>
          <p className="mt-2 text-gray-600">
            View and manage your previous leaf analysis results.
          </p>
        </div>

        <button
          type="button"
          onClick={loadHistory}
          disabled={loading}
          className="min-h-11 rounded-lg border border-gray-300 px-4 py-2 font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Refresh History
        </button>
      </div>

      {loading ? (
        <Loader label="Loading prediction history..." />
      ) : error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-5">
          <p role="alert" className="text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={loadHistory}
            className="mt-4 min-h-11 rounded-lg bg-red-600 px-4 py-2 font-medium text-white hover:bg-red-700"
          >
            Try Again
          </button>
        </div>
      ) : predictions.length === 0 ? (
        <EmptyState
          title="No prediction history yet"
          message="Your previous leaf analysis results will appear here."
          actionLabel="Analyze a Leaf"
          actionTo="/analyze"
        />
      ) : (
        <>
          <div className="mb-5">
            <p className="text-sm text-gray-600">
              Total predictions:{" "}
              <span className="font-semibold text-gray-900">
                {predictions.length}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {predictions.map((prediction) => (
              <PredictionCard
                key={prediction.id}
                prediction={prediction}
                onView={setSelectedPrediction}
                onDelete={setDeleteTarget}
              />
            ))}
          </div>
        </>
      )}

      <PredictionDetailModal
        prediction={selectedPrediction}
        open={Boolean(selectedPrediction)}
        onClose={() => setSelectedPrediction(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Prediction?"
        message="Are you sure you want to delete this prediction? This action cannot be undone."
        confirmText="Delete"
        danger
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </main>
  );
}
