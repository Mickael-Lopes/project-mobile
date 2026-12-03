import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { api, messageOf } from "@/lib/api";

const pageSize = 20;

export function usePagedResource<T>(path: string) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);
  const offset = useRef(0);
  const busy = useRef(false);
  const hasMore = useRef(true);

  const load = useCallback(
    async (reset: boolean) => {
      if (!reset && (busy.current || !hasMore.current)) return;
      const requestId = reset ? ++generation.current : generation.current;
      if (reset) {
        offset.current = 0;
        hasMore.current = true;
        setData([]);
      }
      busy.current = true;
      setLoading(true);
      setError(null);
      try {
        const page = await api<T[]>(
          `${path}&skip=${offset.current}&take=${pageSize}`,
        );
        if (generation.current !== requestId) return;
        offset.current += page.length;
        hasMore.current = page.length === pageSize;
        setData((current) => (reset ? page : [...current, ...page]));
      } catch (cause) {
        if (generation.current === requestId) setError(messageOf(cause));
      } finally {
        if (generation.current === requestId) {
          busy.current = false;
          setLoading(false);
        }
      }
    },
    [path],
  );

  useFocusEffect(
    useCallback(() => {
      void load(true);
      return () => {
        generation.current++;
        busy.current = false;
      };
    }, [load]),
  );

  return {
    data,
    error,
    loading,
    reload: () => load(true),
    loadMore: () => load(false),
  };
}
