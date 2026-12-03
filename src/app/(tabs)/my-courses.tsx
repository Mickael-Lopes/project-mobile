import { FlatList, Text, View } from "react-native";
import type { MyCourse } from "@/lib/api";
import { useResource } from "@/hooks/use-resource";
import { CourseCard, ResourceState, Screen, ui } from "@/components/course-ui";
export default function MyCourses() {
  const resource = useResource<MyCourse[]>("mobile/my-courses");
  return (
    <Screen scroll={false}>
      <FlatList
        data={resource.data ?? undefined}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={ui.content}
        refreshing={resource.loading}
        onRefresh={() => {
          void resource.reload();
        }}
        ListHeaderComponent={
          <View style={{ gap: 12, marginBottom: 18 }}>
            <Text style={ui.title}>Continue de{"\n"}onde parou.</Text>
            <ResourceState
              loading={false}
              error={resource.error}
              retry={() => {
                void resource.reload();
              }}
            />
          </View>
        }
        ListEmptyComponent={
          !resource.loading && !resource.error ? (
            <Text style={ui.body}>
              Seus cursos aparecerão aqui depois da matrícula. Explore o
              catálogo para começar.
            </Text>
          ) : undefined
        }
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        renderItem={({ item }) => (
          <CourseCard
            course={item}
            footer={`${item.completedLessons} de ${item.lessonCount} aulas concluídas${item.canAccess ? "" : " · Renove sua assinatura"}`}
          />
        )}
      />
    </Screen>
  );
}
