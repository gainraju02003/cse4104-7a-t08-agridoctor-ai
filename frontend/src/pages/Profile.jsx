import { useState } from "react";
import { getErrorMessage, getFieldErrors } from "../api/axiosClient";
import { updateProfile } from "../api/authApi";
import FormField from "../components/FormField";
import { useToast } from "../components/Toast";
import { useAuth } from "../context/AuthContext";
import { formatDate } from "../utils/format";
import { validateEmail, validateRequired } from "../utils/validators";

export default function Profile() {
  const { user, updateUser } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    full_name: user?.full_name ?? "",
    email: user?.email ?? "",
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
    const nextErrors = {
      full_name: validateRequired(form.full_name, "Full name"),
      email: validateEmail(form.email),
    };
    setErrors(nextErrors);
    if (nextErrors.full_name || nextErrors.email) return;

    setSubmitting(true);
    try {
      const updated = await updateProfile({
        full_name: form.full_name.trim(),
        email: form.email.trim(),
      });
      updateUser(updated);
      toast.success("Profile updated.");
    } catch (err) {
      const { _form: generalError, ...fieldErrors } = getFieldErrors(err);
      setErrors(fieldErrors);
      setFormError(
        generalError ||
          (Object.keys(fieldErrors).length > 0
            ? ""
            : getErrorMessage(err, "Could not update your profile."))
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-bold text-agri-700">Your profile</h1>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Account</h2>
          <dl className="mt-4 space-y-3">
            <div>
              <dt className="text-sm text-gray-600">Username</dt>
              <dd className="font-medium">{user?.username}</dd>
            </div>
            <div>
              <dt className="text-sm text-gray-600">Role</dt>
              <dd className="mt-1">
                <span className="rounded-full bg-agri-100 px-3 py-1 text-sm font-medium capitalize text-agri-800">
                  {user?.role}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm text-gray-600">Member since</dt>
              <dd className="font-medium">{formatDate(user?.date_joined)}</dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold">Edit details</h2>
          <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-red-800"
              >
                {formError}
              </div>
            )}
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
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-agri-700 px-4 py-2.5 font-medium text-white hover:bg-agri-800 focus:outline-none focus:ring-2 focus:ring-agri-600 focus:ring-offset-2 disabled:opacity-60"
            >
              {submitting && (
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              )}
              {submitting ? "Saving..." : "Save changes"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}