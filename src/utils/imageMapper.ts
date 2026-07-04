import { Attraction } from "../types";

// Curated library of high-resolution Unsplash photo IDs for world-famous attractions
const POPULAR_SPOTS: Record<string, string> = {
  // Japan / Kyoto / Tokyo
  "kinkaku-ji": "photo-1503899036084-c55cdd92da26",
  "golden pavilion": "photo-1503899036084-c55cdd92da26",
  "fushimi inari": "photo-1493976040374-85c8e12f0c0e",
  "inari shrine": "photo-1493976040374-85c8e12f0c0e",
  "bamboo forest": "photo-1504109586057-7a2ae83d1338",
  "arashiyama": "photo-1504109586057-7a2ae83d1338",
  "gion": "photo-1493976040374-85c8e12f0c0e",
  "kiyomizu-dera": "photo-1524413840807-0c3cb6fa808d",
  "shibuya crossing": "photo-1503899036084-c55cdd92da26",
  "shinjuku": "photo-1503899036084-c55cdd92da26",
  "senso-ji": "photo-1542051841857-5f90071e7989",
  "tokyo tower": "photo-1540959733332-eab4deceeaf7",
  "tsukiji": "photo-1534482421-64566f976cfa",

  // France / Paris
  "eiffel tower": "photo-1502602898657-3e91760cbb34",
  "louvre museum": "photo-1601887389937-0b02c26b6c3c",
  "louvre": "photo-1601887389937-0b02c26b6c3c",
  "notre-dame": "photo-1478147427282-58a87a120781",
  "seine river": "photo-1522083165195-342750297f05",
  "arc de triomphe": "photo-1509840141072-04e22f59a17a",
  "montmartre": "photo-1508193638397-1c4234db14d8",

  // Italy / Rome / Amalfi
  "colosseum": "photo-1552832230-c0197dd311b5",
  "trevi fountain": "photo-1525874684015-58379d421a52",
  "pantheon": "photo-1531572753322-ad063ca6e5a7",
  "vatican": "photo-1546955121-d0ba64961932",
  "amalfi": "photo-1533105079780-92b9be482077",
  "positano": "photo-1533105079780-92b9be482077",
  "sorrento": "photo-1533105079780-92b9be482077",

  // Greece / Santorini
  "santorini": "photo-1570077188670-e3a8d69ac5ff",
  "oia": "photo-1570077188670-e3a8d69ac5ff",
  "fira": "photo-1570077188670-e3a8d69ac5ff",

  // USA / New York
  "times square": "photo-1485738422979-f5c462d49f74",
  "central park": "photo-1513829096999-4978602297f7",
  "empire state": "photo-1513829096999-4978602297f7",
  "brooklyn bridge": "photo-1522083165195-342750297f05",
  "statue of liberty": "photo-1605130284535-11dd9eedc58a",

  // UK / London
  "big ben": "photo-1513635269975-59663e0ca1ad",
  "tower bridge": "photo-1513635269975-59663e0ca1ad",
  "london eye": "photo-1505761671935-60b3a7424951",
  "british museum": "photo-1513635269975-59663e0ca1ad",

  // Peru / Machu Picchu
  "machu picchu": "photo-1587595431973-160d0d94adb1",
  "cusco": "photo-1587595431973-160d0d94adb1",

  // Singapore
  "marina bay sands": "photo-1525625293386-3f8f99389edd",
  "gardens by the bay": "photo-1565967511849-76a60a516170",
  "sentosa": "photo-1525625293386-3f8f99389edd",

  // Switzerland / Alps
  "swiss alps": "photo-1464822759023-fed622ff2c3b",
  "matterhorn": "photo-1464822759023-fed622ff2c3b",
  "zermatt": "photo-1464822759023-fed622ff2c3b",
};

// Curated library of high-resolution category and keyword photos
const KEYWORD_PHOTOS: Record<string, string> = {
  // Foods & Dining
  "ramen": "photo-1569718212165-3a8278d5f624",
  "sushi": "photo-1579871494447-9811cf80d66c",
  "pasta": "photo-1563379091339-03b21ab4a4f8",
  "pizza": "photo-1513104890138-7c749659a591",
  "croissant": "photo-1555507036-ab1f4038808a",
  "pastry": "photo-1555507036-ab1f4038808a",
  "cafe": "photo-1501339847302-ac426a4a7cbb",
  "restaurant": "photo-1517248135467-4c7edcad34c4",
  "dinner": "photo-1517248135467-4c7edcad34c4",
  "street food": "photo-1565557623262-b51c2513a641",
  "market": "photo-1533900298318-6b8da08a523e",

  // Landmarks & Categories
  "temple": "photo-1493976040374-85c8e12f0c0e",
  "shrine": "photo-1524413840807-0c3cb6fa808d",
  "church": "photo-1478147427282-58a87a120781",
  "cathedral": "photo-1478147427282-58a87a120781",
  "garden": "photo-1585320806297-9794b3e4eeae",
  "park": "photo-1447752875215-b2761acb3c5d",
  "nature": "photo-1447752875215-b2761acb3c5d",
  "forest": "photo-1447752875215-b2761acb3c5d",
  "museum": "photo-1554907916-15385ded1219",
  "art": "photo-1513364776144-60967b0f800f",
  "gallery": "photo-1513364776144-60967b0f800f",
  "hotel": "photo-1566073771259-6a8506099945",
  "viewpoint": "photo-1469854523086-cc02fe5d8800",
  "sunset": "photo-1507525428034-b723cf961d3e",
  "sunrise": "photo-1507525428034-b723cf961d3e",
  "beach": "photo-1507525428034-b723cf961d3e",
  "ocean": "photo-1507525428034-b723cf961d3e",
  "historic": "photo-1449034446853-66c86144b0ad",
  "palace": "photo-1599940824399-b87987ceb72a",
  "castle": "photo-1524413840807-0c3cb6fa808d",
  "bridge": "photo-1449034446853-66c86144b0ad",
  "hidden gem": "photo-1476514525535-07fb3b4ae5f1",
  "shopping": "photo-1483985988355-763728e1935b",
  "fashion": "photo-1483985988355-763728e1935b",
  "hike": "photo-1464822759023-fed622ff2c3b",
};

// Fast hash to pick a stable, beautiful travel photo based on name for ultimate fallback stability
function getStringHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  return Math.abs(hash);
}

const FALLBACK_PHOTO_IDS = [
  "photo-1469854523086-cc02fe5d8800", // scenic road trip
  "photo-1476514525535-07fb3b4ae5f1", // serene boat ride
  "photo-1507525428034-b723cf961d3e", // tropical sunset beach
  "photo-1447752875215-b2761acb3c5d", // lush green park
  "photo-1513635269975-59663e0ca1ad", // historical tower bridge
  "photo-1503899036084-c55cdd92da26", // traditional Kyoto street
  "photo-1517248135467-4c7edcad34c4", // modern glowing restaurant
  "photo-1566073771259-6a8506099945", // cozy boutique resort lobby
];

/**
 * Maps an attraction to a premium high-resolution Unsplash photo URL.
 * It searches via exact spot list, keyword categories, searchKeyword props, and finally a stable hash fallback.
 */
export function getAttractionPhoto(attr: Attraction): string {
  const nameLower = attr.name.toLowerCase();
  
  // 1. Check direct popular spots library
  for (const [spot, photoId] of Object.entries(POPULAR_SPOTS)) {
    if (nameLower.includes(spot)) {
      return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=600&q=80`;
    }
  }

  // 2. Check generated imageKeyword if present
  if (attr.imageKeyword) {
    const kwLower = attr.imageKeyword.toLowerCase();
    for (const [spot, photoId] of Object.entries(POPULAR_SPOTS)) {
      if (kwLower.includes(spot)) {
        return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=600&q=80`;
      }
    }
    for (const [kw, photoId] of Object.entries(KEYWORD_PHOTOS)) {
      if (kwLower.includes(kw)) {
        return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=600&q=80`;
      }
    }
  }

  // 3. Match generic categories/keywords inside the name or description
  const combinedText = `${nameLower} ${attr.description.toLowerCase()} ${attr.category.toLowerCase()}`;
  for (const [kw, photoId] of Object.entries(KEYWORD_PHOTOS)) {
    if (combinedText.includes(kw)) {
      return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=600&q=80`;
    }
  }

  // 4. Default to standard categories
  if (attr.category === "Restaurant") {
    return `https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80`;
  }
  if (attr.category === "Hotel") {
    return `https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80`;
  }
  if (attr.category === "Museum" || attr.category === "Temple") {
    return `https://images.unsplash.com/photo-1554907916-15385ded1219?auto=format&fit=crop&w=600&q=80`;
  }
  if (attr.category === "Park") {
    return `https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&w=600&q=80`;
  }

  // 5. Ultimate stable seeded fallback using the attraction name string hash
  const hashIdx = getStringHash(attr.name) % FALLBACK_PHOTO_IDS.length;
  const photoId = FALLBACK_PHOTO_IDS[hashIdx];
  return `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=600&q=80`;
}
