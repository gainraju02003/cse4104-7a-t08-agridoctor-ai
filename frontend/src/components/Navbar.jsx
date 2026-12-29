import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import { useToast } from "./Toast";

const USER_LINKS = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/analyze", label: "Analyze" },
  { to: "/history", label: "History" },
  { to: "/crops", label: "Crops" },
  { to: "/profile", label: "Profile" },
];

const GUEST_LINKS = [
  { to: "/login", label: "Login" },
  { to: "/register", label: "Register" },
];

const activeStyle = (isActive) =>
  isActive ? "bg-agri-50 text-agri-800" : "text-gray-700 hover:bg-gray-100";

const desktopLink = ({ isActive }) =>
  `rounded-lg px-3 py-2 font-medium ${activeStyle(isActive)}`;

const mobileLink = ({ isActive }) =>
  `flex min-h-11 items-center rounded-lg px-3 font-medium ${activeStyle(isActive)}`;

export default function Navbar() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  const links = isAuthenticated ? USER_LINKS : GUEST_LINKS;
  const isAdmin = isAuthenticated && user.role === "admin";
  const firstName = user?.full_name?.split(" ")[0] || user?.username;
  const adminUrl = `${API_BASE_URL}/admin/`;

  async function handleLogout() {
    await logout();
    setOpen(false);
    toast.info("You have been logged out.");
    navigate("/", { replace: true });
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2"
        aria-label="Main"
      >
        <Link to="/" className="flex min-h-11 items-center text-xl font-bold text-agri-700">
          AgriDoctor AI
        </Link>

        {!loading && (
          <>
            <div className="hidden items-center gap-1 md:flex">
              {links.map((link) => (
                <NavLink key={link.to} to={link.to} className={desktopLink}>
                  {link.label}
                </NavLink>
              ))}
              {isAdmin && (
                <a
                  href={adminUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-lg px-3 py-2 font-medium text-gray-700 hover:bg-gray-100"
                >
                  Admin Panel
                </a>
              )}
              {isAuthenticated && (
                <>
                  <span className="px-2 text-gray-600">{firstName}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="min-h-11 rounded-lg border border-gray-300 px-3 font-medium text-gray-700 hover:bg-gray-100"
                  >
                    Logout
                  </button>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100 md:hidden"
            >
              <svg
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6L6 18" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </>
        )}
      </nav>

      {open && !loading && (
        <div className="flex flex-col gap-1 border-t border-gray-200 px-4 py-3 md:hidden">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={mobileLink}>
              {link.label}
            </NavLink>
          ))}
          {isAdmin && (
            <a
              href={adminUrl}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-11 items-center rounded-lg px-3 font-medium text-gray-700 hover:bg-gray-100"
            >
              Admin Panel
            </a>
          )}
          {isAuthenticated && (
            <div className="mt-2 flex items-center justify-between border-t border-gray-200 pt-3">
              <span className="px-3 text-gray-600">{firstName}</span>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-11 rounded-lg border border-gray-300 px-4 font-medium text-gray-700 hover:bg-gray-100"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}