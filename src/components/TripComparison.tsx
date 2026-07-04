import React, { useState, useEffect } from "react";
import { ItineraryData } from "../types";
import { getAttractionPhoto } from "../utils/imageMapper";
import DynamicSpotImage from "./DynamicSpotImage";
import {
  ArrowLeftRight,
  Compass,
  DollarSign,
  Calendar,
  Briefcase,
  Layers,
  MapPin,
  TrendingUp,
  Tag,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface TripComparisonProps {
  itineraries: ItineraryData[];
  onSelectItinerary: (itinerary: ItineraryData) => void;
}

export default function TripComparison({ itineraries, onSelectItinerary }: TripComparisonProps) {
  const [tripAId, setTripAId] = useState<string>("");
  const [tripBId, setTripBId] = useState<string>("");

  // Auto-select first two itineraries when they load
  useEffect(() => {
    if (itineraries.length >= 2) {
      if (!tripAId || !itineraries.some(it => it.id === tripAId)) {
        setTripAId(itineraries[0].id || "");
      }
      if (!tripBId || !itineraries.some(it => it.id === tripBId) || tripBId === (itineraries[0].id || "")) {
        setTripBId(itineraries[1].id || "");
      }
    } else if (itineraries.length === 1) {
      setTripAId(itineraries[0].id || "");
      setTripBId("");
    }
  }, [itineraries]);

  if (itineraries.length < 2) {
    return (
      <div className="p-6 bg-white/40 border border-white/50 rounded-3xl shadow-sm text-center space-y-3">
        <ArrowLeftRight className="w-8 h-8 text-outline mx-auto opacity-45" />
        <h4 className="text-sm font-bold text-on-surface-variant">Trip Comparison Tool Locked</h4>
        <p className="text-xs text-outline max-w-sm mx-auto leading-relaxed">
          You need at least **two** saved itineraries in your account to utilize the side-by-side comparison view. Go design another trip to unlock this feature!
        </p>
      </div>
    );
  }

  const tripA = itineraries.find((it) => it.id === tripAId);
  const tripB = itineraries.find((it) => it.id === tripBId);

  // Helper to calculate total budget
  const getSumBudget = (it?: ItineraryData) => {
    if (!it || !it.budgetBreakdown) return 0;
    const { hotel, food, transport, activities, emergency } = it.budgetBreakdown;
    return (hotel || 0) + (food || 0) + (transport || 0) + (activities || 0) + (emergency || 0);
  };

  // Helper to count total attractions
  const getAttractionCount = (it?: ItineraryData) => {
    if (!it || !it.days) return 0;
    return it.days.reduce((acc, day) => {
      return acc + (day.morning?.length || 0) + (day.afternoon?.length || 0) + (day.evening?.length || 0);
    }, 0);
  };

  const budgetA = getSumBudget(tripA);
  const budgetB = getSumBudget(tripB);
  const countA = getAttractionCount(tripA);
  const countB = getAttractionCount(tripB);

  return (
    <div className="p-6 bg-white/40 border border-white/50 rounded-3xl shadow-sm space-y-6">
      {/* Header and Selectors */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h3 className="font-bold text-base text-primary flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-secondary-container" /> Side-by-Side Trip Comparison
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Compare budgets, interests, styles, and full daily themes at a glance.
          </p>
        </div>

        {/* Dropdown Selectors */}
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="flex-1 md:w-56">
            <label className="block text-[9px] font-bold text-outline uppercase tracking-wider mb-1">
              Trip Roadmap A
            </label>
            <select
              value={tripAId}
              onChange={(e) => setTripAId(e.target.value)}
              className="w-full text-xs font-semibold bg-white border border-outline-variant/30 rounded-xl px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-primary/25 shadow-sm"
            >
              {itineraries.map((it) => (
                <option key={it.id} value={it.id} disabled={it.id === tripBId}>
                  {it.destination} ({it.daysCount} Days)
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 md:w-56">
            <label className="block text-[9px] font-bold text-outline uppercase tracking-wider mb-1">
              Trip Roadmap B
            </label>
            <select
              value={tripBId}
              onChange={(e) => setTripBId(e.target.value)}
              className="w-full text-xs font-semibold bg-white border border-outline-variant/30 rounded-xl px-3 py-2 text-primary focus:outline-none focus:ring-2 focus:ring-primary/25 shadow-sm"
            >
              {itineraries.map((it) => (
                <option key={it.id} value={it.id} disabled={it.id === tripAId}>
                  {it.destination} ({it.daysCount} Days)
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tripA && tripB ? (
          <motion.div
            key={`${tripAId}-${tripBId}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Split Comparison Cards */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Trip A Quick Header Card */}
              <div className="relative rounded-2xl overflow-hidden bg-white/70 border border-white/60 shadow-sm p-4 flex flex-col justify-between min-h-[140px]">
                <div className="flex gap-4">
                  <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-outline-variant/20 shadow-inner">
                    <DynamicSpotImage
                      query={tripA.destination}
                      alt={tripA.destination}
                      fallbackSrc={getAttractionPhoto({
                        name: tripA.destination,
                        description: "",
                        address: "",
                        category: "Hidden Gem",
                        lat: 0,
                        lng: 0,
                      })}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 bg-primary/10 text-primary text-[8px] font-extrabold uppercase tracking-wider rounded-full">
                      ROADMAP A
                    </span>
                    <h4 className="font-extrabold text-sm text-primary flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-amber-500" /> {tripA.destination}
                    </h4>
                    <p className="text-[10px] text-on-surface-variant font-semibold">
                      {tripA.daysCount} Days • {tripA.style} Style
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center pt-3 border-t border-outline-variant/10">
                  <span className="text-xs font-black text-primary">
                    Est: <span className="text-secondary-container">${budgetA.toLocaleString()}</span>
                  </span>
                  <button
                    onClick={() => onSelectItinerary(tripA)}
                    className="px-3 py-1 bg-primary text-on-primary font-bold text-[10px] rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1"
                  >
                    Explore Roadmap <Compass className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Trip B Quick Header Card */}
              <div className="relative rounded-2xl overflow-hidden bg-white/70 border border-white/60 shadow-sm p-4 flex flex-col justify-between min-h-[140px]">
                <div className="flex gap-4">
                  <div className="w-20 h-20 shrink-0 rounded-xl overflow-hidden border border-outline-variant/20 shadow-inner">
                    <DynamicSpotImage
                      query={tripB.destination}
                      alt={tripB.destination}
                      fallbackSrc={getAttractionPhoto({
                        name: tripB.destination,
                        description: "",
                        address: "",
                        category: "Hidden Gem",
                        lat: 0,
                        lng: 0,
                      })}
                    />
                  </div>
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 bg-secondary/10 text-secondary text-[8px] font-extrabold uppercase tracking-wider rounded-full">
                      ROADMAP B
                    </span>
                    <h4 className="font-extrabold text-sm text-secondary flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-amber-500" /> {tripB.destination}
                    </h4>
                    <p className="text-[10px] text-on-surface-variant font-semibold">
                      {tripB.daysCount} Days • {tripB.style} Style
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex justify-between items-center pt-3 border-t border-outline-variant/10">
                  <span className="text-xs font-black text-secondary">
                    Est: <span className="text-secondary-container">${budgetB.toLocaleString()}</span>
                  </span>
                  <button
                    onClick={() => onSelectItinerary(tripB)}
                    className="px-3 py-1 bg-secondary text-white font-bold text-[10px] rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-1"
                  >
                    Explore Roadmap <Compass className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>

            {/* Structured Comparison Table */}
            <div className="border border-outline-variant/15 rounded-2xl overflow-hidden bg-white/60 shadow-sm">
              {/* Header */}
              <div className="grid grid-cols-12 bg-slate-100/80 border-b border-outline-variant/15 p-3 text-[10px] font-bold text-outline uppercase tracking-wider">
                <div className="col-span-4 flex items-center gap-1">Comparison metric</div>
                <div className="col-span-4 text-left font-extrabold text-primary">{tripA.destination}</div>
                <div className="col-span-4 text-left font-extrabold text-secondary">{tripB.destination}</div>
              </div>

              {/* Rows */}
              <div className="divide-y divide-outline-variant/10 text-xs text-on-surface-variant">
                {/* Duration Row */}
                <div className="grid grid-cols-12 p-3 items-center">
                  <div className="col-span-4 font-bold flex items-center gap-1.5 text-primary">
                    <Calendar className="w-3.5 h-3.5 text-outline" /> Duration
                  </div>
                  <div className="col-span-4 font-semibold">
                    {tripA.daysCount} Days
                    {tripA.daysCount > tripB.daysCount && (
                      <span className="ml-2 text-[9px] font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                        Longer
                      </span>
                    )}
                  </div>
                  <div className="col-span-4 font-semibold">
                    {tripB.daysCount} Days
                    {tripB.daysCount > tripA.daysCount && (
                      <span className="ml-2 text-[9px] font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                        Longer
                      </span>
                    )}
                  </div>
                </div>

                {/* Style Row */}
                <div className="grid grid-cols-12 p-3 items-center">
                  <div className="col-span-4 font-bold flex items-center gap-1.5 text-primary">
                    <Briefcase className="w-3.5 h-3.5 text-outline" /> Style
                  </div>
                  <div className="col-span-4 font-semibold">{tripA.style} Style</div>
                  <div className="col-span-4 font-semibold">{tripB.style} Style</div>
                </div>

                {/* Interests Row */}
                <div className="grid grid-cols-12 p-3 items-start">
                  <div className="col-span-4 font-bold flex items-center gap-1.5 text-primary pt-1">
                    <Tag className="w-3.5 h-3.5 text-outline" /> Interests Focus
                  </div>
                  <div className="col-span-4 flex flex-wrap gap-1.5">
                    {tripA.interests.map((interest, i) => (
                      <span key={i} className="text-[9px] font-bold bg-primary/5 text-primary border border-primary/10 px-2 py-0.5 rounded-lg">
                        {interest}
                      </span>
                    ))}
                  </div>
                  <div className="col-span-4 flex flex-wrap gap-1.5">
                    {tripB.interests.map((interest, i) => (
                      <span key={i} className="text-[9px] font-bold bg-secondary/5 text-secondary border border-secondary/10 px-2 py-0.5 rounded-lg">
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Total Budget Row */}
                <div className="grid grid-cols-12 p-3 items-center">
                  <div className="col-span-4 font-bold flex items-center gap-1.5 text-primary">
                    <DollarSign className="w-3.5 h-3.5 text-outline" /> Total Budget
                  </div>
                  <div className="col-span-4 font-black text-sm text-primary">
                    ${budgetA.toLocaleString()}
                    {budgetA < budgetB && budgetA > 0 && (
                      <span className="ml-2 text-[9px] font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                        More Budget-friendly
                      </span>
                    )}
                  </div>
                  <div className="col-span-4 font-black text-sm text-secondary">
                    ${budgetB.toLocaleString()}
                    {budgetB < budgetA && budgetB > 0 && (
                      <span className="ml-2 text-[9px] font-extrabold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                        More Budget-friendly
                      </span>
                    )}
                  </div>
                </div>

                {/* Category Budgets with visual progress comparison bar */}
                {(["hotel", "food", "transport", "activities", "emergency"] as const).map((category) => {
                  const valA = tripA.budgetBreakdown?.[category] || 0;
                  const valB = tripB.budgetBreakdown?.[category] || 0;
                  const maxVal = Math.max(valA, valB, 1);

                  return (
                    <div key={category} className="grid grid-cols-12 p-3 items-center bg-slate-50/40">
                      <div className="col-span-4 font-semibold text-[11px] text-outline capitalize flex items-center gap-1.5 pl-4">
                        ↳ {category}
                      </div>
                      
                      <div className="col-span-4 space-y-1 pr-4">
                        <div className="flex justify-between font-bold text-[10px]">
                          <span>${valA.toLocaleString()}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all duration-500"
                            style={{ width: `${(valA / maxVal) * 100}%` }}
                          />
                        </div>
                      </div>

                      <div className="col-span-4 space-y-1 pr-4">
                        <div className="flex justify-between font-bold text-[10px]">
                          <span>${valB.toLocaleString()}</span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-secondary rounded-full transition-all duration-500"
                            style={{ width: `${(valB / maxVal) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {/* Total Spot Count Row */}
                <div className="grid grid-cols-12 p-3 items-center">
                  <div className="col-span-4 font-bold flex items-center gap-1.5 text-primary">
                    <Layers className="w-3.5 h-3.5 text-outline" /> Curated Spots
                  </div>
                  <div className="col-span-4 font-semibold">
                    {countA} Handpicked attractions
                  </div>
                  <div className="col-span-4 font-semibold">
                    {countB} Handpicked attractions
                  </div>
                </div>

                {/* Daily Themes Comparison Header */}
                <div className="grid grid-cols-12 bg-slate-100/50 p-2.5 text-[9px] font-bold text-outline uppercase tracking-wider">
                  <div className="col-span-12 flex items-center gap-1">Daily themes side-by-side comparison</div>
                </div>

                {/* Daily Themes Rows */}
                {Array.from({ length: Math.max(tripA.daysCount, tripB.daysCount) }).map((_, idx) => {
                  const dayA = tripA.days?.[idx];
                  const dayB = tripB.days?.[idx];

                  return (
                    <div key={idx} className="grid grid-cols-12 p-3 items-start hover:bg-slate-50/50">
                      <div className="col-span-4 font-bold text-primary flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-outline" /> Day {idx + 1} Theme
                      </div>
                      <div className="col-span-4 pr-3">
                        {dayA ? (
                          <div className="space-y-1">
                            <p className="font-bold text-primary leading-tight">{dayA.theme || "Curated Excursion"}</p>
                            <p className="text-[10px] text-on-surface-variant">
                              {dayA.morning?.length || 0}m, {dayA.afternoon?.length || 0}a, {dayA.evening?.length || 0}e activities
                            </p>
                          </div>
                        ) : (
                          <span className="text-outline italic text-[10px]">No Day {idx + 1} planned</span>
                        )}
                      </div>
                      <div className="col-span-4 pr-3">
                        {dayB ? (
                          <div className="space-y-1">
                            <p className="font-bold text-secondary leading-tight">{dayB.theme || "Curated Excursion"}</p>
                            <p className="text-[10px] text-on-surface-variant">
                              {dayB.morning?.length || 0}m, {dayB.afternoon?.length || 0}a, {dayB.evening?.length || 0}e activities
                            </p>
                          </div>
                        ) : (
                          <span className="text-outline italic text-[10px]">No Day {idx + 1} planned</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
