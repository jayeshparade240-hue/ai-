import { motion } from "motion/react";
import { Compass, Sparkles, Map, Globe, User, BookOpen, Star, HelpCircle } from "lucide-react";

interface LandingPageProps {
  onStartExploring: () => void;
  onLogin: () => void;
}

const features = [
  {
    icon: Compass,
    title: "Hyper-Personalized Discovery",
    desc: "Tell us what you love—architecture, street food, quiet museums—and we'll uncover destinations that match your exact interests.",
  },
  {
    icon: Sparkles,
    title: "AI Itinerary Generation",
    desc: "Get day-by-day plans optimized for travel time, local opening hours, and pacing. Adjust on the fly with custom AI prompts.",
  },
  {
    icon: Globe,
    title: "Deep Cultural Context",
    desc: "Understand local customs, dining etiquette, vegan/vegetarian advice, and learn essential phrases to navigate unfamiliar settings.",
  },
];

const popularDestinations = [
  {
    name: "Kyoto, Japan",
    img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&q=80&w=600",
    description: "Centuries of temples, sublime gardens, and deep-seated traditions.",
  },
  {
    name: "Santorini, Greece",
    img: "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?auto=format&fit=crop&q=80&w=600",
    description: "Cliffside white-washed villages and ancient Aegean sunset storytelling.",
  },
  {
    name: "Amalfi Coast, Italy",
    img: "https://images.unsplash.com/photo-1533900298318-6b8da08a523e?auto=format&fit=crop&q=80&w=600",
    description: "Scenic coastal routes, lemon groves, and authentic Mediterranean tastes.",
  },
];

const testimonials = [
  {
    quote: "This is not another booking engine. CultureCompass actually explained the ritual background of Kyoto temples, turning a sightseeing tour into a deeply spiritual memory.",
    author: "Elena Rostova",
    role: "Solo Traveler",
  },
  {
    quote: "The switchable AI personas are genius. In Kyoto, the 'Food Expert' mode led us to street food stalls we would have otherwise walked right past, complete with cash-only tips!",
    author: "Daniel & Maya",
    role: "Culinary Explorers",
  },
];

export default function LandingPage({ onStartExploring, onLogin }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative Radial Gradients */}
      <div className="absolute inset-0 pointer-events-none z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[50vw] h-[50vw] rounded-full bg-primary-fixed-dim/20 blur-[100px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-secondary-fixed/30 blur-[120px]" />
      </div>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 bg-white/70 backdrop-blur-md border-b border-white/10 shadow-xl shadow-primary/5 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center h-16">
          <div className="flex items-center gap-2">
            <Compass className="w-8 h-8 text-primary" />
            <span className="font-bold text-xl text-primary tracking-tight">CultureCompass AI</span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={onLogin}
              className="px-5 py-2 text-sm font-semibold text-primary hover:bg-primary/5 rounded-full transition-all"
            >
              Login
            </button>
            <button
              onClick={onStartExploring}
              className="px-5 py-2 text-sm font-semibold bg-primary text-on-primary rounded-full hover:bg-primary-container hover:shadow-lg hover:shadow-primary/10 transition-all flex items-center gap-1"
            >
              <Sparkles className="w-4 h-4" /> Start Exploring
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 max-w-7xl mx-auto w-full z-10 flex-grow grid lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary-fixed/40 border border-secondary/20 text-on-secondary-container font-medium text-xs">
            <Sparkles className="w-3.5 h-3.5 text-secondary" /> Powered by Google Gemini AI
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-primary leading-tight">
            Explore the World <br />
            with <span className="bg-gradient-to-r from-primary to-secondary-container bg-clip-text text-transparent">AI</span>
          </h1>
          <p className="text-base sm:text-lg text-on-surface-variant max-w-2xl mx-auto lg:mx-0">
            Discover hidden gems, experience local culture, and create personalized trips powered by Google Gemini. Not a booking site—a premium travel advisor for cultural discovery.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4 justify-center lg:justify-start">
            <button
              onClick={onStartExploring}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-primary to-primary-container text-on-primary font-bold shadow-lg shadow-primary/15 hover:shadow-xl transition-all flex items-center justify-center gap-2 transform hover:-translate-y-0.5"
            >
              Start Exploring <Compass className="w-5 h-5 animate-pulse" />
            </button>
            <button
              onClick={onLogin}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl border-2 border-primary/20 text-primary hover:bg-primary/5 transition-all font-bold"
            >
              Login / Sign Up
            </button>
          </div>
        </div>

        {/* Floating Card UI Mock */}
        <div className="lg:col-span-5 relative flex justify-center">
          <div className="relative w-full max-w-md aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl shadow-primary/10 border border-white/20 transform rotate-[-1deg] transition-transform hover:rotate-0 duration-500">
            <img
              src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=800"
              alt="Santorini Scenic sunset"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-6">
              <h3 className="text-xl font-bold text-white">Santorini Sunset caldera</h3>
              <p className="text-xs text-white/80 mt-1 flex items-center gap-1">
                <Star className="w-3 h-3 text-secondary-container fill-secondary-container" /> 98% Culture &amp; Landscape Match
              </p>
            </div>

            {/* floating tip card */}
            <div className="absolute top-6 -right-4 bg-white/70 backdrop-blur-md rounded-2xl p-4 shadow-lg border border-white/40 max-w-[220px]">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-full bg-secondary-container/20 text-secondary-container flex items-center justify-center shrink-0">
                  <Star className="w-4 h-4 fill-secondary-container" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-primary">Local Gem found</h4>
                  <p className="text-[10px] text-on-surface-variant mt-0.5">Family-owned seaside taverna serving fresh catch since 1974.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="py-20 bg-surface-container-low/50 border-y border-outline-variant/10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary">Intelligent Travel Design</h2>
            <p className="text-on-surface-variant max-w-2xl mx-auto mt-2 text-sm">
              We go beyond tourist templates. Our Gemini integration generates travel maps and authentic culinary insights.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <div
                  key={index}
                  className="bg-white/40 backdrop-blur-md p-6 rounded-2xl border border-white/50 hover:shadow-lg transition-all"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center text-primary mb-5 shadow-inner">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-on-surface mb-2">{feat.title}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-primary">How It Works</h2>
          <p className="text-sm text-on-surface-variant">Three steps to your bespoke cultural voyage</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 text-center relative">
          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center mx-auto text-lg border border-primary/20">
              1
            </div>
            <h3 className="font-bold text-on-surface text-base">Select Your Vibe</h3>
            <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
              Choose your budget, style (solo, couple, friends), and specific cultural interests like photography or history.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center mx-auto text-lg border border-primary/20">
              2
            </div>
            <h3 className="font-bold text-on-surface text-base">Gemini Magic</h3>
            <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
              Our backend Gemini engine compiles a high-density, rich cultural itinerary containing local secrets and culinary maps.
            </p>
          </div>

          <div className="space-y-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center mx-auto text-lg border border-primary/20">
              3
            </div>
            <h3 className="font-bold text-on-surface text-base">Save &amp; Track</h3>
            <p className="text-xs text-on-surface-variant max-w-xs mx-auto">
              Securely save your itineraries to Firestore, post travel notes in your journal, and converse with the AI travel companion.
            </p>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-20 bg-surface-container-low/30 border-t border-outline-variant/10 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary">Popular Destinations</h2>
            <p className="text-sm text-on-surface-variant">Top cultural capitals mapped and explained</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {popularDestinations.map((dest, i) => (
              <div
                key={i}
                className="group rounded-2xl overflow-hidden bg-white/40 border border-white/50 shadow-sm hover:shadow-lg transition-all"
              >
                <div className="h-48 overflow-hidden relative">
                  <img
                    src={dest.img}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-white/80 backdrop-blur-sm rounded-full py-1 px-3 text-[10px] font-bold text-primary flex items-center gap-1 border border-white/40">
                    <Star className="w-3 h-3 text-secondary-container fill-secondary-container" /> Premium
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-base text-primary mb-1">{dest.name}</h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">{dest.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-primary">What Cultured Travelers Say</h2>
          <p className="text-sm text-on-surface-variant">Hear from those who wander with high cultural curiosity</p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {testimonials.map((test, index) => (
            <div
              key={index}
              className="bg-white/40 border border-white/50 backdrop-blur-md rounded-2xl p-6 relative shadow-sm"
            >
              <p className="text-xs italic text-on-surface-variant leading-relaxed mb-4">
                "{test.quote}"
              </p>
              <div>
                <h4 className="text-xs font-bold text-primary">{test.author}</h4>
                <p className="text-[10px] text-outline mt-0.5">{test.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full mt-auto bg-surface-container-low border-t border-outline-variant/10 py-8 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-on-surface-variant">
          <div className="flex items-center gap-1.5 font-bold text-primary text-sm">
            <Compass className="w-5 h-5 text-primary" /> CultureCompass AI
          </div>
          <div className="flex flex-wrap justify-center gap-6">
            <a href="#" className="hover:text-primary transition-colors hover:underline">Destinations</a>
            <a href="#" className="hover:text-primary transition-colors hover:underline">Itineraries</a>
            <a href="#" className="hover:text-primary transition-colors hover:underline">Privacy Policy</a>
          </div>
          <p>© 2026 CultureCompass AI. Explore the world intelligently.</p>
        </div>
      </footer>
    </div>
  );
}
