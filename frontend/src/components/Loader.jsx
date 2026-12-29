export default function Loader({ label = "Loading...", fullScreen = false }) {
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 text-gray-600 ${
        fullScreen ? "min-h-screen" : "py-10"
      }`}
    >
      <span className="h-10 w-10 animate-spin rounded-full border-4 border-agri-100 border-t-agri-700" />
      {label && <p>{label}</p>}
    </div>
  );
}