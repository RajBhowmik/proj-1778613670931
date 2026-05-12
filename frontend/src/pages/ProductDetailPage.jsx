import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Bell, Plus, ShoppingBag, ArrowLeft } from "lucide-react";
import { getProduct, getProducts, createOrder, createPriceAlert, getCollections, addToCollection } from "../services/api.js";
import { useAuth } from "../App.jsx";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

export default function ProductDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [collections, setCollections] = useState([]);
  const [showCollections, setShowCollections] = useState(false);
  const [alertPrice, setAlertPrice] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    getProduct(id)
      .then((p) => {
        setProduct(p);
        setAlertPrice(Math.floor(p.price * 0.8).toString());
        return getProducts({ category: p.category?.slug, limit: 4 });
      })
      .then((data) => {
        setRelated((data.products || []).filter((p) => p.id !== id).slice(0, 3));
      })
      .catch(console.error);

    if (user) {
      getCollections().then(setCollections).catch(console.error);
    }
  }, [id, user]);

  async function handleBuy() {
    if (!user) return;
    try {
      await createOrder([{ productId: product.id, quantity: 1 }]);
      setMessage("Order placed.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleAlert() {
    if (!user) return;
    try {
      await createPriceAlert(product.id, parseFloat(alertPrice));
      setMessage("Price alert set.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  }

  async function handleAddToCollection(collectionId) {
    try {
      await addToCollection(collectionId, product.id);
      setShowCollections(false);
      setMessage("Added to collection.");
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  }

  if (!product) {
    return (
      <div className="min-h-screen">
        <Navbar />
        <div className="max-w-6xl mx-auto px-6 py-24 text-center text-gray-500">
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <Link to={user ? "/dashboard" : "/"} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-8">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>

        {message && (
          <div className="card p-3 mb-6 text-sm font-medium" style={{ color: "var(--brand)" }}>
            {message}
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-12">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
            <img
              src={product.imageUrl}
              alt={product.name}
              className="w-full rounded-2xl object-cover aspect-square"
            />
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            <div className="flex items-center gap-2 mb-2">
              <span className="pill text-xs">{product.category?.name}</span>
              {product.sustainable && <span className="pill text-xs">Sustainable</span>}
            </div>

            <h1 className="text-3xl font-bold text-gray-900 mb-2">{product.name}</h1>

            <Link to="#" className="text-sm font-medium mb-4 inline-block" style={{ color: "var(--brand)" }}>
              {product.brand?.name}
            </Link>

            <div className="flex items-center gap-2 mb-4">
              <Star className="w-4 h-4 fill-current" style={{ color: "var(--accent)" }} />
              <span className="text-sm font-medium text-gray-700">{product.rating}</span>
            </div>

            <p className="text-2xl font-bold text-gray-900 mb-4">${product.price.toFixed(2)}</p>
            <p className="text-gray-600 leading-relaxed mb-8">{product.description}</p>

            <div className="flex flex-wrap gap-2 mb-4">
              {product.tags?.map((tag) => (
                <span key={tag} className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
                  {tag}
                </span>
              ))}
            </div>

            {user && (
              <div className="space-y-3">
                <button onClick={handleBuy} className="btn-primary w-full py-3 font-semibold inline-flex items-center justify-center gap-2">
                  <ShoppingBag className="w-4 h-4" /> Buy now
                </button>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCollections(!showCollections)}
                    className="btn-secondary flex-1 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Add to collection
                  </button>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="number"
                      className="input flex-1"
                      value={alertPrice}
                      onChange={(e) => setAlertPrice(e.target.value)}
                      placeholder="Target $"
                    />
                    <button onClick={handleAlert} className="btn-secondary px-3 py-2.5">
                      <Bell className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {showCollections && (
                  <div className="card p-4 space-y-2">
                    {collections.length > 0 ? collections.map((col) => (
                      <button
                        key={col.id}
                        onClick={() => handleAddToCollection(col.id)}
                        className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/50 text-sm text-gray-700 transition-colors"
                      >
                        {col.name} ({col._count?.items || 0} items)
                      </button>
                    )) : (
                      <p className="text-sm text-gray-500">No collections yet. <Link to="/collections" className="underline" style={{ color: "var(--brand)" }}>Create one</Link>.</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {!user && (
              <Link to="/register" className="btn-primary w-full py-3 font-semibold text-center block">
                Sign up to buy
              </Link>
            )}
          </motion.div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="mt-16">
            <h2 className="text-xl font-bold text-gray-900 mb-6">More in {product.category?.name}</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {related.map((p) => (
                <motion.div key={p.id} whileHover={{ y: -4, scale: 1.01 }} className="card tilt-on-hover overflow-hidden">
                  <Link to={`/products/${p.id}`}>
                    <img src={p.imageUrl} alt={p.name} className="w-full h-40 object-cover" />
                    <div className="p-4">
                      <p className="text-xs text-gray-400 mb-1">{p.brand?.name}</p>
                      <h3 className="font-semibold text-gray-900 text-sm mb-1">{p.name}</h3>
                      <span className="font-bold text-gray-900">${p.price.toFixed(2)}</span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </div>
  );
}