import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { getErrorMessage, getFieldErrors } from "../api/axiosClient";
import FormField from "../components/FormField";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import {
  validateConfirmPassword,
  validateEmail,
  validatePassword,
  validateRequired,
  validateUsername,
} from "../utils/validators";

const ROLES = ["farmer", "student"];

function validate(form) {
  const errors = {
    username: validateUsername(form.username),
    full_name: validateRequired(form.full_name, "Full name"),
    email: validateEmail(form.email),
    role: ROLES.includes(form.role) ? "" : "Please choose a role",
    password: validatePassword(form.password),
    confirm_password: validateConfirmPassword(form.password, form.confirm_password),
  };
  return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    full_name: "",
    email: "",
    role: "farmer",
    password: "",
    confirm_password: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: "" }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    const clientErrors = validate(form);
    setErrors(clientErrors);
    if (Object.keys(clientErrors).length > 0) return;

    setSubmitting(true);
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        full_name: form.full_name.trim(),
        role: form.role,
        password: form.password,
      });
      toast.success("Account created. Please log in.");
      navigate("/login");
    } catch (err) {
      const serverErrors = getFieldErrors(err);
      const { _form: generalError, ...fieldErrors } = serverErrors;
      setErrors(fieldErrors);
      setFormError(
        generalError ||
          (Object.keys(fieldErrors).length > 0
            ? ""
            : getErrorMessage(err, "Registration failed. Please try again."))
      );
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex max-w-6xl justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-agri-700">Create your account</h1>
        <p className="mt-1 text-gray-600">Start screening crop leaves in minutes.</p>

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
            label="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
            error={errors.username}
            autoComplete="username"
          />
          <FormField
            label="Full name"
            name="full_name"
            value={form.full_name}
            onChange={handleChange}
            error={errors.full_name}
            autoComplete="name"
          />
          <FormField
            label="Email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            error={errors.email}
            autoComplete="email"
          />
          <FormField
            label="I am a"
            name="role"
            as="select"
            value={form.role}
            onChange={handleChange}
            error={errors.role}
          >
            <option value="farmer">Farmer</option>
            <option value="student">Student</option>
          </FormField>
          <FormField
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
          />
          <FormField
            label="Confirm password"
            name="confirm_password"
            type="password"
            value={form.confirm_password}
            onChange={handleChange}
            error={errors.confirm_password}
            autoComplete="new-password"
          />

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-agri-700 px-4 py-2.5 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600 focus:ring-offset-2 disabled:opacity-60"
          >
            {submitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
            )}
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-gray-600">
          Already have an account?{" "}
          <Link to="/login" className="font-medium text-agri-700 hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}