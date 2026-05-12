import React from "react";
import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

const brandLogos = [
  "Terracotta Studio", "Verdant Goods", "Solstice Roasters",
  "Nomad Thread", "Inkwell Press", "Dusk & Bloom",
];

export default function Footer() {
  return (
    <footer className="glass-nav mt-20 border-t border-white/10">
      {/* Logo marquee */}
      <div className="overflow-hidden py-8 border-b border-white/10">
        <div className="animate-marquee flex gap-12 opacity-60">
          {[...brandLogos, ...brandLogos].map((name, i) => (
            <span key={i} className="text-sm font-medium text-gray-500 whitespace-nowrap hover:text-gray-900 transition-colors">
              {name}
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
        <div>
          <div className="flex items-center gap-2 mb-4 font-bold" style={{ color: "var(--brand)" }}>
            <ShoppingBag className="w-5 h-5" />
            Pickcraft
          </div>
          <p className="text-sm text-gray-500">Curated for you. Made by independents.</p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Product</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><a href="#features" className="hover:text-gray-700 transition-colors">Features</a></li>
            <li><a href="#pricing" className="hover:text-gray-700 transition-colors">Pricing</a></li>
            <li><Link to="/dashboard" className="hover:text-gray-700 transition-colors">Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Company</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><a href="#" className="hover:text-gray-700 transition-colors">About</a></li>
            <li><a href="#" className="hover:text-gray-700 transition-colors">Blog</a></li>
            <li><a href="#" className="hover:text-gray-700 transition-colors">Careers</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-gray-900 mb-3">Legal</h4>
          <ul className="space-y-2 text-sm text-gray-500">
            <li><a href="#" className="hover:text-gray-700 transition-colors">Privacy</a></li>
            <li><a href="#" className="hover:text-gray-700 transition-colors">Terms</a></li>
            <li><a href="#" className="hover:text-gray-700 transition-colors">Contact</a></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6 text-center text-xs text-gray-400">
        &copy; {new Date().getFullYear()} Pickcraft. All rights reserved.
      </div>
    </footer>
  );
}