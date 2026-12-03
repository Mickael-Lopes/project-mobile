import { Platform } from "react-native";
import Constants from "expo-constants";
const apiKey = () =>
  Platform.OS === "ios"
    ? process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY
    : process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY;
/** Returns why store purchases can't run here, or null when they can. */
export function storeUnavailableReason() {
  if (Platform.OS === "web" || Constants.appOwnership === "expo")
    return "As compras estão disponíveis no aplicativo instalado por uma build de desenvolvimento ou pela loja.";
  if (!apiKey())
    return "As assinaturas ainda não estão disponíveis. Tente novamente mais tarde.";
  return null;
}
export async function storeFor(userId: number) {
  const reason = storeUnavailableReason();
  if (reason) throw new Error(reason);
  const { default: Purchases } = await import("react-native-purchases");
  const appUserID = `lumina-${userId}`;
  if (await Purchases.isConfigured()) await Purchases.logIn(appUserID);
  else Purchases.configure({ apiKey: apiKey()!, appUserID });
  return Purchases;
}
