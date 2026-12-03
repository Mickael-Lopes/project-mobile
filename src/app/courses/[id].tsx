import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { ApiError, messageOf, post, type CourseDetail } from "@/lib/api";
import { useResource } from "@/hooks/use-resource";
import {
  Button,
  colors,
  ResourceState,
  Screen,
  ui,
} from "@/components/course-ui";
export default function CourseScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource<CourseDetail>(`mobile/courses/${id}`);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function enroll() {
    setBusy(true);
    setError(null);
    try {
      await post(`learning/courses/${id}/enroll`);
      await resource.reload();
    } catch (cause) {
      if (cause instanceof ApiError && cause.status === 402)
        router.push({ pathname: "/checkout", params: { courseId: id } });
      else setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  }
  const course = resource.data;
  return (
    <Screen>
      <ResourceState
        loading={resource.loading}
        error={resource.error}
        retry={() => {
          void resource.reload();
        }}
      />
      {course && (
        <>
          <View
            style={{
              backgroundColor: colors.lime,
              padding: 24,
              borderRadius: 24,
              gap: 16,
            }}
          >
            <Text style={ui.title}>{course.title}</Text>
            <Text style={ui.small}>
              {course.totalLessons} aulas · {Number(course.totalHours)} horas
            </Text>
          </View>
          <Text style={ui.body}>{course.description}</Text>
          {error && (
            <Text accessibilityRole="alert" style={ui.error}>
              {error}
            </Text>
          )}
          {!course.enrolled && (
            <Button
              title="Matricular-me"
              busy={busy}
              onPress={() => {
                void enroll();
              }}
            />
          )}
          {course.enrolled && !course.canAccess && (
            <Button
              title="Renovar assinatura"
              onPress={() => router.push("/checkout")}
            />
          )}
          <Text style={ui.heading}>Conteúdo do curso</Text>
          {course.modules.map((module) => (
            <View key={module.id} style={ui.card}>
              <Text style={ui.heading}>{module.title}</Text>
              {module.lessons.map((lesson) => (
                <Pressable
                  key={lesson.id}
                  accessibilityRole="button"
                  disabled={!course.canAccess}
                  onPress={() =>
                    router.push({
                      pathname: "/lessons/[id]",
                      params: { id: lesson.id },
                    })
                  }
                  style={[ui.row, { paddingVertical: 12 }]}
                >
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text style={{ color: colors.ink, fontSize: 16 }}>
                      {lesson.title}
                    </Text>
                    <Text style={ui.small}>
                      {lesson.durationMinutes} min ·{" "}
                      {lesson.contentType === "VIDEO"
                        ? "Vídeo"
                        : lesson.contentType === "TEXT"
                          ? "Leitura"
                          : "Quiz"}
                    </Text>
                  </View>
                  <Text style={{ color: colors.green, fontSize: 20 }}>
                    {lesson.completed ? "✓" : course.canAccess ? "▷" : "⊙"}
                  </Text>
                </Pressable>
              ))}
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}
