import axios from "axios";
import { useState, useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, NavLink, useLocation } from "react-router-dom";
import { BASE_URL } from "../UTILS/constants";
import { removeUser } from "../UTILS/userSlice";
import { clearFeed } from "../UTILS/feedSlice";

const Navbar = () => {
  const user = useSelector((store) => store.user);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // NEW: Control profile dropdown visibility.
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const dropdownRef = useRef(null);
  const avatarRef = useRef(null);
  const location = useLocation();

  // NEW: Close dropdown.
  const closeDropdown = () => {
    setIsDropdownOpen(false);
  };

  // NEW: Close dropdown when navigation changes.
  useEffect(() => {
    setIsDropdownOpen(false);
  }, [location]);

  // NEW: Handle outside clicks and Escape key.
  useEffect(() => {
    if (!isDropdownOpen) return;

    const handleOutsideClick = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
        avatarRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isDropdownOpen]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      await axios.post(
        BASE_URL + "/logout",
        {},
        {
          withCredentials: true,
          timeout: 15000,
        },
      );

      // NEW: Close dropdown after successful logout.
      closeDropdown();

      dispatch(clearFeed());
      dispatch(removeUser());

      navigate("/login", { replace: true });
    } catch (err) {
      setLogoutError("Unable to log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  };

  const navClass = ({ isActive }) =>
    `btn btn-sm ${isActive ? "btn-primary" : "btn-ghost"}`;

  return (
    <header className="bg-base-300 shadow-sm border-b border-base-content/10">
      <div className="navbar max-w-7xl mx-auto px-2 sm:px-6 lg:px-8">
        {/* Application branding */}

        <div className="flex-1 min-w-0">
          <Link
            to="/"
            onClick={closeDropdown}
            className="btn btn-ghost px-2 sm:px-4 text-base sm:text-xl font-bold tracking-tight whitespace-nowrap"
          >
            <img
              src="/favicon.svg"
              alt=""
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg"
            />

            <span>
              DevConnect <span className="text-primary">AI</span>
            </span>
          </Link>
        </div>

        {/* Authenticated navigation */}

        {user && (
          <div className="flex items-center gap-2 sm:gap-4">
            {/* Desktop navigation */}

            <nav
              aria-label="Main navigation"
              className="hidden lg:flex items-center gap-2"
            >
              <NavLink to="/" end className={navClass} onClick={closeDropdown}>
                Discover
              </NavLink>

              <NavLink
                to="/connections"
                className={navClass}
                onClick={closeDropdown}
              >
                Connections
              </NavLink>

              <NavLink
                to="/requests"
                className={navClass}
                onClick={closeDropdown}
              >
                Requests
              </NavLink>
            </nav>

            {/* Welcome message */}

            <div className="hidden sm:block text-sm max-w-36 truncate">
              Welcome, <span className="font-semibold">{user.firstName}</span>
            </div>

            {/* Profile dropdown */}

            {/* UPDATED: Replace focus-based dropdown with React state. */}
            <div ref={dropdownRef} className="relative">
              <button
                ref={avatarRef}
                type="button"
                aria-label="Toggle profile menu"
                aria-expanded={isDropdownOpen}
                aria-controls="profile-dropdown"
                className="btn btn-ghost btn-circle avatar"
                onClick={() => setIsDropdownOpen((previous) => !previous)}
              >
                <div className="w-9 sm:w-10 rounded-full ring-2 ring-primary/30">
                  <img alt="Your profile" src={user.photoUrl} />
                </div>
              </button>

              {/* NEW: Render dropdown only when open. */}

              {isDropdownOpen && (
                <ul
                  id="profile-dropdown"
                  className="menu menu-sm absolute right-0 top-full bg-base-100 rounded-xl z-50 mt-3 w-52 max-w-[calc(100vw-2rem)] p-2 shadow-xl border border-base-content/10"
                >
                  <li className="menu-title">
                    {user.firstName} {user.lastName}
                  </li>

                  <li>
                    <Link to="/" onClick={closeDropdown}>
                      Discover Developers
                    </Link>
                  </li>

                  <li>
                    <Link to="/profile" onClick={closeDropdown}>
                      My Profile
                    </Link>
                  </li>

                  <li>
                    <Link to="/connections" onClick={closeDropdown}>
                      Connections
                    </Link>
                  </li>

                  <li>
                    <Link to="/requests" onClick={closeDropdown}>
                      Requests
                    </Link>
                  </li>

                  <li>
                    <button
                      type="button"
                      className="text-error"
                      onClick={handleLogout}
                      disabled={loggingOut}
                    >
                      {loggingOut && (
                        <span className="loading loading-spinner loading-xs" />
                      )}

                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </li>
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Logout failure */}

      {logoutError && (
        <div className="max-w-7xl mx-auto px-4 pb-3">
          <p role="alert" className="alert alert-error text-sm">
            {logoutError}
          </p>
        </div>
      )}
    </header>
  );
};

export default Navbar;
