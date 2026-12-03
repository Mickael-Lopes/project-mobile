import { Platform } from "react-native";
import Constants from "expo-constants";
import * as Device from "expo-device";
import * as SecureStore from "expo-secure-store";
import { api, post } from "./api";
export async function enableNotifications(requestPermission = true) {
  if (
    Platform.OS === "web" ||
    !Device.isDevice ||
    Constants.appOwnership === "expo"
  )
    throw new Error(
      "Ative as notificações em um celular com o aplicativo instalado.",
    );
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;
  if (!projectId)
    throw new Error("O serviço de notificações ainda não está disponível.");
  const Notifications = await import("expo-notifications");
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  if (Platform.OS === "android")
    await Notifications.setNotificationChannelAsync("default", {
      name: "Cursos e novidades",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  const permission = requestPermission
    ? await Notifications.requestPermissionsAsync()
    : await Notifications.getPermissionsAsync();
  if (permission.status !== "granted")
    throw new Error(
      "Permissão recusada. Você pode ativá-la nas configurações do celular.",
    );
  const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
  await post("mobile/devices", { token });
  await SecureStore.setItemAsync("lumina.push-token", token);
  return token;
}
export async function unregisterDevice() {
  if (Platform.OS === "web") return;
  const token = await SecureStore.getItemAsync("lumina.push-token");
  if (token) {
    await api("mobile/devices", {
      method: "DELETE",
      body: JSON.stringify({ token }),
    });
    await SecureStore.deleteItemAsync("lumina.push-token");
  }
}
