import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { api, messageOf } from "@/lib/api";
export function useResource<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const generation = useRef(0);
  const reload = useCallback(async () => {
    const requestId = ++generation.current;
    setLoading(true);
    setError(null);
    try {
      const result = await api<T>(path);
      if (requestId === generation.current) setData(result);
    } catch (cause) {
      if (requestId === generation.current) setError(messageOf(cause));
    } finally {
      if (requestId === generation.current) setLoading(false);
    }
  }, [path]);
  useFocusEffect(
    useCallback(() => {
      setData(null);
      void reload();
      return () => {
        generation.current++;
      };
    }, [reload]),
  );
  return { data, error, loading, reload };
}
