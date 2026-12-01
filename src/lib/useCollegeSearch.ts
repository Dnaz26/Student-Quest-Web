import { useEffect, useState } from "react";
import { searchColleges, type CollegeSuggestion } from "./collegeSearch";

export function useCollegeSearch(query: string, limit = 8): { rows: CollegeSuggestion[]; settledQuery: string } {
  const [rows, setRows] = useState<CollegeSuggestion[]>([]);
  const [settledQuery, setSettledQuery] = useState("");

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setRows([]);
      setSettledQuery("");
      return undefined;
    }
    setRows([]);
    setSettledQuery("");
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void searchColleges(trimmed, controller.signal, limit)
        .then((next) => {
          if (controller.signal.aborted) return;
          setRows(next);
          setSettledQuery(trimmed);
        })
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          if (controller.signal.aborted) return;
          setRows([]);
          setSettledQuery(trimmed);
        });
    }, 200);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [limit, query]);

  return { rows, settledQuery };
}

export function useCollegeSuggestions(query: string): CollegeSuggestion[] {
  return useCollegeSearch(query).rows;
}
