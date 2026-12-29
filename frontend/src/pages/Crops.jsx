import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../api/axiosClient";
import { getCrops } from "../api/cropsApi";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

export default function Crops() {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    getCrops()
      .then((data) => {
        if (active) setCrops(data);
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

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-agri-700">Crops</h1>
      <p className="mt-1 text-gray-600">Browse the crops we support and their common leaf conditions.</p>

      <div className="mt-6">
        {loading && <Loader label="Loading crops..." />}

        {!loading && error && (
          <div
            role="alert"
            className="flex flex-col items-start gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-4 text-red-800"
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

        {!loading && !error && crops.length === 0 && (
          <EmptyState title="No crops yet" message="Crops will appear here once they are added." />
        )}

        {!loading && !error && crops.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {crops.map((crop) => (
              <Link
                key={crop.id}
                to={`/crops/${crop.id}`}
                className="block rounded-xl border border-gray-200 bg-white p-5 shadow-sm hover:border-agri-600 hover:shadow focus:outline-none focus:ring-2 focus:ring-agri-600"
              >
                <h2 className="text-lg font-semibold text-agri-700">{crop.name}</h2>
                {crop.description && <p className="mt-1 text-gray-600">{crop.description}</p>}
                <p className="mt-3 font-medium text-agri-700">View diseases</p>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}