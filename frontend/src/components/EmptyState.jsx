import { Link } from "react-router-dom";

export default function EmptyState({ title, message, actionLabel, actionTo }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-300 bg-white px-6 py-12 text-center">
      <svg
        className="h-12 w-12 text-agri-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.5"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20 13V7a2 2 0 00-2-2H6a2 2 0 00-2 2v6m16 0v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4m16 0h-5l-1 2h-4l-1-2H4"
        />
      </svg>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      {message && <p className="mt-1 max-w-md text-gray-600">{message}</p>}
      {actionLabel && actionTo && (
        <Link
          to={actionTo}
          className="mt-5 inline-flex min-h-11 items-center rounded-lg bg-agri-700 px-4 py-2.5 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600"
        >
          {actionLabel}
        </Link>
      )}
    </div>
  );
}