import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";

interface DynamicSpotImageProps {
  query: string;
  alt: string;
  className?: string;
  fallbackSrc: string;
}

// In-memory cache to avoid redundant API queries during a session
const imageCache: Record<string, string> = {};

export default function DynamicSpotImage({
  query,
  alt,
  className = "w-full h-full object-cover",
  fallbackSrc,
}: DynamicSpotImageProps) {
  const [src, setSrc] = useState<string | null>(imageCache[query] || null);
  const [loading, setLoading] = useState(!imageCache[query]);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (imageCache[query]) {
      setSrc(imageCache[query]);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setError(false);

    const fetchImage = async () => {
      try {
        const response = await fetch(`/api/images/search?q=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error("Search failed");
        const data = await response.json();
        if (isMounted) {
          if (data.success && data.urls && data.urls.length > 0) {
            const selectedUrl = data.urls[0];
            imageCache[query] = selectedUrl;
            setSrc(selectedUrl);
          } else {
            setError(true);
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(true);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    // Delay fetch slightly to avoid slamming the API if user is rapidly switching days
    const timer = setTimeout(() => {
      fetchImage();
    }, 150);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [query]);

  const displaySrc = error || !src ? fallbackSrc : src;

  return (
    <div className="relative w-full h-full overflow-hidden bg-slate-50">
      <AnimatePresence mode="popLayout">
        {loading && (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-r from-slate-100 via-slate-200 to-slate-100 animate-pulse z-10"
          />
        )}
      </AnimatePresence>

      <motion.img
        key={displaySrc}
        src={displaySrc}
        alt={alt}
        className={className}
        referrerPolicy="no-referrer"
        initial={{ opacity: 0, scale: 1.05 }}
        animate={{ opacity: loading ? 0.3 : 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
      />
    </div>
  );
}
