import { useEffect, useState } from "react";

// Chess.com Public API requires lowercase usernames in URLs
const CHESS_USERNAME = "kvngzed";
const CHESS_STATS_URL = `https://api.chess.com/pub/player/${CHESS_USERNAME}/stats`;
const SESSION_CACHE_KEY = "zhayon_chess_rapid_elo";

let cachedRapidElo: number | null = null;
let pendingRequest: Promise<number | null> | null = null;

async function fetchRapidElo(): Promise<number | null> {
  if (cachedRapidElo !== null) return cachedRapidElo;

  if (typeof window !== "undefined") {
    try {
      const saved = sessionStorage.getItem(SESSION_CACHE_KEY);
      if (saved) {
        const parsed = Number(saved);
        if (Number.isFinite(parsed) && parsed > 0) {
          cachedRapidElo = parsed;
          return parsed;
        }
      }
    } catch {
      // Ignore storage restrictions
    }
  }

  if (!pendingRequest) {
    pendingRequest = fetch(CHESS_STATS_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const rating =
          data?.chess_rapid?.last?.rating ??
          data?.chess_rapid?.best?.rating ??
          null;
        if (typeof rating === "number" && rating > 0) {
          cachedRapidElo = rating;
          try {
            sessionStorage.setItem(SESSION_CACHE_KEY, String(rating));
          } catch {
            // Ignore
          }
          return rating;
        }
        return null;
      })
      .catch(() => null)
      .finally(() => {
        pendingRequest = null;
      });
  }

  return pendingRequest;
}

/**
 * Fetches live Rapid ELO rating from Chess.com for KvngZed (deduplicated & session-cached).
 */
export function useChessRapidElo(): number | null {
  const [elo, setElo] = useState<number | null>(cachedRapidElo);

  useEffect(() => {
    let active = true;
    if (cachedRapidElo !== null) {
      setElo(cachedRapidElo);
      return;
    }

    fetchRapidElo().then((rating) => {
      if (active && rating !== null) {
        setElo(rating);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return elo;
}
