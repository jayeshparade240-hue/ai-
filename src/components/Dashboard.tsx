import React, { useState, useEffect } from "react";
import { db, handleFirestoreError, OperationType } from "../firebase";
import { collection, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";
import { ItineraryData, FavoriteItem } from "../types";
import { getAttractionPhoto } from "../utils/imageMapper";
import DynamicSpotImage from "./DynamicSpotImage";
import TripComparison from "./TripComparison";
import {
  Compass,
  Plus,
  LogOut,
  MapPin,
  Heart,
  BookOpen,
  Calendar,
  DollarSign,
  Briefcase,
  TrendingUp,
  User,
  Trash2,
  Sparkles,
  Award
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "motion/react";

interface DashboardProps {
  user: any;
  onLogout: () => void;
  onNewTrip: () => void;
  onSelectItinerary: (itinerary: ItineraryData) => void;
}

// Simulated data for miles or explored cultural sites over months
const EXPLORATION_STATS = [
  { month: "Jan", sites: 2, miles: 450 },
  { month: "Feb", sites: 5, miles: 1100 },
  { month: "Mar", sites: 6, miles: 1550 },
  { month: "Apr", sites: 10, miles: 2300 },
  { month: "May", sites: 14, miles: 3100 },
  { month: "Jun", sites: 19, miles: 4200 },
];

export default function Dashboard({ user, onLogout, onNewTrip, onSelectItinerary }: DashboardProps) {
  const [savedItineraries, setSavedItineraries] = useState<ItineraryData[]>([]);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchUserData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // 1. Fetch private itineraries
      let itSnapshot;
      try {
        const itQuery = query(collection(db, "itineraries"), where("userId", "==", user.uid));
        itSnapshot = await getDocs(itQuery);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "itineraries");
        return;
      }
      const its: ItineraryData[] = [];
      itSnapshot.forEach((doc) => {
        its.push({ id: doc.id, ...doc.data() } as ItineraryData);
      });
      setSavedItineraries(its);

      // 2. Fetch favorites
      let favSnapshot;
      try {
        const favQuery = query(collection(db, "favorites"), where("userId", "==", user.uid));
        favSnapshot = await getDocs(favQuery);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, "favorites");
        return;
      }
      const favs: FavoriteItem[] = [];
      favSnapshot.forEach((doc) => {
        favs.push({ id: doc.id, ...doc.data() } as FavoriteItem);
      });
      setFavorites(favs);
    } catch (err) {
      console.error("Error fetching user data from Firestore:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, [user]);

  const handleDeleteItinerary = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await deleteDoc(doc(db, "itineraries", id));
      setSavedItineraries((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `itineraries/${id}`);
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4">
      {/* Top Welcome Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-6 bg-gradient-to-r from-primary/10 to-secondary/5 border border-primary/20 rounded-3xl shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-primary text-on-primary font-black text-lg flex items-center justify-center relative shadow-md">
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover rounded-2xl" />
            ) : (
              user.displayName?.charAt(0).toUpperCase() || "T"
            )}
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 rounded-full ring-2 ring-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black text-primary tracking-tight">
              Welcome back, {user.displayName || "Traveler"}.
            </h1>
            <p className="text-xs text-on-surface-variant flex items-center gap-1">
              <Award className="w-4 h-4 text-secondary-container" /> Premium Cultural Pathfinder status
            </p>
          </div>
        </div>

        <div className="flex gap-3 w-full sm:w-auto">
          <button
            onClick={onNewTrip}
            className="flex-grow sm:flex-grow-0 px-5 py-3 bg-primary hover:bg-primary-container text-on-primary font-bold text-xs rounded-2xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Design New Trip
          </button>
          <button
            onClick={onLogout}
            className="px-4 py-3 border border-outline-variant/30 hover:bg-black/5 text-on-surface-variant font-bold text-xs rounded-2xl transition-all flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Stats Widgets */}
      <div className="grid md:grid-cols-12 gap-6">
        {/* Cultural Exploration Stats Line Chart */}
        <div className="md:col-span-8 p-6 bg-white/50 border border-white/50 rounded-3xl shadow-sm flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-primary flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-secondary-container" /> Your Explored Cultural Statistics
            </h3>
            <p className="text-[10px] text-on-surface-variant mt-0.5">Track virtual explorer points and distance mapped</p>
          </div>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={EXPLORATION_STATS}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e5e5" />
                <XAxis dataKey="month" tick={{ fontSize: 9 }} stroke="#888888" />
                <YAxis tick={{ fontSize: 9 }} stroke="#888888" />
                <Tooltip contentStyle={{ fontSize: "10px" }} />
                <Line type="monotone" dataKey="sites" name="Explored Sites" stroke="#1a237e" strokeWidth={3} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="miles" name="Mapped Distance" stroke="#7e5700" strokeWidth={2.5} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Summary Cards */}
        <div className="md:col-span-4 grid grid-cols-2 gap-4">
          <div className="p-5 bg-white/50 border border-white/50 rounded-2xl flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shadow-inner">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-black text-primary block mt-4">
                {savedItineraries.length}
              </span>
              <span className="text-[10px] font-bold text-on-surface-variant tracking-wider uppercase">Saved Trips</span>
            </div>
          </div>

          <div className="p-5 bg-white/50 border border-white/50 rounded-2xl flex flex-col justify-between">
            <div className="w-10 h-10 rounded-xl bg-secondary-container/20 text-secondary-container flex items-center justify-center shadow-inner">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <span className="text-2xl font-black text-primary block mt-4">
                {favorites.length}
              </span>
              <span className="text-[10px] font-bold text-on-surface-variant tracking-wider uppercase">Saved Favorites</span>
            </div>
          </div>
        </div>
      </div>

      {/* Side-by-Side Trip Comparison Section */}
      {!loading && savedItineraries.length > 0 && (
        <TripComparison
          itineraries={savedItineraries}
          onSelectItinerary={onSelectItinerary}
        />
      )}

      {/* Saved Itineraries Section */}
      <div className="space-y-4">
        <h3 className="font-bold text-sm text-primary flex items-center gap-1.5">
          <Compass className="w-4.5 h-4.5 text-secondary-container" /> Your Cloud Saved Roadmaps
        </h3>

        {loading ? (
          <div className="text-center py-8 text-xs text-outline animate-pulse">
            Loading your customized roadmaps...
          </div>
        ) : savedItineraries.length === 0 ? (
          <div className="bg-white/30 rounded-3xl border border-white/40 p-12 text-center space-y-3">
            <Compass className="w-10 h-10 text-outline mx-auto opacity-45" />
            <h4 className="text-sm font-bold text-on-surface-variant">No Trips Planned Yet</h4>
            <p className="text-xs text-outline max-w-sm mx-auto leading-relaxed">
              Plan your customized cultural journey! Click "Design New Trip" to specify coordinates, budgets, and personas with our advanced Gemini assistant.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {savedItineraries.map((it, idx) => {
              const destImage = getAttractionPhoto({
                name: it.destination,
                description: "",
                address: "",
                category: "Hidden Gem",
                lat: 0,
                lng: 0
              });

              return (
                <div
                  key={it.id || idx}
                  onClick={() => onSelectItinerary(it)}
                  className="group relative rounded-3xl overflow-hidden bg-white/50 hover:bg-white border border-white/50 p-0 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between min-h-[250px]"
                >
                  {/* Image Header */}
                  <div className="relative h-32 w-full overflow-hidden">
                    <DynamicSpotImage
                      query={it.destination}
                      alt={it.destination}
                      fallbackSrc={destImage}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
                    
                    {/* Delete button layered on top of image */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteItinerary(it.id!, e);
                      }}
                      className="absolute top-3 right-3 p-1.5 bg-black/40 hover:bg-red-600/95 text-white/90 hover:text-white rounded-xl backdrop-blur-md transition-all"
                      title="Delete Roadmap"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <div className="absolute bottom-3 left-4 right-4">
                      <h4 className="font-extrabold text-sm text-white flex items-center gap-1 drop-shadow-md">
                        <MapPin className="w-4 h-4 text-amber-400 shrink-0" /> {it.destination}
                      </h4>
                    </div>
                  </div>

                  {/* Body Info */}
                  <div className="p-4 flex-grow flex flex-col justify-between">
                    <div className="space-y-1">
                      <p className="text-[10px] text-primary font-bold uppercase tracking-wider">
                        {it.daysCount} Days Roadmap • {it.style} Style
                      </p>
                      <p className="text-xs text-on-surface-variant line-clamp-2">
                        Tailored roadmap featuring cultural exploration and sightseeing.
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-outline-variant/10 flex justify-between items-center text-[10px] text-outline font-semibold">
                      <span className="truncate max-w-[130px]">
                        Interests: {it.interests.slice(0, 2).join(", ")}
                      </span>
                      <span className="text-primary font-bold flex items-center gap-0.5 group-hover:translate-x-1 transition-transform">
                        Explore <Compass className="w-3.5 h-3.5 text-secondary-container" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
