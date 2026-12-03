import { Stack } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { SessionProvider, useSession } from "@/providers/session";
import { colors, ResourceState, Screen } from "@/components/course-ui";
import { enableNotifications } from "@/lib/notifications";
function Routes() {
  const { user, loading, connectionError, retry } = useSession();
  useEffect(() => {
    if (user) void enableNotifications(false).catch(() => undefined);
  }, [user]);
  if (loading || connectionError)
    return (
      <Screen>
        <ResourceState
          loading={loading}
          error={connectionError}
          retry={retry}
        />
      </Screen>
    );
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.paper },
        headerTintColor: colors.ink,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.paper },
        headerBackTitle: "Voltar",
      }}
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Protected guard={!user} redirectTo="/(tabs)">
        <Stack.Screen name="sign-in" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ title: "Criar conta" }} />
      </Stack.Protected>
      <Stack.Protected guard={!!user} redirectTo="/sign-in">
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tracks/[id]" options={{ title: "Trilha" }} />
        <Stack.Screen name="courses/[id]" options={{ title: "Curso" }} />
        <Stack.Screen name="lessons/[id]" options={{ title: "Sua aula" }} />
        <Stack.Screen name="checkout" options={{ title: "Assinatura" }} />
      </Stack.Protected>
    </Stack>
  );
}
export default function RootLayout() {
  return (
    <SessionProvider>
      <StatusBar style="dark" />
      <Routes />
    </SessionProvider>
  );
}
