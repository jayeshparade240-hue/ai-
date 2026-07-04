import { useState } from "react";
import { Compass, Sparkles, MapPin, Calendar, Users, Heart, ArrowRight, ArrowLeft, Loader2, DollarSign } from "lucide-react";
import { CulturePersona } from "../types";
import { motion } from "motion/react";

interface TripPlannerProps {
  onGenerate: (payload: any) => void;
  loading: boolean;
}

const INTERESTS = [
  { id: "History", label: "Ancient History & Temples" },
  { id: "Food", label: "Street Food & Local Cuisines" },
  { id: "Photography", label: "Vantage Points & Photography" },
  { id: "Adventure", label: "Outdoors & Hiking Trails" },
  { id: "Nature", label: "Scenic Parks & Quiet Nature" },
  { id: "Shopping", label: "Local Artisanal Shopping" },
  { id: "Nightlife", label: "Hidden Speakeasies & Jazz Bars" },
];

const PERSONAS = [
  { id: CulturePersona.LocalFriend, desc: "Recommends quiet alleys, slang, and cash hacks" },
  { id: CulturePersona.Historian, desc: "Explains architecture dynasties, battles, and relics" },
  { id: CulturePersona.Storyteller, desc: "Shares local folklore, mythology, and ghosts" },
  { id: CulturePersona.FoodExpert, desc: "Points out street food secrets and vegan options" },
  { id: CulturePersona.Photographer, desc: "Gives sunrise angles and prime composition tips" },
];

export default function TripPlanner({ onGenerate, loading }: TripPlannerProps) {
  const [step, setStep] = useState(1);
  const [destination, setDestination] = useState("Kyoto, Japan");
  const [daysCount, setDaysCount] = useState(3);
  const [budget, setBudget] = useState(1200);
  const [style, setStyle] = useState<"Solo" | "Couple" | "Family" | "Friends">("Couple");
  const [interests, setInterests] = useState<string[]>(["History", "Food"]);
  const [persona, setPersona] = useState<CulturePersona>(CulturePersona.LocalFriend);

  const toggleInterest = (id: string) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleFormSubmit = () => {
    onGenerate({
      destination,
      daysCount,
      budget,
      style,
      interests,
      persona,
    });
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-6 bg-white/70 border border-white/40 backdrop-blur-md rounded-3xl shadow-xl flex flex-col relative overflow-hidden">
      {/* Header */}
      <div className="mb-6 flex justify-between items-end">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-primary flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-secondary-container" /> Design Your Journey
          </h2>
          <p className="text-xs text-on-surface-variant">Let our backend Gemini AI engine synthesize a custom cultural roadmap</p>
        </div>
        <span className="text-xs font-bold text-secondary">Step {step} of 4</span>
      </div>

      {/* Progress bar */}
      <div className="w-full bg-surface-dim h-1.5 rounded-full mb-8 overflow-hidden">
        <div
          className="h-full bg-primary transition-all duration-300"
          style={{ width: `${(step / 4) * 100}%` }}
        />
      </div>

      {/* Form Content */}
      <div className="min-h-[250px]">
        {/* Step 1: Destination */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-2">
              <MapPin className="w-4 h-4 text-secondary" /> Where do you want to go?
            </div>
            <div>
              <label className="block text-[10px] font-bold text-on-surface-variant mb-1 ml-1">
                DESTINATION CITY OR COUNTRY
              </label>
              <input
                type="text"
                required
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Kyoto, Japan or Santorini, Greece"
                className="w-full bg-white/40 border border-outline-variant/30 rounded-2xl py-3 px-4 text-sm focus:border-primary outline-none transition-all placeholder:text-outline/40"
              />
            </div>
            <div>
              <span className="text-[10px] font-bold text-on-surface-variant ml-1 block mb-2">SUGGESTIONS</span>
              <div className="flex flex-wrap gap-2">
                {["Kyoto, Japan", "Santorini, Greece", "Amalfi Coast, Italy", "Rome, Italy"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setDestination(s)}
                    className={`px-3.5 py-1.5 text-xs rounded-full border transition-all ${
                      destination === s
                        ? "bg-primary text-on-primary border-primary"
                        : "bg-white/40 hover:bg-white text-on-surface border-outline-variant/30"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 2: Duration & Budget */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-2">
                <Calendar className="w-4 h-4 text-secondary" /> Duration &amp; Pacing
              </div>
              <div>
                <label className="block text-[10px] font-bold text-on-surface-variant mb-1 ml-1">
                  NUMBER OF DAYS (1-7)
                </label>
                <div className="flex items-center gap-3">
                  {[1, 2, 3, 4, 5, 6, 7].map((num) => (
                    <button
                      key={num}
                      onClick={() => setDaysCount(num)}
                      className={`w-9 h-9 rounded-full font-bold text-xs flex items-center justify-center transition-all ${
                        daysCount === num
                          ? "bg-primary text-on-primary"
                          : "bg-white/40 hover:bg-white text-on-surface border border-outline-variant/30"
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-2">
                <DollarSign className="w-4 h-4 text-secondary" /> Budget (Per Person)
              </div>
              <div>
                <div className="flex justify-between items-center text-[10px] font-bold text-on-surface-variant mb-2 px-1">
                  <span>SLIDE TO SPECIFY BUDGET</span>
                  <span className="text-primary text-xs font-extrabold">${budget.toLocaleString()} USD</span>
                </div>
                <input
                  type="range"
                  min={300}
                  max={5000}
                  step={100}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value))}
                  className="w-full accent-primary bg-surface-dim h-1.5 rounded-full outline-none"
                />
                <div className="flex justify-between text-[9px] text-outline mt-1 px-1 font-semibold">
                  <span>Backpacker ($300)</span>
                  <span>Moderate ($2,000)</span>
                  <span>Luxury ($5,000)</span>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Travel Style & Interests */}
        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-3">
                <Users className="w-4 h-4 text-secondary" /> Travel Style
              </div>
              <div className="grid grid-cols-4 gap-3">
                {["Solo", "Couple", "Family", "Friends"].map((s) => (
                  <button
                    key={s}
                    onClick={() => setStyle(s as any)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      style === s
                        ? "bg-primary-fixed border-primary text-primary font-bold shadow-sm"
                        : "bg-white/40 hover:bg-white border-outline-variant/30 text-on-surface-variant text-xs font-semibold"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-3">
                <Heart className="w-4 h-4 text-secondary" /> Cultural Interests
              </div>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => toggleInterest(item.id)}
                    className={`px-3.5 py-1.5 rounded-full border text-xs transition-all ${
                      interests.includes(item.id)
                        ? "bg-secondary-fixed text-on-secondary-container border-secondary/30 font-bold"
                        : "bg-white/40 hover:bg-white text-on-surface-variant border-outline-variant/30"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 4: AI Personas */}
        {step === 4 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-primary mb-1">
              <Sparkles className="w-4 h-4 text-secondary" /> Select Your AI Persona Mode
            </div>
            <p className="text-[10px] text-on-surface-variant leading-relaxed">
              Our switchable culture personas completely rewrite details, tips, food guides, and secret spots through a specialized lens.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PERSONAS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPersona(p.id)}
                  className={`p-3 rounded-2xl border text-left transition-all flex flex-col gap-1 ${
                    persona === p.id
                      ? "bg-primary-fixed border-primary shadow-sm"
                      : "bg-white/40 hover:bg-white border-outline-variant/30"
                  }`}
                >
                  <span className={`text-xs font-bold ${persona === p.id ? "text-primary" : "text-on-surface"}`}>
                    {p.id}
                  </span>
                  <span className="text-[10px] text-on-surface-variant leading-tight">{p.desc}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* Bottom controls */}
      <div className="mt-8 pt-4 border-t border-outline-variant/10 flex justify-between items-center">
        <button
          onClick={handleBack}
          className={`flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold hover:bg-black/5 text-on-surface-variant ${
            step === 1 ? "invisible" : ""
          }`}
        >
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        {step < 4 ? (
          <button
            onClick={handleNext}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-primary text-on-primary font-bold text-xs rounded-xl hover:bg-primary-container shadow-md"
          >
            Continue <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleFormSubmit}
            disabled={loading}
            className="flex items-center gap-1.5 px-6 py-2.5 bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold text-xs rounded-xl shadow-lg shadow-primary/10 hover:shadow-xl transition-all"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Cooking Roadmap...
              </>
            ) : (
              <>
                Generate Itinerary <Sparkles className="w-4 h-4" />
              </>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
