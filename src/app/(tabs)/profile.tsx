import { useState } from "react";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { useSession } from "@/providers/session";
import { useResource } from "@/hooks/use-resource";
import { messageOf, type Access } from "@/lib/api";
import { enableNotifications } from "@/lib/notifications";
import { Button, ResourceState, Screen, ui } from "@/components/course-ui";
export default function Profile() {
  const { user, signOut } = useSession();
  const resource = useResource<Access>("mobile/access");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  async function enablePush() {
    setBusy(true);
    try {
      await enableNotifications();
      setFeedback("Notificações ativadas.");
    } catch (error) {
      setFeedback(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  async function logout() {
    setBusy(true);
    try {
      await signOut();
    } catch (error) {
      setFeedback(messageOf(error));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Screen>
      <Text style={ui.title}>Seu espaço.</Text>
      <View style={ui.card}>
        <Text style={ui.heading}>{user?.name}</Text>
        <Text style={ui.body}>{user?.email}</Text>
      </View>
      <ResourceState
        loading={resource.loading}
        error={resource.error}
        retry={() => {
          void resource.reload();
        }}
      />
      <View style={ui.card}>
        <Text style={ui.heading}>
          {resource.data?.active ? "Assinatura ativa" : "Aprenda com a Lumina"}
        </Text>
        <Text style={ui.body}>
          {resource.data?.expiresAt
            ? `Acesso até ${new Date(resource.data.expiresAt).toLocaleDateString("pt-BR")}`
            : "Escolha uma assinatura para se matricular nos cursos do catálogo."}
        </Text>
        <Button
          title="Ver assinatura e restaurar compras"
          secondary
          onPress={() => router.push("/checkout")}
        />
      </View>
      <Button
        title="Ativar notificações"
        secondary
        busy={busy}
        onPress={() => {
          void enablePush();
        }}
      />
      {!!feedback && (
        <Text accessibilityRole="alert" style={ui.body}>
          {feedback}
        </Text>
      )}
      <Button
        title="Sair da conta"
        secondary
        busy={busy}
        onPress={() => {
          void logout();
        }}
      />
    </Screen>
  );
}
