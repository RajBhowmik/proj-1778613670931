import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../App.jsx";
import { Menu, X, ShoppingBag } from "lucide-react";

export default function Navbar() {
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  function onLogout() {
    handleLogout();
    navigate("/");
  }

  return (
    <nav className="glass-nav sticky top-0 z-50 px-6 py-4">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-bold tracking-tight" style={{ color: "var(--brand)" }}>
          <ShoppingBag className="w-6 h-6" />
          Pickcraft
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-8">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Dashboard
              </Link>
              <Link to="/collections" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Collections
              </Link>
              <Link to="/shelves" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Shelves
              </Link>
              <Link to="/orders" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Orders
              </Link>
              <button onClick={onLogout} className="btn-secondary text-sm px-4 py-2">
                Sign out
              </button>
            </>
          ) : (
            <>
              <a href="#features" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Pricing
              </a>
              <Link to="/login" className="text-sm font-medium text-gray-700 hover:text-gray-900 transition-colors">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2">
                Get started
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-gray-700" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden mt-4 pb-4 border-t border-white/20 pt-4 flex flex-col gap-3">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <Link to="/collections" className="text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Collections</Link>
              <Link to="/shelves" className="text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Shelves</Link>
              <Link to="/orders" className="text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Orders</Link>
              <button onClick={() => { onLogout(); setMenuOpen(false); }} className="btn-secondary text-sm px-4 py-2 w-fit">Sign out</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-700" onClick={() => setMenuOpen(false)}>Sign in</Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2 w-fit" onClick={() => setMenuOpen(false)}>Get started</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
}