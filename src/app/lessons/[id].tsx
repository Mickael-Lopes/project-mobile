import { useState } from "react";
import { Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { messageOf, post, type Lesson } from "@/lib/api";
import { useResource } from "@/hooks/use-resource";
import { Button, ResourceState, Screen, ui } from "@/components/course-ui";
import { LessonVideo } from "@/components/lesson-video";
export default function LessonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource<Lesson>(`mobile/lessons/${id}`);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lesson = resource.data;
  async function complete() {
    setBusy(true);
    setError(null);
    try {
      await post(`learning/lessons/${id}/complete`);
      await resource.reload();
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  }
  const isUrl = /^https?:\/\//i.test(lesson?.contentUrl || "");
  return (
    <Screen>
      <ResourceState
        loading={resource.loading}
        error={resource.error}
        retry={() => {
          void resource.reload();
        }}
      />
      {lesson && (
        <>
          <Text style={ui.title}>{lesson.title}</Text>
          <Text style={ui.small}>{lesson.durationMinutes} minutos</Text>
          {lesson.contentType === "VIDEO" && isUrl && (
            <LessonVideo url={lesson.contentUrl!} />
          )}
          {lesson.contentType === "TEXT" && !isUrl && (
            <Text selectable style={ui.body}>
              {lesson.contentUrl}
            </Text>
          )}
          {isUrl && (
            <Button
              secondary
              title={
                lesson.contentType === "QUIZ"
                  ? "Abrir atividade"
                  : "Abrir conteúdo no navegador"
              }
              onPress={() => {
                void WebBrowser.openBrowserAsync(lesson.contentUrl!).catch(
                  (cause) => setError(messageOf(cause)),
                );
              }}
            />
          )}
          {!isUrl && lesson.contentType !== "TEXT" && (
            <Text style={ui.body}>
              {lesson.contentUrl || "Conteúdo indisponível."}
            </Text>
          )}
          {error && <Text style={ui.error}>{error}</Text>}
          <Button
            title={
              lesson.completed ? "Aula concluída ✓" : "Marcar como concluída"
            }
            busy={busy}
            disabled={lesson.completed}
            onPress={() => {
              void complete();
            }}
          />
        </>
      )}
    </Screen>
  );
}
