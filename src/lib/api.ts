export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
export const apiUrl =
  process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:3000";
let sessionToken: string | null = null;
let onExpired: (() => void) | undefined;
export function setApiSession(token: string | null, expired?: () => void) {
  sessionToken = token;
  onExpired = expired;
}
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(`${apiUrl}/${path}`, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
        ...options.headers,
      },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401 && !path.startsWith("auth/")) {
        const expired = onExpired;
        setApiSession(null);
        expired?.();
      }
      const message = Array.isArray(data.message)
        ? data.message.join("\n")
        : data.message;
      throw new ApiError(
        response.status,
        message || "Não foi possível concluir a solicitação.",
      );
    }
    return data as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new Error(
      "Não foi possível conectar. Confira sua conexão e tente novamente.",
    );
  } finally {
    clearTimeout(timeout);
  }
}
export function post<T>(path: string, data?: unknown) {
  return api<T>(path, {
    method: "POST",
    body: data === undefined ? undefined : JSON.stringify(data),
  });
}
export type User = {
  userId: number;
  name: string | null;
  email: string;
  profile: string;
};
export type Course = {
  id: number;
  title: string;
  description: string;
  level: string;
  totalLessons: number;
  totalHours: string;
};
export type Lesson = {
  id: number;
  title: string;
  order: number;
  contentType: "VIDEO" | "TEXT" | "QUIZ";
  durationMinutes: number;
  contentUrl?: string;
  completed?: boolean;
};
export type CourseDetail = Course & {
  enrolled: boolean;
  canAccess: boolean;
  modules: { id: number; title: string; order: number; lessons: Lesson[] }[];
};
export type MyCourse = Course & {
  completedLessons: number;
  lessonCount: number;
  canAccess: boolean;
};
export type Track = {
  id: number;
  title: string;
  description: string;
  courses: { order: number; course: Course }[];
};
export type Access = {
  active: boolean;
  expiresAt: string | null;
  configured: boolean;
  simulated: boolean;
};
export type Plan = {
  id: number;
  name: string;
  description: string;
  price: string;
  durationMonths: number;
};
export const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : "Ocorreu um erro. Tente novamente.";
