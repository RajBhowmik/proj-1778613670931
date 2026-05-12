import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Sparkles, Bell, Layers, RefreshCw } from "lucide-react";
import { useAuth } from "../App.jsx";
import { getProducts, getSmartPicks, getCollections, getPriceAlerts } from "../services/api.js";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

function ProductCard({ product }) {
  return (
    <motion.div whileHover={{ y: -4, scale: 1.01 }} whileTap={{ scale: 0.97 }} className="card tilt-on-hover overflow-hidden">
      <Link to={`/products/${product.id}`}>
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-48 object-cover"
        />
        <div className="p-4">
          <p className="text-xs text-gray-400 font-medium mb-1">{product.brand?.name}</p>
          <h3 className="font-semibold text-gray-900 text-sm mb-1 line-clamp-1">{product.name}</h3>
          <div className="flex items-center justify-between">
            <span className="font-bold text-gray-900">${product.price.toFixed(2)}</span>
            {product.sustainable && (
              <span className="pill text-xs">Sustainable</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [smartPicks, setSmartPicks] = useState([]);
  const [collections, setCollections] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loadingPicks, setLoadingPicks] = useState(false);
  const [loadedPicks, setLoadedPicks] = useState(false);

  useEffect(() => {
    getProducts({ limit: 12 })
      .then((data) => setProducts(data.products || []))
      .catch(console.error);

    getCollections()
      .then(setCollections)
      .catch(console.error);

    getPriceAlerts()
      .then(setAlerts)
      .catch(console.error);
  }, []);

  async function fetchSmartPicks() {
    setLoadingPicks(true);
    try {
      const data = await getSmartPicks();
      setSmartPicks(data.products || []);
      setLoadedPicks(true);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPicks(false);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Welcome */}
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="mb-12">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">
            Welcome back, {user?.name?.split(" ")[0] || "there"}.
          </h1>
          <p className="text-gray-500">Your curated feed is ready.</p>
        </motion.div>

        {/* Smart Pick Engine */}
        <motion.section initial="hidden" animate="visible" variants={fadeUp} className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5" style={{ color: "var(--accent)" }} />
              <h2 className="text-xl font-bold text-gray-900">Smart Picks</h2>
            </div>
            <button
              onClick={fetchSmartPicks}
              disabled={loadingPicks}
              className="btn-primary text-sm px-4 py-2 inline-flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loadingPicks ? "animate-spin" : ""}`} />
              {loadingPicks ? "Generating..." : "Get picks"}
            </button>
          </div>

          {loadedPicks && smartPicks.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {smartPicks.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          ) : loadedPicks ? (
            <div className="card p-8 text-center text-gray-500">
              No picks generated yet. Try updating your taste profile.
            </div>
          ) : (
            <div className="card p-8 text-center text-gray-500">
              Click "Get picks" to generate AI-curated recommendations.
            </div>
          )}
        </motion.section>

        {/* Price Alerts */}
        {alerts.length > 0 && (
          <motion.section initial="hidden" animate="visible" variants={fadeUp} className="mb-12">
            <div className="flex items-center gap-2 mb-4">
              <Bell className="w-5 h-5" style={{ color: "var(--accent)" }} />
              <h2 className="text-xl font-bold text-gray-900">Price Radar</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {alerts.slice(0, 3).map((alert) => (
                <div key={alert.id} className="card p-4 flex items-center gap-4">
                  <img src={alert.product.imageUrl} alt={alert.product.name} className="w-16 h-16 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900 truncate">{alert.product.name}</p>
                    <p className="text-xs text-gray-500">Current: ${alert.product.price?.toFixed(2) || "—"}</p>
                    <p className="text-xs font-medium" style={{ color: "var(--accent)" }}>Target: ${alert.targetPrice.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Collections preview */}
        <motion.section initial="hidden" animate="visible" variants={fadeUp} className="mb-12">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5" style={{ color: "var(--brand)" }} />
              <h2 className="text-xl font-bold text-gray-900">Your Collections</h2>
            </div>
            <Link to="/collections" className="text-sm font-medium hover:underline" style={{ color: "var(--brand)" }}>
              View all
            </Link>
          </div>
          {collections.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-4">
              {collections.slice(0, 3).map((col) => (
                <div key={col.id} className="card p-5">
                  <h3 className="font-semibold text-gray-900 mb-1">{col.name}</h3>
                  <p className="text-xs text-gray-500 mb-3">{col._count?.items || 0} items</p>
                  <div className="flex gap-2">
                    {col.items?.slice(0, 3).map((item) => (
                      <img key={item.id} src={item.product.imageUrl} alt="" className="w-10 h-10 rounded object-cover" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="card p-8 text-center text-gray-500">
              Nothing here yet — <Link to="/collections" className="font-medium underline" style={{ color: "var(--brand)" }}>create a collection</Link>.
            </div>
          )}
        </motion.section>

        {/* All Products */}
        <motion.section initial="hidden" animate="visible" variants={fadeUp}>
          <h2 className="text-xl font-bold text-gray-900 mb-6">Browse catalog</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {products.length === 0 && (
            <div className="card p-8 text-center text-gray-500">
              No products yet. The catalog is being curated.
            </div>
          )}
        </motion.section>
      </div>

      <Footer />
    </div>
  );
}