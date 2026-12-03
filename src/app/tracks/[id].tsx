import { Text } from "react-native";
import { useLocalSearchParams } from "expo-router";
import type { Track } from "@/lib/api";
import { useResource } from "@/hooks/use-resource";
import { CourseCard, ResourceState, Screen, ui } from "@/components/course-ui";
export default function TrackScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource<Track>(`mobile/tracks/${id}`);
  return (
    <Screen>
      <ResourceState
        loading={resource.loading}
        error={resource.error}
        retry={() => {
          void resource.reload();
        }}
      />
      {resource.data && (
        <>
          <Text style={ui.title}>{resource.data.title}</Text>
          <Text style={ui.body}>{resource.data.description}</Text>
          {resource.data.courses.map((item) => (
            <CourseCard key={item.course.id} course={item.course} />
          ))}
          {!resource.data.courses.length && (
            <Text style={ui.body}>Esta trilha receberá cursos em breve.</Text>
          )}
        </>
      )}
    </Screen>
  );
}
