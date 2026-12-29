import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getErrorMessage } from "../api/axiosClient";
import FormField from "../components/FormField";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import { validateRequired } from "../utils/validators";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ identifier: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {
      identifier: validateRequired(form.identifier, "Email or username"),
      password: validateRequired(form.password, "Password"),
    };
    setErrors(nextErrors);
    setFormError("");
    if (nextErrors.identifier || nextErrors.password) return;

    setSubmitting(true);
    try {
      await login(form.identifier.trim(), form.password);
      toast.success("Welcome back!");
      navigate(location.state?.from?.pathname || "/dashboard", { replace: true });
    } catch (err) {
      setFormError(getErrorMessage(err, "Login failed. Please try again."));
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-agri-700">Log in</h1>
        <p className="mt-1 text-gray-600">Welcome back to AgriDoctor AI.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {formError && (
            <div
              role="alert"
              className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800"
            >
              {formError}
            </div>
          )}

          <FormField
            label="Email or username"
            name="identifier"
            value={form.identifier}
            onChange={handleChange}
            error={errors.identifier}
            autoComplete="username"
          />

          <div>
            <FormField
              label="Password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              error={errors.password}
              autoComplete="current-password"
            />
            <label className="mt-1 flex min-h-11 items-center gap-2 text-sm text-gray-700">
              <input
                type="checkbox"
                checked={showPassword}
                onChange={(event) => setShowPassword(event.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-agri-700 focus:ring-agri-600"
              />
              Show password
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-agri-700 px-4 py-2.5 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600 focus:ring-offset-2 disabled:opacity-60"
          >
            {submitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {submitting ? "Logging in..." : "Log in"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          New here?{" "}
          <Link to="/register" className="font-medium text-agri-700 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}