import { Tabs } from "expo-router";
import { Text } from "react-native";
import { colors } from "@/components/course-ui";
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        tabBarActiveTintColor: colors.green,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.line,
        },
        tabBarLabelStyle: { fontSize: 12 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Catálogo",
          headerTitle: "lumina.",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 23 }}>▦</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="my-courses"
        options={{
          title: "Meus cursos",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 23 }}>▷</Text>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Minha conta",
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 23 }}>◎</Text>
          ),
        }}
      />
    </Tabs>
  );
}
