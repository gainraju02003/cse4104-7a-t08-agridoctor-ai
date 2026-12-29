export default function FormField({
  label,
  name,
  type = "text",
  value,
  onChange,
  error,
  placeholder,
  autoComplete,
  as,
  children,
  ...rest
}) {
  const errorId = `${name}-error`;
  const stateClasses = error
    ? "border-red-500 focus:border-red-500 focus:ring-red-500"
    : "border-gray-300 focus:border-agri-600 focus:ring-agri-600";

  const shared = {
    id: name,
    name,
    value,
    onChange,
    className: `block min-h-11 w-full rounded-lg border px-3 py-2 focus:outline-none focus:ring-1 ${stateClasses}`,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? errorId : undefined,
    ...rest,
  };

  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-sm font-medium text-gray-700">
        {label}
      </label>
      {as === "select" ? (
        <select {...shared}>{children}</select>
      ) : (
        <input
          type={type}
          placeholder={placeholder}
          autoComplete={autoComplete}
          {...shared}
        />
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1 text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}