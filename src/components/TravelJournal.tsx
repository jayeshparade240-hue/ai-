import React, { useState, useEffect } from "react";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { collection, addDoc, getDocs, query, where } from "firebase/firestore";
import { JournalEntry } from "../types";
import { BookOpen, Star, Plus, Calendar, MapPin, CheckCircle, Image as ImageIcon } from "lucide-react";
import { motion } from "motion/react";

interface TravelJournalProps {
  userId: string;
  currentDestination?: string;
}

const MEMORY_THEMES = [
  { name: "Ancient Temple", url: "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&q=80&w=400" },
  { name: "Serene Garden", url: "https://images.unsplash.com/photo-1504618223053-559bdef9dd5a?auto=format&fit=crop&q=80&w=400" },
  { name: "Culinary Feast", url: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=400" },
  { name: "Sunset Coastline", url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400" },
  { name: "Bustling Alley", url: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=400" },
];

export default function TravelJournal({ userId, currentDestination }: TravelJournalProps) {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  // Form states
  const [destination, setDestination] = useState(currentDestination || "");
  const [note, setNote] = useState("");
  const [rating, setRating] = useState(5);
  const [selectedPhoto, setSelectedPhoto] = useState(MEMORY_THEMES[0].url);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");

  const fetchJournalEntries = async () => {
    setLoading(true);
    try {
      let snapshot;
      try {
        const q = query(
          collection(db, "journal"),
          where("userId", "==", userId)
        );
        snapshot = await getDocs(q);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "journal");
        return;
      }
      const list: JournalEntry[] = [];
      snapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() } as JournalEntry);
      });
      // Sort client-side by createdAt descending
      list.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });
      setEntries(list);
    } catch (error) {
      console.error("Error fetching journals:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJournalEntries();
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destination || !note) return;
    setSaving(true);
    setSuccess("");

    try {
      const newEntry = {
        userId,
        destination,
        note,
        rating,
        photoUrl: selectedPhoto,
        createdAt: new Date().toISOString(),
      };

      try {
        await addDoc(collection(db, "journal"), newEntry);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, "journal");
        return;
      }
      setSuccess("Memory saved in your Travel Journal!");
      setNote("");
      setDestination("");
      setIsAdding(false);
      fetchJournalEntries();
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold text-primary flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-secondary-container" /> Travel Journal
          </h2>
          <p className="text-xs text-on-surface-variant">Log your memories, photos, and ratings securely in Firestore</p>
        </div>
        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-1 px-4 py-2 bg-primary text-on-primary text-xs font-semibold rounded-xl hover:bg-primary-container hover:shadow-lg transition-all shadow-md"
        >
          <Plus className="w-4 h-4" /> Log Memory
        </button>
      </div>

      {isAdding && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 bg-white/70 border border-white/40 backdrop-blur-md rounded-2xl shadow-xl"
        >
          <h3 className="text-sm font-bold text-primary mb-4">Record New Travel Memory</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant mb-1 ml-1">
                  DESTINATION NAME
                </label>
                <input
                  type="text"
                  required
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="e.g. Kyoto Temple Walks"
                  className="w-full bg-white/40 border border-outline-variant/30 rounded-xl py-2.5 px-3 text-xs outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant mb-1 ml-1">
                  YOUR RATING
                </label>
                <div className="flex items-center gap-1 h-10 pl-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? "text-secondary-container fill-secondary-container"
                            : "text-outline-variant"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant mb-1 ml-1">
                MEMORIES &amp; DISCOVERIES
              </label>
              <textarea
                required
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Write about what you tasted, local friends made, emotional insights, and sensory experiences..."
                className="w-full bg-white/40 border border-outline-variant/30 rounded-xl py-2.5 px-3 text-xs outline-none focus:border-primary"
              />
            </div>

            {/* Simulated Photo Selection */}
            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant mb-2 ml-1">
                ATTACH MEMORY COVER (SIMULATED PHOTO UPLOAD)
              </label>
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
                {MEMORY_THEMES.map((theme, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setSelectedPhoto(theme.url)}
                    className={`relative w-20 h-16 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                      selectedPhoto === theme.url ? "border-primary scale-95" : "border-transparent opacity-80"
                    }`}
                  >
                    <img src={theme.url} className="w-full h-full object-cover" alt="Theme" />
                    <span className="absolute bottom-0 left-0 right-0 bg-black/60 text-[8px] text-white py-0.5 text-center truncate">
                      {theme.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-on-surface-variant hover:bg-black/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold hover:bg-primary-container hover:shadow-md transition-all flex items-center gap-1"
              >
                {saving ? "Saving..." : "Save Memory"}
              </button>
            </div>
          </form>
        </motion.div>
      )}

      {success && (
        <div className="p-3 bg-secondary-container/10 border border-secondary-container/20 text-on-secondary-container rounded-xl text-xs font-medium flex items-center gap-1.5 animate-pulse">
          <CheckCircle className="w-4 h-4 text-secondary" /> {success}
        </div>
      )}

      {/* Journal entries display */}
      {loading ? (
        <div className="text-center py-8 text-xs text-outline animate-pulse">
          Loading memories from Firestore...
        </div>
      ) : entries.length === 0 ? (
        <div className="bg-white/30 rounded-2xl border border-white/40 p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-outline mx-auto opacity-40" />
          <h4 className="text-xs font-bold text-on-surface-variant">Your Journal is Empty</h4>
          <p className="text-[10px] text-outline max-w-sm mx-auto">
            Log your real-world cultural moments, food reviews, ratings, and attachments to save them securely in your cloud journey logbook.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 gap-4">
          {entries.map((item, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={item.id || idx}
              className="bg-white/50 border border-white/50 backdrop-blur-md rounded-2xl p-4 shadow-sm flex flex-col gap-3 relative overflow-hidden group"
            >
              {item.photoUrl && (
                <div className="h-28 rounded-xl overflow-hidden shrink-0 relative">
                  <img src={item.photoUrl} alt="Memory Cover" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute top-2 right-2 bg-black/60 rounded-full py-0.5 px-2 text-[8px] text-white flex items-center gap-0.5 border border-white/10">
                    <Star className="w-2.5 h-2.5 fill-secondary-container text-secondary-container" /> {item.rating}
                  </div>
                </div>
              )}
              <div className="flex-grow space-y-1">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-primary flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {item.destination}
                  </h4>
                  <span className="text-[9px] text-outline flex items-center gap-0.5">
                    <Calendar className="w-3 h-3" /> {new Date(item.createdAt || "").toLocaleDateString()}
                  </span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed line-clamp-3 italic">
                  "{item.note}"
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
