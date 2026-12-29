import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const PRIMARY =
  "inline-flex min-h-11 items-center justify-center rounded-lg bg-agri-700 px-5 py-2.5 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600 focus:ring-offset-2";
const SECONDARY =
  "inline-flex min-h-11 items-center justify-center rounded-lg border border-agri-600 bg-white px-5 py-2.5 font-medium text-agri-700 hover:bg-agri-50 focus:outline-none focus:ring-2 focus:ring-agri-600 focus:ring-offset-2";

const STEPS = [
  {
    title: "Upload a leaf photo",
    text: "Take a clear picture of a Tomato, Potato or Rice leaf and upload it.",
  },
  {
    title: "AI screens it",
    text: "Our AI checks the leaf and suggests the most likely condition.",
  },
  {
    title: "Get care guidance",
    text: "Read simple advice on symptoms, prevention and what to do next.",
  },
];

export default function Home() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <>
      <main className="mx-auto max-w-6xl px-4 py-10">
        <section className="rounded-2xl bg-agri-50 px-6 py-12 text-center sm:px-12">
          <h1 className="text-3xl font-bold text-agri-800 sm:text-4xl">
            Spot crop leaf problems early
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-700">
            Upload a photo of a leaf and get a quick AI screening with care guidance.
          </p>
          {!loading && (
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              {isAuthenticated ? (
                <>
                  <Link to="/analyze" className={PRIMARY}>
                    Analyze a leaf
                  </Link>
                  <Link to="/dashboard" className={SECONDARY}>
                    Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className={PRIMARY}>
                    Get started
                  </Link>
                  <Link to="/login" className={SECONDARY}>
                    Log in
                  </Link>
                </>
              )}
            </div>
          )}
        </section>

        <section className="mt-12">
          <h2 className="text-center text-2xl font-bold">How it works</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STEPS.map((step, index) => (
              <div
                key={step.title}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-agri-100 font-bold text-agri-800">
                  {index + 1}
                </span>
                <h3 className="mt-3 text-lg font-semibold">{step.title}</h3>
                <p className="mt-1 text-gray-600">{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section
          role="note"
          className="mt-12 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-900"
        >
          <h2 className="font-semibold">Please note</h2>
          <p className="mt-1">
            AgriDoctor AI is a screening tool only. It is not a replacement for an
            agricultural expert. For serious crop problems, please consult one.
          </p>
        </section>
      </main>

      <footer className="border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-600">
        AgriDoctor AI - CSE4104-7A-T08
      </footer>
    </>
  );
}