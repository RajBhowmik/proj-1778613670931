import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Trash2, Layers } from "lucide-react";
import { getCollections, createCollection, deleteCollection } from "../services/api.js";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function CollectionsPage() {
  const [collections, setCollections] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    loadCollections();
  }, []);

  async function loadCollections() {
    try {
      const data = await getCollections();
      setCollections(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createCollection({ name, description });
      setName("");
      setDescription("");
      setShowCreate(false);
      loadCollections();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteCollection(id);
      loadCollections();
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <div className="min-h-screen">
      <Navbar />

      <div className="max-w-6xl mx-auto px-6 py-12">
        <motion.div initial="hidden" animate="visible" variants={fadeUp} className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <Layers className="w-6 h-6" style={{ color: "var(--brand)" }} />
            <h1 className="text-3xl font-bold text-gray-900">Collections</h1>
          </div>
          <button
            onClick={() => setShowCreate(!showCreate)}
            className="btn-primary text-sm px-4 py-2 inline-flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> New collection
          </button>
        </motion.div>

        {showCreate && (
          <motion.form
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleCreate}
            className="card p-6 mb-8 space-y-4"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
              <input
                className="input w-full"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="My collection"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                className="input w-full"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional description"
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary text-sm px-4 py-2">Create</button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
            </div>
          </motion.form>
        )}

        {collections.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {collections.map((col) => (
              <motion.div
                key={col.id}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                whileHover={{ y: -4, scale: 1.01 }}
                className="card p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{col.name}</h3>
                    {col.description && <p className="text-xs text-gray-500 mt-1">{col.description}</p>}
                  </div>
                  <button onClick={() => handleDelete(col.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-sm text-gray-500 mb-3">{col._count?.items || 0} items</p>
                <div className="flex gap-2">
                  {col.items?.slice(0, 4).map((item) => (
                    <Link key={item.id} to={`/products/${item.product.id}`}>
                      <img src={item.product.imageUrl} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    </Link>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card p-12 text-center text-gray-500">
            Empty. Start with a new collection.
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}