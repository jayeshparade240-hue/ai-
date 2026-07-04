import { useState, useEffect } from "react";
import { useMap } from "@vis.gl/react-google-maps";
import { Attraction } from "../types";

/**
 * Custom React hook that queries Google Places API using PlacesService
 * to retrieve the 'photo' field for a given Attraction.
 * Returns the photo URL or null if search fails / is loading.
 */
export function useGooglePlacePhoto(attraction: Attraction | null) {
  const map = useMap();
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!map || !attraction || typeof google === "undefined" || !google.maps.places) {
      setPhotoUrl(null);
      return;
    }

    let isMounted = true;
    setLoading(true);

    const service = new google.maps.places.PlacesService(map);
    
    // Construct search query
    const query = `${attraction.name}, ${attraction.address || ""}`;

    service.findPlaceFromQuery(
      {
        query,
        fields: ["photos", "place_id", "name"],
      },
      (results, status) => {
        if (!isMounted) return;

        if (
          status === google.maps.places.PlacesServiceStatus.OK &&
          results &&
          results[0]
        ) {
          const place = results[0];
          if (place.photos && place.photos.length > 0) {
            const url = place.photos[0].getUrl({ maxWidth: 800, maxHeight: 600 });
            setPhotoUrl(url);
            setLoading(false);
            return;
          }
        }

        // Fallback: search by coordinate radius if name search didn't yield photos
        const nearbyRequest = {
          location: { lat: attraction.lat, lng: attraction.lng },
          radius: 50,
        };

        service.nearbySearch(nearbyRequest, (nearbyResults, nearbyStatus) => {
          if (!isMounted) return;

          if (
            nearbyStatus === google.maps.places.PlacesServiceStatus.OK &&
            nearbyResults &&
            nearbyResults.length > 0
          ) {
            const placeWithPhoto = nearbyResults.find((r) => r.photos && r.photos.length > 0);
            if (placeWithPhoto && placeWithPhoto.photos) {
              const url = placeWithPhoto.photos[0].getUrl({ maxWidth: 800, maxHeight: 600 });
              setPhotoUrl(url);
              setLoading(false);
              return;
            }
          }

          // Ultimate fallback (e.g. no results) - let consumer fallback to Unsplash
          setPhotoUrl(null);
          setLoading(false);
        });
      }
    );

    return () => {
      isMounted = false;
    };
  }, [map, attraction]);

  return { photoUrl, loading };
}
