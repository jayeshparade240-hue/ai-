import { useState, useEffect } from "react";
import { auth } from "./firebase";
import { onAuthStateChanged, signOut, User as FirebaseUser } from "firebase/auth";
import { ItineraryData } from "./types";
import { Compass, Sparkles, BookOpen, User as UserIcon, LogIn, ChevronLeft, Calendar } from "lucide-react";

// Components
import LandingPage from "./components/LandingPage";
import AuthModal from "./components/AuthModal";
import Dashboard from "./components/Dashboard";
import TripPlanner from "./components/TripPlanner";
import ItineraryView from "./components/ItineraryView";
import TravelChat from "./components/TravelChat";
import TravelJournal from "./components/TravelJournal";

export default function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  // App screens: "landing" | "dashboard" | "planner" | "itinerary" | "journal"
  const [screen, setScreen] = useState<"landing" | "dashboard" | "planner" | "itinerary" | "journal">("landing");

  // Selected or newly generated itinerary
  const [activeItinerary, setActiveItinerary] = useState<ItineraryData | null>(null);
  const [plannerLoading, setPlannerLoading] = useState(false);
  const [plannerError, setPlannerError] = useState("");

  // Handle Auth state change
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        setScreen("dashboard");
      } else {
        setScreen("landing");
      }
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setActiveItinerary(null);
      setScreen("landing");
    } catch (err) {
      console.error("Logout error", err);
    }
  };

  // Submit planner form
  const handleGenerateItinerary = async (payload: any) => {
    setPlannerLoading(true);
    setPlannerError("");
    try {
      const res = await fetch("/api/generate-itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (result.success && result.data) {
        setActiveItinerary(result.data);
        setScreen("itinerary");
      } else {
        throw new Error(result.error || "Failed to generate itinerary");
      }
    } catch (err: any) {
      console.error(err);
      setPlannerError(err.message || "An error occurred while communicating with Gemini API.");
    } finally {
      setPlannerLoading(false);
    }
  };

  const selectSavedItinerary = (it: ItineraryData) => {
    setActiveItinerary(it);
    setScreen("itinerary");
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-3">
        <div className="w-10 h-10 rounded-2xl bg-primary/15 text-primary flex items-center justify-center animate-spin">
          <Compass className="w-5 h-5" />
        </div>
        <span className="text-xs font-semibold text-outline animate-pulse">Launching CultureCompass...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-sans flex flex-col relative pb-16">
      {/* Global Navigation Header (Active during app sub-screens) */}
      {screen !== "landing" && (
        <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-outline-variant/10 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-3 flex justify-between items-center h-16">
            <button
              onClick={() => {
                if (screen === "itinerary") {
                  setScreen(user ? "dashboard" : "landing");
                } else if (screen === "planner") {
                  setScreen(user ? "dashboard" : "landing");
                } else if (screen === "journal") {
                  setScreen("dashboard");
                } else {
                  setScreen(user ? "dashboard" : "landing");
                }
              }}
              className="flex items-center gap-1.5 text-xs font-bold text-primary hover:bg-primary/5 px-3.5 py-2 rounded-xl transition-all border border-outline-variant/20 bg-white/40"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Home
            </button>

            <div className="flex items-center gap-2">
              <Compass className="w-6 h-6 text-primary" />
              <span className="font-bold text-sm text-primary tracking-tight hidden sm:inline">
                CultureCompass AI
              </span>
            </div>

            <div className="flex items-center gap-3">
              {user ? (
                <>
                  <button
                    onClick={() => setScreen("journal")}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      screen === "journal"
                        ? "bg-primary text-on-primary"
                        : "hover:bg-primary/5 text-primary border border-outline-variant/20"
                    }`}
                  >
                    <BookOpen className="w-4 h-4" /> Travel Journal
                  </button>
                  <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs">
                    {user.displayName?.charAt(0).toUpperCase() || "T"}
                  </div>
                </>
              ) : (
                <button
                  onClick={() => setAuthModalOpen(true)}
                  className="px-4 py-2 bg-primary text-on-primary text-xs font-bold rounded-xl flex items-center gap-1 hover:bg-primary-container shadow-md"
                >
                  <LogIn className="w-3.5 h-3.5" /> Login
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Main Screen Router */}
      <main className="flex-grow">
        {screen === "landing" && (
          <LandingPage
            onStartExploring={() => setScreen("planner")}
            onLogin={() => setAuthModalOpen(true)}
          />
        )}

        {screen === "dashboard" && user && (
          <Dashboard
            user={user}
            onLogout={handleLogout}
            onNewTrip={() => setScreen("planner")}
            onSelectItinerary={selectSavedItinerary}
          />
        )}

        {screen === "planner" && (
          <div className="py-10 px-4">
            {plannerError && (
              <div className="max-w-4xl mx-auto mb-6 p-4 bg-error-container/20 border border-error/20 text-error rounded-2xl text-xs font-medium text-center">
                {plannerError}
              </div>
            )}
            <TripPlanner onGenerate={handleGenerateItinerary} loading={plannerLoading} />
          </div>
        )}

        {screen === "itinerary" && activeItinerary && (
          <div className="py-6">
            <ItineraryView
              itinerary={activeItinerary}
              userId={user?.uid || "sandbox-user"}
              onSave={() => {
                if (!user) {
                  setAuthModalOpen(true);
                }
              }}
            />
          </div>
        )}

        {screen === "journal" && user && (
          <div className="py-10 px-4 max-w-4xl mx-auto">
            <TravelJournal userId={user.uid} currentDestination={activeItinerary?.destination} />
          </div>
        )}
      </main>

      {/* Persistent Floating Chatbot */}
      {screen !== "landing" && (
        <TravelChat
          destination={activeItinerary?.destination || "general"}
          persona={activeItinerary?.style || "Local Friend"}
          userId={user?.uid || "sandbox-user"}
        />
      )}

      {/* Auth Modal popup */}
      <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
    </div>
  );
}
