import { useState, useEffect, useRef } from "react";
import { ItineraryData, Attraction, DayItinerary, FavoriteItem, LocalEvent, LocalExperience, CulturePersona } from "../types";
import { db, handleFirestoreError, OperationType } from "../firebase";
import GoogleItineraryMap from "./GoogleItineraryMap";
import { getAttractionPhoto } from "../utils/imageMapper";
import DynamicSpotImage from "./DynamicSpotImage";
import { collection, addDoc } from "firebase/firestore";
import {
  Sparkles,
  MapPin,
  Calendar,
  DollarSign,
  Heart,
  Luggage,
  Shield,
  Lightbulb,
  CloudRain,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Map as MapIcon,
  Coffee,
  Check,
  Award,
  ArrowRight,
  TrendingUp,
  FlameKindling
} from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { motion } from "motion/react";

interface ItineraryViewProps {
  itinerary: ItineraryData;
  userId: string;
  onSave?: () => void;
}

const COLORS = ["#1a237e", "#7e5700", "#181b23", "#4c56af", "#ffba38"];

export default function ItineraryView({ itinerary, userId, onSave }: ItineraryViewProps) {
  const [activeDay, setActiveDay] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Tabs for additional features
  const [activeTab, setActiveTab] = useState<"itinerary" | "story" | "gems" | "food" | "pulse" | "connect">("itinerary");

  // Story mode state
  const [story, setStory] = useState("");
  const [loadingStory, setLoadingStory] = useState(false);
  const [persona, setPersona] = useState<CulturePersona>(CulturePersona.LocalFriend);

  // Hidden Gems state
  const [gems, setGems] = useState<any[]>([]);
  const [loadingGems, setLoadingGems] = useState(false);

  // Local Pulse state
  const [pulseEvents, setPulseEvents] = useState<LocalEvent[]>([]);
  const [loadingPulse, setLoadingPulse] = useState(false);

  // Local Connect experiences state
  const [experiences, setExperiences] = useState<LocalExperience[]>([]);
  const [loadingExperiences, setLoadingExperiences] = useState(false);

  // Food Explorer state
  const [foodGuide, setFoodGuide] = useState<any>(null);
  const [loadingFood, setLoadingFood] = useState(false);

  // Smart Weather Adjustment states
  const [weatherInput, setWeatherInput] = useState("Heavy Rain");
  const [weatherAdjustments, setWeatherAdjustments] = useState<any[]>([]);
  const [loadingWeather, setLoadingWeather] = useState(false);

  // Selected pin state on Google Map
  const [selectedPin, setSelectedPin] = useState<Attraction | null>(null);

  // Load Story
  const fetchStory = async () => {
    setLoadingStory(true);
    try {
      const res = await fetch("/api/cultural-story", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: itinerary.destination, persona }),
      });
      const data = await res.json();
      if (data.success) setStory(data.story);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingStory(false);
    }
  };

  // Load Hidden Gems
  const fetchGems = async () => {
    setLoadingGems(true);
    try {
      const res = await fetch("/api/hidden-gems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: itinerary.destination, interests: itinerary.interests.join(", "), persona }),
      });
      const data = await res.json();
      if (data.success) setGems(data.gems);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingGems(false);
    }
  };

  // Load Local Pulse
  const fetchPulse = async () => {
    setLoadingPulse(true);
    try {
      const res = await fetch("/api/local-pulse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: itinerary.destination }),
      });
      const data = await res.json();
      if (data.success) setPulseEvents(data.events);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPulse(false);
    }
  };

  // Load Local Connect
  const fetchExperiences = async () => {
    setLoadingExperiences(true);
    try {
      const res = await fetch("/api/local-connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: itinerary.destination }),
      });
      const data = await res.json();
      if (data.success) setExperiences(data.experiences);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingExperiences(false);
    }
  };

  // Load Food Guide
  const fetchFoodGuide = async () => {
    setLoadingFood(true);
    try {
      const res = await fetch("/api/food-explorer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination: itinerary.destination }),
      });
      const data = await res.json();
      if (data.success) setFoodGuide(data.foodGuide);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingFood(false);
    }
  };

  // Trigger loading based on tab click
  useEffect(() => {
    if (activeTab === "story" && !story) fetchStory();
    if (activeTab === "gems" && gems.length === 0) fetchGems();
    if (activeTab === "pulse" && pulseEvents.length === 0) fetchPulse();
    if (activeTab === "connect" && experiences.length === 0) fetchExperiences();
    if (activeTab === "food" && !foodGuide) fetchFoodGuide();
  }, [activeTab]);

  // Recalculate story if persona changes
  useEffect(() => {
    if (activeTab === "story") fetchStory();
    if (activeTab === "gems") fetchGems();
  }, [persona]);

  // Trigger Weather Adaptation
  const handleWeatherAdjust = async () => {
    setLoadingWeather(true);
    try {
      const res = await fetch("/api/weather-adjust", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destination: itinerary.destination,
          weatherType: weatherInput,
          currentItinerary: itinerary.days,
        }),
      });
      const data = await res.json();
      if (data.success) setWeatherAdjustments(data.adjustments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingWeather(false);
    }
  };

  // Calculate attractions list for the selected day of itinerary
  const currentDayData = itinerary.days.find((d) => d.dayNumber === activeDay);
  const dayAttractions = currentDayData
    ? [...currentDayData.morning, ...currentDayData.afternoon, ...currentDayData.evening]
    : [];

  // Save full itinerary to Firestore
  const handleSaveItinerary = async () => {
    setSaving(true);
    try {
      await addDoc(collection(db, "itineraries"), {
        ...itinerary,
        userId,
        createdAt: new Date().toISOString(),
      });
      setSaved(true);
      if (onSave) onSave();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, "itineraries");
    } finally {
      setSaving(false);
    }
  };

  // Convert budget for piechart
  const chartData = [
    { name: "Accommodation", value: itinerary.budgetBreakdown.hotel },
    { name: "Food & Dining", value: itinerary.budgetBreakdown.food },
    { name: "Transport", value: itinerary.budgetBreakdown.transport },
    { name: "Activities", value: itinerary.budgetBreakdown.activities },
    { name: "Emergency Fund", value: itinerary.budgetBreakdown.emergency },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4">
      {/* Cover / Header Card */}
      <div className="relative rounded-3xl overflow-hidden h-72 md:h-96 flex items-end shadow-lg border border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&q=80&w=1200')`,
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent" />
        <div className="relative z-10 p-6 md:p-8 w-full flex flex-col md:flex-row justify-between items-end gap-4 text-white">
          <div className="space-y-2">
            <span className="inline-block px-3 py-1 bg-secondary-container/90 text-on-secondary-container rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
              AI Generated Roadmap
            </span>
            <h1 className="text-2xl md:text-4xl font-extrabold tracking-tight">
              {itinerary.daysCount} Days in {itinerary.destination}
            </h1>
            <p className="text-xs text-white/80 max-w-xl">
              Custom-crafted theme tailored for {itinerary.style} interests like: {itinerary.interests.join(", ")}
            </p>
          </div>
          <div className="flex gap-3">
            {saved ? (
              <span className="px-5 py-2.5 bg-green-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-md">
                <Check className="w-4 h-4" /> Saved to Cloud
              </span>
            ) : (
              <button
                onClick={handleSaveItinerary}
                disabled={saving}
                className="px-5 py-2.5 bg-primary text-on-primary rounded-xl text-xs font-bold hover:bg-primary-container hover:shadow-lg transition-all shadow-md flex items-center gap-1.5"
              >
                {saving ? "Saving..." : "Save Itinerary"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Switchable sub-features / tabs navigation */}
      <div className="flex overflow-x-auto whitespace-nowrap gap-3 pb-2 border-b border-outline-variant/15 scrollbar-none">
        {[
          { id: "itinerary", label: "Timeline Itinerary", icon: Calendar },
          { id: "story", label: "Cultural Storytelling", icon: BookOpen },
          { id: "gems", label: "Hidden Gems Engine", icon: Sparkles },
          { id: "food", label: "Local Food Explorer", icon: Coffee },
          { id: "pulse", label: "Local Pulse Events", icon: FlameKindling },
          { id: "connect", label: "Local Connect Experience", icon: Luggage },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-on-primary shadow-sm"
                  : "bg-white/40 hover:bg-white text-on-surface-variant border border-outline-variant/10"
              }`}
            >
              <Icon className="w-4 h-4" /> {tab.label}
            </button>
          );
        })}
      </div>

      {/* Tabs Contents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left main pane */}
        <div className="lg:col-span-8 space-y-6">
          {activeTab === "itinerary" && (
            <div className="space-y-6">
              {/* Day selection */}
              <div className="flex justify-between items-center sticky top-16 bg-background/90 backdrop-blur-md py-3 z-20 border-b border-surface-container">
                <h2 className="text-base font-bold text-primary">
                  Day {activeDay}: {currentDayData?.theme || "Cultural Discoveries"}
                </h2>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setActiveDay(Math.max(activeDay - 1, 1))}
                    disabled={activeDay === 1}
                    className="w-9 h-9 rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface disabled:opacity-40 flex items-center justify-center transition-all"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setActiveDay(Math.min(activeDay + 1, itinerary.daysCount))}
                    disabled={activeDay === itinerary.daysCount}
                    className="w-9 h-9 rounded-full bg-primary text-on-primary hover:bg-primary-container disabled:opacity-40 flex items-center justify-center transition-all shadow-md"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Timeline blocks */}
              <div className="space-y-6 relative pl-6 border-l-2 border-outline-variant/15">
                {currentDayData &&
                  (["morning", "afternoon", "evening"] as const).map((time) => {
                    const spots = currentDayData[time];
                    if (!spots || spots.length === 0) return null;
                    return (
                      <div key={time} className="relative space-y-3">
                        {/* Bullet node */}
                        <div className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-primary border-4 border-background shadow-sm" />
                        <span className="text-[9px] font-bold text-outline uppercase tracking-wider">
                          {time} schedule
                        </span>

                        {spots.map((spot, idx) => (
                          <div
                            key={idx}
                            className="p-5 bg-white/50 hover:bg-white rounded-2xl border border-white/50 shadow-sm transition-all flex flex-col md:flex-row gap-5"
                          >
                            {/* Spot Image Preview */}
                            <div className="md:w-36 md:h-24 w-full h-40 shrink-0 overflow-hidden rounded-xl border border-outline-variant/10 shadow-inner relative group-hover:shadow-md transition-shadow">
                              <DynamicSpotImage
                                query={`${spot.name} ${itinerary.destination}`}
                                alt={spot.name}
                                fallbackSrc={getAttractionPhoto(spot)}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            </div>

                            <div className="flex-grow space-y-2">
                              <div className="flex justify-between items-start gap-2">
                                <h4 className="text-sm font-bold text-primary">{spot.name}</h4>
                                <span className="px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-[9px] font-bold">
                                  {spot.category}
                                </span>
                              </div>
                              <p className="text-xs text-on-surface-variant leading-relaxed">
                                {spot.description}
                              </p>

                              <div className="flex flex-wrap gap-2 pt-1">
                                {spot.bestTime && (
                                  <span className="px-2 py-0.5 bg-surface-container rounded-full text-[9px] text-on-surface-variant flex items-center gap-1">
                                    ⏱️ {spot.bestTime}
                                  </span>
                                )}
                                {spot.pricing && (
                                  <span className="px-2 py-0.5 bg-surface-container rounded-full text-[9px] text-on-surface-variant flex items-center gap-1">
                                    💵 {spot.pricing}
                                  </span>
                                )}
                                {spot.etiquette && (
                                  <span className="px-2 py-0.5 bg-secondary-fixed text-on-secondary-container rounded-full text-[9px] font-semibold">
                                    💡 {spot.etiquette}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {activeTab === "story" && (
            <div className="bg-white/50 border border-white/50 rounded-2xl p-6 shadow-sm space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
                  <BookOpen className="w-4.5 h-4.5 text-secondary-container" /> Narrative History &amp; Legends
                </h3>
                {/* Persona switch */}
                <select
                  value={persona}
                  onChange={(e) => setPersona(e.target.value as any)}
                  className="bg-white/70 border border-outline-variant/30 text-[10px] font-bold py-1 px-2.5 rounded-lg text-primary"
                >
                  {Object.values(CulturePersona).map((p) => (
                    <option key={p} value={p}>
                      Persona: {p}
                    </option>
                  ))}
                </select>
              </div>

              {loadingStory ? (
                <div className="text-center py-10 text-xs text-outline animate-pulse">
                  Gemini is channels cultural history...
                </div>
              ) : (
                <div className="text-xs leading-relaxed text-on-surface-variant space-y-3 prose">
                  {story.split("\n").map((para, idx) => (
                    <p key={idx}>{para}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "gems" && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
                  <Sparkles className="w-4.5 h-4.5 text-secondary-container" /> Hidden Gems Engine Recommendations
                </h3>
                <select
                  value={persona}
                  onChange={(e) => setPersona(e.target.value as any)}
                  className="bg-white/70 border border-outline-variant/30 text-[10px] font-bold py-1 px-2.5 rounded-lg text-primary"
                >
                  {Object.values(CulturePersona).map((p) => (
                    <option key={p} value={p}>
                      Persona: {p}
                    </option>
                  ))}
                </select>
              </div>

              {loadingGems ? (
                <div className="text-center py-10 text-xs text-outline animate-pulse">
                  Querying neighborhood secrets...
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {gems.map((gem, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-white/50 border border-white/50 rounded-2xl shadow-sm flex flex-col gap-2 relative overflow-hidden"
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="text-xs font-bold text-primary">{gem.name}</h4>
                        <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full text-[8px] font-bold">
                          {gem.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-on-surface-variant leading-relaxed">
                        {gem.description}
                      </p>
                      {gem.insiderTip && (
                        <div className="mt-2 p-2 bg-secondary-fixed/30 border border-secondary/10 rounded-xl text-[10px] text-on-secondary-container italic">
                          💡 <strong>Insider Tip:</strong> {gem.insiderTip}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "food" && (
            <div className="bg-white/50 border border-white/50 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
                <Coffee className="w-4.5 h-4.5 text-secondary-container" /> Local Delicacies &amp; Etiquette Guide
              </h3>

              {loadingFood ? (
                <div className="text-center py-10 text-xs text-outline animate-pulse">
                  Compiling culinary hotspots...
                </div>
              ) : (
                foodGuide && (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      <h4 className="text-xs font-bold text-primary uppercase tracking-wider">Traditional Delicacies</h4>
                      <div className="grid sm:grid-cols-2 gap-4">
                        {foodGuide.specialties?.map((spec: any, i: number) => (
                          <div key={i} className="p-3 bg-white/40 border border-outline-variant/10 rounded-xl space-y-1">
                            <div className="flex justify-between text-xs font-bold text-on-surface">
                              <span>{spec.name}</span>
                              <span className="text-[9px] px-1.5 py-0.5 bg-secondary-fixed rounded">{spec.streetFoodOrRestaurant}</span>
                            </div>
                            <p className="text-[10px] text-on-surface-variant leading-relaxed">{spec.description}</p>
                            <span className="text-[9px] text-secondary font-bold block">Approx Price: {spec.approxPrice}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-4 bg-primary-fixed/20 border border-primary/10 rounded-xl space-y-1.5">
                      <h4 className="text-xs font-bold text-primary uppercase tracking-wider">Vegetarian &amp; Vegan Advice</h4>
                      <p className="text-[11px] text-on-surface-variant leading-relaxed">{foodGuide.vegetarianVeganAdvice}</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="text-xs font-bold text-primary uppercase tracking-wider">Dining Etiquette &amp; Customs</h4>
                      <ul className="list-disc list-inside text-[11px] text-on-surface-variant space-y-1">
                        {foodGuide.diningEtiquette?.map((et: string, i: number) => (
                          <li key={i}>{et}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )
              )}
            </div>
          )}

          {activeTab === "pulse" && (
            <div className="space-y-4">
              <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
                <FlameKindling className="w-4.5 h-4.5 text-secondary-container" /> Local Pulse Traditional Festivals
              </h3>

              {loadingPulse ? (
                <div className="text-center py-10 text-xs text-outline animate-pulse">
                  Querying calendar events...
                </div>
              ) : (
                <div className="space-y-4">
                  {pulseEvents.map((evt, idx) => (
                    <div
                      key={idx}
                      className="p-5 bg-white/50 border border-white/50 rounded-2xl shadow-sm flex flex-col md:flex-row gap-5 relative overflow-hidden"
                    >
                      <div className="md:w-1/4 shrink-0 bg-secondary-fixed/40 rounded-xl p-3 flex flex-col justify-center items-center text-center">
                        <span className="text-[9px] font-bold text-outline tracking-wider uppercase">APPROX SEASON</span>
                        <span className="text-xs font-bold text-secondary mt-1">{evt.date}</span>
                      </div>
                      <div className="flex-grow space-y-2">
                        <h4 className="text-xs font-bold text-primary">{evt.title}</h4>
                        <p className="text-[11px] text-on-surface-variant leading-relaxed">{evt.description}</p>
                        <div className="p-2.5 bg-white/40 border border-outline-variant/10 rounded-xl text-[10px] text-on-surface-variant">
                          <strong>Cultural Relevance:</strong> {evt.culturalContext}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "connect" && (
            <div className="space-y-4">
              <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
                <Luggage className="w-4.5 h-4.5 text-secondary-container" /> Local Connect Experience Cards
              </h3>

              {loadingExperiences ? (
                <div className="text-center py-10 text-xs text-outline animate-pulse">
                  Sourcing local communities...
                </div>
              ) : (
                <div className="grid sm:grid-cols-3 gap-4">
                  {experiences.map((exp, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white/50 border border-white/50 rounded-2xl shadow-sm flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <h4 className="text-xs font-bold text-primary">{exp.title}</h4>
                        <p className="text-[10px] text-on-surface-variant leading-relaxed">{exp.description}</p>
                      </div>
                      <div className="pt-3 mt-3 border-t border-outline-variant/10 space-y-2">
                        <div className="flex justify-between items-center text-[9px] font-semibold text-outline">
                          <span>Host: {exp.hostName}</span>
                          <span className="text-primary font-bold">{exp.price}</span>
                        </div>
                        <button className="w-full py-2 bg-primary/10 text-primary hover:bg-primary hover:text-on-primary transition-all text-[9px] font-bold rounded-lg uppercase">
                          {exp.contactPlaceholder || "Inquire Experience"}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right side widgets (Span 4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          {/* Interactive Google Map */}
          <div className="p-5 bg-white/50 border border-white/50 rounded-2xl shadow-sm flex flex-col gap-3">
            <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
              <MapIcon className="w-4 h-4 text-secondary-container" /> Interactive Cultural Map
            </h3>
            <GoogleItineraryMap
              attractions={dayAttractions}
              selectedPin={selectedPin}
              onSelectPin={setSelectedPin}
              activeDay={activeDay}
              destination={itinerary.destination}
            />
          </div>

          {/* Budget split using recharts */}
          <div className="p-5 bg-white/50 border border-white/50 rounded-2xl shadow-sm space-y-3">
            <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
              <TrendingUp className="w-4 h-4 text-secondary-container" /> AI Budget Split
            </h3>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={60}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value}`} contentStyle={{ fontSize: "10px" }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-1.5">
              {chartData.map((entry, index) => (
                <div key={index} className="flex justify-between text-[10px] items-center">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-on-surface-variant font-medium">{entry.name}</span>
                  </div>
                  <span className="font-bold text-primary">${entry.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Smart Weather Adaptation */}
          <div className="p-5 bg-white/50 border border-white/50 rounded-2xl shadow-sm space-y-3">
            <h3 className="font-bold text-primary flex items-center gap-2 text-sm">
              <CloudRain className="w-4 h-4 text-secondary-container" /> Weather Adaptation
            </h3>
            <p className="text-[10px] text-on-surface-variant leading-relaxed">
              Is the sky threatening? Let Gemini swap outdoor hikes for high-value indoor workshops instantly.
            </p>

            <div className="flex gap-2">
              <select
                value={weatherInput}
                onChange={(e) => setWeatherInput(e.target.value)}
                className="flex-grow bg-white/70 border border-outline-variant/30 text-xs py-1.5 px-2.5 rounded-xl text-primary outline-none"
              >
                <option value="Heavy Rain">🌧️ Heavy Rain</option>
                <option value="Scorching Heatwave">☀️ Scorching Heatwave</option>
                <option value="Winter Blizzard">❄️ Winter Blizzard</option>
                <option value="Thick Fog">🌫️ Thick Fog</option>
              </select>
              <button
                onClick={handleWeatherAdjust}
                disabled={loadingWeather}
                className="bg-primary text-on-primary px-3.5 py-1.5 rounded-xl text-[10px] font-bold shadow-md hover:bg-primary-container shrink-0"
              >
                {loadingWeather ? "Adjusting..." : "Adjust"}
              </button>
            </div>

            {weatherAdjustments.length > 0 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-2 mt-3 pt-3 border-t border-outline-variant/10"
              >
                {weatherAdjustments.map((item: any, idx: number) => (
                  <div key={idx} className="p-2.5 bg-white/55 border border-outline-variant/10 rounded-xl space-y-1">
                    <div className="text-[10px] text-outline line-through">
                      Original: {item.originalActivityName}
                    </div>
                    <div className="text-[10px] font-bold text-primary">
                      ✨ New Alternative: {item.weatherFriendlyAlternative}
                    </div>
                    <p className="text-[9px] text-on-surface-variant leading-tight">
                      {item.whyItsWonderful}
                    </p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          {/* Quick lists: packing lists, safety tips */}
          <div className="p-5 bg-white/50 border border-white/50 rounded-2xl shadow-sm space-y-4">
            <h3 className="font-bold text-primary flex items-center gap-1.5 text-sm">
              <Luggage className="w-4 h-4 text-secondary-container" /> Smart Preparations
            </h3>

            <div className="space-y-2">
              <span className="text-[9px] font-extrabold text-outline uppercase tracking-wider block">Packing suggestions</span>
              <ul className="text-[10px] text-on-surface-variant list-disc list-inside space-y-1">
                {itinerary.packingSuggestions?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-2 pt-2 border-t border-outline-variant/10">
              <span className="text-[9px] font-extrabold text-outline uppercase tracking-wider block">Safety guidelines</span>
              <ul className="text-[10px] text-on-surface-variant list-disc list-inside space-y-1">
                {itinerary.safetyAdvice?.map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
