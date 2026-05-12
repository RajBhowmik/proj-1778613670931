import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { RotateCcw, Package } from "lucide-react";
import { getOrders, reorder } from "../services/api.js";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadOrders();
  }, []);

  async function loadOrders() {
    try {
      const data = await getOrders();
      setOrders(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleReorder(orderId) {
    try {
      await reorder(orderId);
      setMessage("Reorder placed.");
      loadOrders();
      setTimeout(() => setMessage(""), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="flex items-center gap-2 mb-8">
          <Package className="w-6 h-6" style={{ color: "var(--brand)" }} />
          <h1 className="text-3xl font-bold text-gray-900">Orders</h1>
        </motion.div>

        {message && (
          <div className="card p-3 mb-6 text-sm font-medium" style={{ color: "var(--brand)" }}>
            {message}
          </div>
        )}

        {orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div
                key={order.id}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                className="card p-6"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-sm text-gray-500">
                      {new Date(order.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="font-bold text-gray-900 text-lg">${order.total.toFixed(2)}</span>
                      <span className="pill text-xs capitalize">{order.status}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleReorder(order.id)}
                    className="btn-secondary text-sm px-4 py-2 inline-flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> Reorder
                  </button>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {order.items.map((item) => (
                    <Link key={item.id} to={`/products/${item.product.id}`} className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/50 transition-colors">
                      <img src={item.product.imageUrl} alt={item.product.name} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">{item.product.name}</p>
                        <p className="text-xs text-gray-500">x{item.quantity} · ${item.price.toFixed(2)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center text-gray-500">
            No orders yet. <Link to="/dashboard" className="font-medium underline" style={{ color: "var(--brand)" }}>Browse products</Link> to get started.
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}