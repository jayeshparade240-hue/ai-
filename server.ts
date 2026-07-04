import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type, Schema } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini API client
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required. Please add it to your secrets/environment.");
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

// Helper to calculate coordinates dynamically based on destination to place pins near each other
function getCenterCoords(dest: string): { lat: number; lng: number } {
  const d = dest.toLowerCase();
  if (d.includes("kyoto")) return { lat: 35.0116, lng: 135.7681 };
  if (d.includes("tokyo")) return { lat: 35.6762, lng: 139.6503 };
  if (d.includes("rome")) return { lat: 41.9028, lng: 12.4964 };
  if (d.includes("paris")) return { lat: 48.8566, lng: 2.3522 };
  if (d.includes("amalfi")) return { lat: 40.6340, lng: 14.6027 };
  if (d.includes("swiss") || d.includes("alps")) return { lat: 46.8182, lng: 8.2275 };
  if (d.includes("santorini")) return { lat: 36.3932, lng: 25.4615 };
  if (d.includes("machu")) return { lat: -13.1631, lng: -72.5450 };
  if (d.includes("singapore")) return { lat: 1.3521, lng: 103.8198 };
  if (d.includes("bali")) return { lat: -8.4095, lng: 115.1889 };
  if (d.includes("new york")) return { lat: 40.7128, lng: -74.0060 };
  if (d.includes("london")) return { lat: 51.5074, lng: -0.1278 };
  // fallback random but consistent hash-based coordinate
  let hash = 0;
  for (let i = 0; i < dest.length; i++) {
    hash = dest.charCodeAt(i) + ((hash << 5) - hash);
  }
  const lat = 20.0 + (hash % 30);
  const lng = 10.0 + (hash % 100);
  return { lat, lng };
}

// 1. AI Trip Planner API
app.post("/api/generate-itinerary", async (req, res) => {
  try {
    const { destination, budget, daysCount, style, interests, persona } = req.body;
    const dest = destination || "Kyoto, Japan";
    const days = daysCount ? Math.min(Math.max(Number(daysCount), 1), 7) : 3;
    const bgt = budget || 1500;
    const stl = style || "Couple";
    const ints = Array.isArray(interests) ? interests.join(", ") : "Culture, Food";
    const person = persona || "Local Friend";

    const ai = getGemini();
    const coords = getCenterCoords(dest);

    const prompt = `You are "CultureCompass AI", a premium cultural travel assistant. 
Create a detailed, immersive, cultural-focused travel itinerary for "${dest}" for ${days} days.
Traveler Style: ${stl}
Budget: $${bgt} USD
Interests: ${ints}
AI Guide Persona framing this trip: ${person}

Generate a fully structured JSON response exactly matching this schema. Ensure you generate realistic lat/lng offsets within 0.05 degrees of the central coordinates (Latitude: ${coords.lat}, Longitude: ${coords.lng}) for each attraction so they can be plotted on a map.

Return the response inside a JSON block with the following fields:
1. "destination": string
2. "daysCount": number
3. "style": string
4. "interests": array of strings
5. "budgetBreakdown": object with { "hotel": number, "food": number, "transport": number, "activities": number, "emergency": number } summing to ${bgt}.
6. "days": array of objects, each with:
   - "dayNumber": number (1 to ${days})
   - "theme": string (e.g. "Historic Temples & Zen Gardens")
   - "morning": array of Attraction objects
   - "afternoon": array of Attraction objects
   - "evening": array of Attraction objects
7. "packingSuggestions": array of strings
8. "safetyAdvice": array of strings
9. "travelTips": array of strings

An Attraction object has fields:
- "name": string (the real name of the spot, restaurant, viewpoint, or museum)
- "description": string (captivating description highlighting cultural depth and local secrets)
- "address": string (approximate real address)
- "category": string, must be one of: "Attraction", "Restaurant", "Hotel", "Museum", "Temple", "Park", "Hidden Gem"
- "lat": number (e.g. ${coords.lat} + offset)
- "lng": number (e.g. ${coords.lng} + offset)
- "bestTime": string (e.g. "08:30 AM before the crowd")
- "pricing": string (e.g. "500 JPY" or "Free")
- "etiquette": string (custom cultural guidelines, e.g. "Take off shoes", "No loud talking", "Cash only")
- "imageKeyword": string (2-3 word English visual description of the spot or item, e.g., "shinto shrine", "ramen bowl", "eiffel tower", "cozy cafe", "bamboo forest")`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      }
    });

    const text = response.text || "{}";
    const data = JSON.parse(text);
    res.json({ success: true, data });
  } catch (error: any) {
    console.error("Itinerary generation error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 2. AI Cultural Storytelling (Story Mode) API
app.post("/api/cultural-story", async (req, res) => {
  try {
    const { destination, persona } = req.body;
    const dest = destination || "Kyoto, Japan";
    const person = persona || "Storyteller";

    const ai = getGemini();
    const prompt = `You are a premium AI cultural narrator in "${person}" mode. 
Write an immersive, deeply engaging cultural storytelling narrative for "${dest}".
It MUST NOT read like a dry Wikipedia page. 
Focus on:
1. The historical background, ancient dynasties or builders.
2. Fascinating architectural styles, structural secrets, or symbolism.
3. Immersive local legends, mythology, traditions, or ghost stories associated with the place.

Keep it vivid, passionate, and narrative-driven. Limit to around 500 words. Format with elegant HTML or markdown paragraphs.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ success: true, story: response.text });
  } catch (error: any) {
    console.error("Storytelling API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. Hidden Gems Engine API
app.post("/api/hidden-gems", async (req, res) => {
  try {
    const { destination, interests, persona } = req.body;
    const dest = destination || "Kyoto";
    const ints = interests || "general";
    const person = persona || "Local Friend";

    const ai = getGemini();
    const coords = getCenterCoords(dest);

    const prompt = `You are a savvy "${person}" who lives in "${dest}". 
Recommend 5 incredible, actual hidden gems in or near "${dest}" that correspond with "${ints}".
Avoid standard, highly commercial tourist spots (e.g. if Kyoto, avoid Fushimi Inari or Kinkaku-ji; suggest secret gardens, small neighborhood shrines, quiet viewpoints, or hidden cafes instead).

Format response as a JSON array of objects. Each object should have:
- "name": string
- "description": string (vivid explanation of why it is special and how to experience it)
- "address": string
- "lat": number (somewhere around ${coords.lat} with a slight offset)
- "lng": number (somewhere around ${coords.lng} with a slight offset)
- "category": string (e.g. "Viewpoint", "Cafe", "Street Food", "Art Gallery", "Sunset Spot", "Photography Location")
- "insiderTip": string (insider advice, best hours, or custom ritual)`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const gems = JSON.parse(response.text || "[]");
    res.json({ success: true, gems });
  } catch (error: any) {
    console.error("Hidden Gems API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Local Pulse (Seasonal Events) API
app.post("/api/local-pulse", async (req, res) => {
  try {
    const { destination } = req.body;
    const dest = destination || "Kyoto";

    const ai = getGemini();
    const prompt = `Identify 3-4 actual traditional, seasonal, or cultural events, festivals, night markets, temple illuminations, or street markets that happen dynamically in or around "${dest}". 
Explain the deep cultural context on WHY each matters to locals rather than just listing dates.

Format response as a JSON array of objects:
- "title": string (e.g. "Gion Matsuri" or "Hanami Illuminations")
- "description": string (event summary)
- "culturalContext": string (why it's celebrated, historical roots, specific local behaviors)
- "date": string (approximate season or calendar window, e.g., "July (All Month)" or "Late March to Early April")
- "location": string`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const events = JSON.parse(response.text || "[]");
    res.json({ success: true, events });
  } catch (error: any) {
    console.error("Local Pulse API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Local Connect (Experience Cards) API
app.post("/api/local-connect", async (req, res) => {
  try {
    const { destination } = req.body;
    const dest = destination || "Kyoto";

    const ai = getGemini();
    const prompt = `Recommend 3 highly immersive, community-based local traveler experiences in "${dest}" that feel authentic (e.g. home-cooked meal with a local family, craft workshop like pottery or weaving, guided storytelling walking tour with a local historian).

Format response as a JSON array of objects:
- "title": string (e.g., "Zen Meditation and Calligraphy with a Monk")
- "description": string (deep explanation of what travelers do)
- "hostName": string (e.g., "Master Kenji" or "Yuki-san")
- "price": string (approximate value, e.g., "$35 USD per person")
- "contactPlaceholder": string (funny or inviting mock booking text)`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const experiences = JSON.parse(response.text || "[]");
    res.json({ success: true, experiences });
  } catch (error: any) {
    console.error("Local Connect API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 6. Food Explorer API
app.post("/api/food-explorer", async (req, res) => {
  try {
    const { destination } = req.body;
    const dest = destination || "Kyoto";

    const ai = getGemini();
    const prompt = `Provide a comprehensive food guide for "${dest}" detailing traditional delicacies, dining etiquette, street foods, and vegetarian/vegan alternatives.

Format response as a JSON object with:
- "specialties": array of objects, each with:
  - "name": string
  - "description": string
  - "streetFoodOrRestaurant": string ("Street Food" or "Restaurant")
  - "approxPrice": string
- "vegetarianVeganAdvice": string (how easy it is, common ingredients to watch out for, how to ask in local language)
- "diningEtiquette": array of strings (local customs, tipping culture, slurping, chopstick rules, drinking)
- "bestTimesToEat": string (general dining hours, busy days)`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const foodGuide = JSON.parse(response.text || "{}");
    res.json({ success: true, foodGuide });
  } catch (error: any) {
    console.error("Food Explorer API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 7. Smart Weather Adjust API
app.post("/api/weather-adjust", async (req, res) => {
  try {
    const { destination, weatherType, currentItinerary } = req.body;
    const dest = destination || "Kyoto";
    const weather = weatherType || "Heavy Rain";

    const ai = getGemini();
    const prompt = `We are currently in "${dest}". Due to unexpected weather changes ("${weather}"), some outdoor items in our current itinerary need adjustments.
Review the following current itinerary and suggest high-value cultural substitutions (e.g. swap outdoor shrines for museums, tea ceremonies, cooking classes, hot springs, covered market tours, indoor theatres). Explain WHY the change is wonderful.

Current Itinerary:
${JSON.stringify(currentItinerary)}

Format response as a JSON array of objects representing the adjusted day, focusing strictly on weather-friendly alternative spots. Each object has:
- "originalActivityName": string (matching an activity from original itinerary)
- "weatherFriendlyAlternative": string (name of new activity)
- "whyItsWonderful": string (explanation of the weather adaptation and why it holds high cultural value)
- "lat": number
- "lng": number`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    const adjustments = JSON.parse(response.text || "[]");
    res.json({ success: true, adjustments });
  } catch (error: any) {
    console.error("Weather Adjust API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 8. AI Travel Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { history, message, destination, persona } = req.body;
    const ai = getGemini();

    const destContext = destination ? `We are currently discussing "${destination}".` : "";
    const personaStyle = persona 
      ? `Adopt this persona for your response: "${persona}". Frame everything through this lens.`
      : "Adopt the persona of a helpful, friendly local friend and culture expert.";

    const systemInstruction = `You are "CultureCompass AI", an interactive premium travel & cultural concierge. 
${destContext}
${personaStyle}
Provide quick, accurate, highly engaging, and culturally rich responses to traveler queries. Keep formatting clean with lists, bullet points, and elegant spacing. Always maintain your persona. Avoid boilerplate greeting lines if it's a continuing chat.`;

    const chatMessages = [
      { role: "user", parts: [{ text: systemInstruction }] },
      ...(history || []).map((msg: any) => ({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.text }],
      })),
      { role: "user", parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: chatMessages,
    });

    res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 9. Dynamic Image Search API (using Unsplash NAPI and Gemini Search Grounding fallback)
app.get("/api/images/search", async (req, res) => {
  try {
    const q = req.query.q as string;
    if (!q) {
      return res.status(400).json({ success: false, error: "Query parameter 'q' is required" });
    }

    // Try fetching from Unsplash's public NAPI first
    const url = `https://unsplash.com/napi/search/photos?query=${encodeURIComponent(q)}&per_page=3`;
    const response = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/110.0.0.0 Safari/537.36",
        "Accept": "application/json"
      }
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.results && data.results.length > 0) {
        const urls = data.results.map((item: any) => item.urls.regular);
        return res.json({ success: true, urls });
      }
    }

    // Backup: Use Gemini 3.5-flash with Search Grounding to find a real public direct image URL
    try {
      const ai = getGemini();
      const backupResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `Find 1 to 2 direct high-quality public image URLs (such as hotlinks ending with .jpg, .jpeg, .png, or Unsplash photo URLs) for "${q}". Return the URLs inside a JSON array. Schema: { "urls": ["url1", "url2"] }`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json"
        }
      });
      const text = backupResponse.text || "{}";
      const parsed = JSON.parse(text);
      if (parsed.urls && parsed.urls.length > 0) {
        return res.json({ success: true, urls: parsed.urls });
      }
    } catch (geminiError) {
      console.error("Gemini Search Grounding Image Fallback Error:", geminiError);
    }

    res.json({ success: false, error: "No images found" });
  } catch (error: any) {
    console.error("Image Search API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve Frontend Files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CultureCompass AI Server running on http://localhost:${PORT}`);
  });
}

startServer();
