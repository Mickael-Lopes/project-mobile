import type { PropsWithChildren } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import type { Course } from "@/lib/api";
export const colors = {
  ink: "#172D27",
  muted: "#62716A",
  green: "#176B4C",
  lime: "#DCEEAC",
  paper: "#F6F7F2",
  line: "#DFE5DC",
  white: "#FFFFFF",
  danger: "#A33232",
};
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.paper },
  content: {
    padding: 24,
    gap: 20,
    width: "100%",
    maxWidth: 740,
    alignSelf: "center",
    paddingBottom: 40,
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    letterSpacing: -1.1,
    color: colors.ink,
  },
  heading: {
    fontSize: 21,
    fontWeight: "600",
    color: colors.ink,
    letterSpacing: -0.4,
  },
  body: { fontSize: 16, lineHeight: 24, color: colors.muted },
  small: { fontSize: 13, lineHeight: 20, color: colors.muted },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  card: {
    backgroundColor: colors.white,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    backgroundColor: colors.white,
    padding: 16,
    fontSize: 16,
    color: colors.ink,
    minHeight: 54,
  },
  error: { color: colors.danger, fontSize: 14, lineHeight: 21 },
  link: {
    color: colors.green,
    fontSize: 15,
    fontWeight: "600",
    paddingVertical: 12,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: "#EDF2E7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
});
export function Screen({
  children,
  scroll = true,
}: PropsWithChildren<{ scroll?: boolean }>) {
  return (
    <SafeAreaView style={ui.screen} edges={["left", "right"]}>
      {scroll ? (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={ui.content}
        >
          {children}
        </ScrollView>
      ) : (
        children
      )}
    </SafeAreaView>
  );
}
export function Button({
  title,
  onPress,
  busy = false,
  secondary = false,
  disabled = false,
}: {
  title: string;
  onPress: () => void;
  busy?: boolean;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: busy || disabled, busy }}
      disabled={busy || disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        backgroundColor: secondary ? "#E8EEE3" : colors.green,
        padding: 17,
        minHeight: 54,
        borderRadius: 14,
        alignItems: "center",
        opacity: pressed || busy || disabled ? 0.6 : 1,
      })}
    >
      {busy ? (
        <ActivityIndicator color={secondary ? colors.green : colors.white} />
      ) : (
        <Text
          style={{
            color: secondary ? colors.green : colors.white,
            fontSize: 16,
            fontWeight: "600",
          }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}
export function ResourceState({
  loading,
  error,
  retry,
}: {
  loading: boolean;
  error: string | null;
  retry: () => void;
}) {
  if (error)
    return (
      <View style={ui.card}>
        <Text accessibilityRole="alert" style={ui.error}>
          {error}
        </Text>
        <Button title="Tentar novamente" secondary onPress={retry} />
      </View>
    );
  if (loading)
    return (
      <ActivityIndicator
        style={{ padding: 30 }}
        color={colors.green}
        accessibilityLabel="Carregando"
      />
    );
  return null;
}
const levels: Record<string, string> = {
  BEGINNER: "Iniciante",
  INTERMEDIATE: "Intermediário",
  ADVANCED: "Avançado",
};
export function CourseCard({
  course,
  footer,
}: {
  course: Course;
  footer?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir curso ${course.title}`}
      onPress={() =>
        router.push({ pathname: "/courses/[id]", params: { id: course.id } })
      }
      style={({ pressed }) => [ui.card, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={ui.row}>
        <View style={ui.badge}>
          <Text style={ui.small}>{levels[course.level] || course.level}</Text>
        </View>
        <Text style={{ fontSize: 24, color: colors.green }}>↗</Text>
      </View>
      <Text style={ui.heading}>{course.title}</Text>
      <Text numberOfLines={2} style={ui.body}>
        {course.description}
      </Text>
      <Text style={ui.small}>
        {footer ??
          `${course.totalLessons} aulas · ${Number(course.totalHours)} horas`}
      </Text>
    </Pressable>
  );
}
