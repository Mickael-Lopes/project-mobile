import { useEffect, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { useSession } from "@/providers/session";
import { usePagedResource } from "@/hooks/use-paged-resource";
import type { Course, Track } from "@/lib/api";
import {
  colors,
  CourseCard,
  ResourceState,
  Screen,
  ui,
} from "@/components/course-ui";
export default function Catalog() {
  const { user } = useSession();
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"courses" | "tracks">("courses");
  useEffect(() => {
    const timeout = setTimeout(() => setQuery(search.trim()), 300);
    return () => clearTimeout(timeout);
  }, [search]);
  const resource = usePagedResource<Course | Track>(
    `mobile/${kind}?search=${encodeURIComponent(query)}`,
  );
  return (
    <Screen scroll={false}>
      <FlatList
        data={resource.data}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={ui.content}
        keyboardShouldPersistTaps="handled"
        refreshing={resource.loading}
        onRefresh={() => {
          void resource.reload();
        }}
        onEndReached={() => {
          if (!resource.error) void resource.loadMore();
        }}
        onEndReachedThreshold={0.4}
        ListHeaderComponent={
          <View style={{ gap: 20, marginBottom: 20 }}>
            <Text style={ui.small}>
              Olá, {user?.name?.split(" ")[0] || "estudante"}
            </Text>
            <Text style={ui.title}>O que vamos{"\n"}aprender hoje?</Text>
            <TextInput
              accessibilityLabel="Buscar no catálogo"
              placeholder="Buscar cursos e trilhas"
              placeholderTextColor={colors.muted}
              style={ui.input}
              value={search}
              onChangeText={setSearch}
              returnKeyType="search"
            />
            <View style={{ flexDirection: "row", gap: 10 }}>
              {(["courses", "tracks"] as const).map((value) => (
                <Pressable
                  key={value}
                  accessibilityRole="tab"
                  accessibilityState={{ selected: kind === value }}
                  onPress={() => setKind(value)}
                  style={{
                    paddingHorizontal: 22,
                    paddingVertical: 12,
                    backgroundColor: kind === value ? colors.green : "#E8EEE3",
                    borderRadius: 24,
                  }}
                >
                  <Text
                    style={{
                      color: kind === value ? colors.white : colors.ink,
                      fontWeight: "600",
                    }}
                  >
                    {value === "courses" ? "Cursos" : "Trilhas"}
                  </Text>
                </Pressable>
              ))}
            </View>
            <ResourceState
              loading={false}
              error={resource.error}
              retry={() => {
                void resource.reload();
              }}
            />
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: 14 }} />}
        ListEmptyComponent={
          !resource.loading && !resource.error ? (
            <Text style={ui.body}>Nenhum resultado encontrado.</Text>
          ) : undefined
        }
        renderItem={({ item }) =>
          kind === "courses" ? (
            <CourseCard course={item as Course} />
          ) : (
            <Pressable
              accessibilityRole="button"
              style={[ui.card, { backgroundColor: "#EAF0E2" }]}
              onPress={() =>
                router.push({
                  pathname: "/tracks/[id]",
                  params: { id: item.id },
                })
              }
            >
              <Text style={ui.small}>TRILHA DE APRENDIZADO</Text>
              <Text style={ui.heading}>{item.title}</Text>
              <Text style={ui.body}>{item.description}</Text>
              <Text style={ui.link}>Explorar trilha ↗</Text>
            </Pressable>
          )
        }
      />
    </Screen>
  );
}
