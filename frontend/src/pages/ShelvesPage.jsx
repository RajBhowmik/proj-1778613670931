import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Plus, Trash2, Users } from "lucide-react";
import { useAuth } from "../App.jsx";
import { getShelves, createShelf, deleteShelf } from "../services/api.js";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export default function ShelvesPage() {
  const { user } = useAuth();
  const [shelves, setShelves] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    loadShelves();
  }, []);

  async function loadShelves() {
    try {
      const data = await getShelves();
      setShelves(data);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await createShelf({ name, description, isPublic: true });
      setName("");
      setDescription("");
      setShowCreate(false);
      loadShelves();
    } catch (err) {
      console.error(err);
    }
  }

  async function handleDelete(id) {
    try {
      await deleteShelf(id);
      loadShelves();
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
            <Users className="w-6 h-6" style={{ color: "var(--brand)" }} />
            <h1 className="text-3xl font-bold text-gray-900">Social Shelves</h1>
          </div>
          {user && (
            <button
              onClick={() => setShowCreate(!showCreate)}
              className="btn-primary text-sm px-4 py-2 inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> New shelf
            </button>
          )}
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
                placeholder="My shelf"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input
                className="input w-full"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What's this shelf about?"
              />
            </div>
            <div className="flex gap-3">
              <button type="submit" className="btn-primary text-sm px-4 py-2">Create</button>
              <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary text-sm px-4 py-2">Cancel</button>
            </div>
          </motion.form>
        )}

        {shelves.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shelves.map((shelf) => (
              <motion.div
                key={shelf.id}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
                whileHover={{ y: -4, scale: 1.01 }}
                className="card p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{shelf.name}</h3>
                    {shelf.description && <p className="text-xs text-gray-500 mt-1">{shelf.description}</p>}
                  </div>
                  {user && shelf.userId === user.id && (
                    <button onClick={() => handleDelete(shelf.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-2 mb-3">
                  <img
                    src={`https://api.dicebear.com/7.x/beam/svg?seed=${shelf.user?.name || "user"}`}
                    alt={shelf.user?.name}
                    className="w-6 h-6 rounded-full"
                  />
                  <span className="text-xs text-gray-500">{shelf.user?.name}</span>
                </div>
                <p className="text-sm text-gray-500 mb-3">{shelf._count?.items || 0} items</p>
                <div className="flex gap-2">
                  {shelf.items?.slice(0, 4).map((item) => (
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
            No public shelves yet. {user ? "Create the first one." : "Sign in to create a shelf."}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
}