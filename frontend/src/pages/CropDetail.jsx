import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getErrorMessage } from "../api/axiosClient";
import { getCrop, getDiseases } from "../api/cropsApi";
import EmptyState from "../components/EmptyState";
import Loader from "../components/Loader";

function InfoBlock({ title, text }) {
  if (!text) return null;
  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-gray-500">{title}</h3>
      <p className="mt-1 whitespace-pre-line text-gray-800">{text}</p>
    </div>
  );
}

function DiseaseCard({ disease }) {
  const [open, setOpen] = useState(false);
  const panelId = `disease-${disease.id}`;

  return (
    <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl px-5 py-4 text-left focus:outline-none focus:ring-2 focus:ring-agri-600"
      >
        <span className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{disease.name}</span>
          {disease.is_healthy && (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-sm font-medium text-green-800">
              Healthy
            </span>
          )}
        </span>
        <span className="text-sm font-medium text-agri-700">{open ? "Hide" : "Show"}</span>
      </button>

      {open && (
        <div id={panelId} className="space-y-4 border-t border-gray-200 px-5 py-4">
          <InfoBlock title="Symptoms" text={disease.symptoms} />
          <InfoBlock title="Prevention" text={disease.prevention} />
          <InfoBlock title="Care guidance" text={disease.care_guidance} />
        </div>
      )}
    </div>
  );
}

export default function CropDetail() {
  const { id } = useParams();
  const [crop, setCrop] = useState(null);
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.all([getCrop(id), getDiseases(id)])
      .then(([cropData, diseaseData]) => {
        if (!active) return;
        setCrop(cropData);
        setDiseases(diseaseData);
      })
      .catch((err) => {
        if (!active) return;
        if (err.response?.data?.error?.code === "not_found") {
          setNotFound(true);
        } else {
          setError(getErrorMessage(err));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, attempt]);

  function retry() {
    setError("");
    setLoading(true);
    setAttempt((value) => value + 1);
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link
        to="/crops"
        className="inline-flex min-h-11 items-center font-medium text-agri-700 hover:underline"
      >
        Back to crops
      </Link>

      {loading && <Loader label="Loading crop..." />}

      {!loading && notFound && (
        <div className="mt-4">
          <EmptyState
            title="Crop not found"
            message="We could not find that crop. It may have been removed."
            actionLabel="Back to crops"
            actionTo="/crops"
          />
        </div>
      )}

      {!loading && !notFound && error && (
        <div
          role="alert"
          className="mt-4 flex flex-col items-start gap-3 rounded-lg border border-red-300 bg-red-50 px-4 py-4 text-red-800"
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

      {!loading && !notFound && !error && crop && (
        <>
          <h1 className="mt-2 text-2xl font-bold text-agri-700">{crop.name}</h1>
          {crop.description && <p className="mt-1 text-gray-600">{crop.description}</p>}

          <h2 className="mt-8 text-xl font-semibold">Conditions</h2>
          <div className="mt-3 space-y-3">
            {diseases.length === 0 ? (
              <EmptyState
                title="No conditions listed"
                message="No diseases have been added for this crop yet."
              />
            ) : (
              diseases.map((disease) => <DiseaseCard key={disease.id} disease={disease} />)
            )}
          </div>
        </>
      )}
    </main>
  );
}