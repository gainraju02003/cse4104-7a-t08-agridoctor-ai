import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/axiosClient";
import { getPredictions } from "../api/predictionsApi";
import ConfidenceBadge from "../components/ConfidenceBadge";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";
import PredictionCard from "../components/PredictionCard";
import { useAuth } from "../context/AuthContext";

const ACTION_CLASSES =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-agri-600 px-4 py-2.5 font-medium text-agri-700 hover:bg-agri-50 focus:outline-none focus:ring-2 focus:ring-agri-600";

export default function Dashboard() {
  const { user } = useAuth();
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    getPredictions()
      .then((data) => {
        if (active) setPredictions(data);
      })
      .catch((err) => {
        if (active) setError(getErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  function retry() {
    setError("");
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  const total = predictions.length;
  const lowCount = predictions.filter((item) => item.confidence_level === "low").length;
  const latest = predictions[0];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-agri-700">
        Welcome, {user?.full_name || user?.username}
      </h1>

      {loading && <Loader label="Loading your dashboard..." />}

      {!loading && error && (
        <div
          role="alert"
          className="mt-6 flex flex-col items-start gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-4 text-red-800"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={retry}
            className="min-h-11 rounded-lg bg-red-600 px-4 font-medium text-white hover:bg-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-600">Total analyses</p>
              <p className="mt-2 text-3xl font-bold">{total}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-gray-600">Low-confidence results</p>
              <p className="mt-2 text-3xl font-bold">{lowCount}</p>
            </div>
            <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
              <p className="text-sm text-gray-600">Latest result</p>
              {latest ? (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{latest.predicted_condition}</p>
                  <ConfidenceBadge
                    level={latest.confidence_level}
                    score={latest.confidence_score}
                  />
                </div>
              ) : (
                <p className="mt-2 text-gray-500">None yet</p>
              )}
            </div>
          </section>

          <section className="mt-8">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-xl font-semibold">Recent analyses</h2>
              {total > 0 && (
                <Link
                  to="/history"
                  className="flex min-h-11 items-center font-medium text-agri-700 hover:underline"
                >
                  View all
                </Link>
              )}
            </div>
            <div className="mt-3">
              {total === 0 ? (
                <EmptyState
                  title="No analyses yet"
                  message="Upload a leaf photo to get your first screening result."
                  actionLabel="Analyze a leaf"
                  actionTo="/analyze"
                />
              ) : (
                <div className="space-y-3">
                  {predictions.slice(0, 5).map((item) => (
                    <PredictionCard key={item.id} prediction={item} />
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="mt-8">
            <h2 className="text-xl font-semibold">Quick actions</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Link to="/analyze" className={ACTION_CLASSES}>
                Analyze a leaf
              </Link>
              <Link to="/history" className={ACTION_CLASSES}>
                View history
              </Link>
              <Link to="/crops" className={ACTION_CLASSES}>
                Browse crops
              </Link>
            </div>
          </section>
        </>
      )}
    </main>
  );
}