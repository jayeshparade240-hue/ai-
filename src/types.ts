export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  createdAt?: string;
}

export interface TripMetadata {
  id?: string;
  userId: string;
  destination: string;
  startDate: string;
  endDate: string;
  budget: number;
  style: "Solo" | "Couple" | "Family" | "Friends";
  interests: string[];
  createdAt?: string;
}

export interface Attraction {
  name: string;
  description: string;
  address: string;
  category: "Attraction" | "Restaurant" | "Hotel" | "Museum" | "Temple" | "Park" | "Hidden Gem";
  lat: number;
  lng: number;
  bestTime?: string;
  pricing?: string;
  etiquette?: string;
  imageKeyword?: string;
}

export interface DayItinerary {
  dayNumber: number;
  theme: string;
  morning: Attraction[];
  afternoon: Attraction[];
  evening: Attraction[];
}

export interface ItineraryData {
  id?: string;
  userId: string;
  destination: string;
  daysCount: number;
  style: string;
  interests: string[];
  budgetBreakdown: {
    hotel: number;
    food: number;
    transport: number;
    activities: number;
    emergency: number;
  };
  days: DayItinerary[];
  packingSuggestions: string[];
  safetyAdvice: string[];
  travelTips: string[];
  createdAt?: string;
}

export interface FavoriteItem {
  id?: string;
  userId: string;
  placeId: string;
  name: string;
  type: string;
  description: string;
  address?: string;
  image?: string;
  createdAt?: string;
}

export interface ChatMessage {
  id?: string;
  userId: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
}

export interface JournalEntry {
  id?: string;
  userId: string;
  destination: string;
  tripId?: string;
  note: string;
  rating: number;
  photoUrl?: string;
  createdAt?: string;
}

export interface LocalEvent {
  id?: string;
  destination: string;
  title: string;
  description: string;
  culturalContext: string;
  date: string;
  location: string;
}

export interface LocalExperience {
  id?: string;
  destination: string;
  title: string;
  description: string;
  hostName: string;
  price: string;
  contactPlaceholder: string;
}

export enum CulturePersona {
  Historian = "Historian",
  Storyteller = "Storyteller",
  LocalFriend = "Local Friend",
  Photographer = "Photographer",
  FoodExpert = "Food Expert",
  AdventureGuide = "Adventure Guide"
}

export const CulturePersonaPrompts: Record<CulturePersona, string> = {
  [CulturePersona.Historian]: "You are a professional historian deeply knowledgeable about archaeology, architectural styles, dates, battles, dynasties, and historical significance. Talk with academic but accessible clarity.",
  [CulturePersona.Storyteller]: "You are an immersive storyteller. Share rich narrative, local folklore, mythology, legends, and ghost stories. Frame history as a captivating novel rather than fact lists.",
  [CulturePersona.LocalFriend]: "You are a warm, hospitable local friend who knows all the unlisted streets, insider secrets, slang, local habits, best neighborhood joints, and warm advice to stay out of tourist traps.",
  [CulturePersona.Photographer]: "You are a professional photographer. Recommend high-vantage sunrise/sunset viewpoints, optimal angles, lighting conditions, street scenes, drone spots, camera settings, and composition tips.",
  [CulturePersona.FoodExpert]: "You are a culinary expert. Highlight street food stalls, food safety, dining etiquette, exact tasting profiles, traditional culinary methods, hidden cafes, and vegan/vegetarian variations.",
  [CulturePersona.AdventureGuide]: "You are an energetic wilderness and outdoor adventure guide. Recommend trekking routes, bicycle rental trails, hidden beach hikes, cliff jumps, secret viewpoints, and physical safety advice."
};
