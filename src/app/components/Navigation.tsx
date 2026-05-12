import { Link, useLocation } from "react-router";
import { Menu, X, Cpu, Briefcase, LogIn, User, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../contexts/AuthContext";

export function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  const links = [
    { path: "/", label: "Home" },
    { path: "/services", label: "Services" },
    { path: "/about", label: "About" },
    { path: "/contact", label: "Contact" },
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === path;
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Cpu className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">QuickFix IT</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-6">
            {links.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`transition-colors ${
                  isActive(link.path)
                    ? "text-indigo-600 font-semibold"
                    : "text-gray-600 hover:text-indigo-600"
                }`}
              >
                {link.label}
              </Link>
            ))}
            {isAuthenticated && user?.type === "client" ? (
              <>
                <Link
                  to="/client-dashboard"
                  className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  <Briefcase className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link
                  to="/client-profile"
                  className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  <User className="w-4 h-4" />
                  My Profile
                </Link>
              </>
            ) : isAuthenticated && user?.type === "freelancer" ? (
              <Link
                to="/freelancer-dashboard"
                className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
              >
                <User className="w-4 h-4" />
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/freelancer-login"
                  className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  <Briefcase className="w-4 h-4" />
                  Freelancer Login
                </Link>
                <Link
                  to="/client-login"
                  className="flex items-center gap-2 text-gray-600 hover:text-indigo-600 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  Client Login
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMenuOpen ? (
              <X className="w-6 h-6 text-gray-700" />
            ) : (
              <Menu className="w-6 h-6 text-gray-700" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t">
            <div className="flex flex-col gap-4">
              {links.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={`px-2 py-2 rounded transition-colors ${
                    isActive(link.path)
                      ? "text-indigo-600 font-semibold bg-indigo-50"
                      : "text-gray-600 hover:text-indigo-600"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              {isAuthenticated && user?.type === "client" ? (
                <>
                  <Link
                    to="/client-dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 text-indigo-600 font-semibold px-6 py-3 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    <Briefcase className="w-4 h-4" />
                    Dashboard
                  </Link>
                  <Link
                    to="/client-profile"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 text-indigo-600 font-semibold px-6 py-3 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    <User className="w-4 h-4" />
                    My Profile
                  </Link>
                </>
              ) : isAuthenticated && user?.type === "freelancer" ? (
                <Link
                  to="/freelancer-dashboard"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center justify-center gap-2 text-indigo-600 font-semibold px-6 py-3 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                >
                  <User className="w-4 h-4" />
                  Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/freelancer-login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 text-indigo-600 font-semibold px-6 py-3 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    <Briefcase className="w-4 h-4" />
                    Freelancer Login
                  </Link>
                  <Link
                    to="/client-login"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center justify-center gap-2 text-indigo-600 font-semibold px-6 py-3 border border-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    Client Login
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}