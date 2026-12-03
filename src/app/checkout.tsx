import { useEffect, useState } from "react";
import { Linking, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import type { PurchasesPackage } from "react-native-purchases";
import { useSession } from "@/providers/session";
import { messageOf, post, type Access } from "@/lib/api";
import { storeFor, storeUnavailableReason } from "@/lib/purchases";
import { useResource } from "@/hooks/use-resource";
import { Button, ResourceState, Screen, ui } from "@/components/course-ui";
import { SimulatedCheckout } from "@/components/simulated-checkout";

const billingPeriods: Record<string, string> = {
  P1W: "semanal",
  P1M: "mensal",
  P2M: "a cada dois meses",
  P3M: "trimestral",
  P6M: "semestral",
  P1Y: "anual",
};
export default function Checkout() {
  const { courseId } = useLocalSearchParams<{ courseId?: string }>();
  const [feedback, setFeedback] = useState("");
  const storeReason = storeUnavailableReason();
  /** Enrolls in the pending course once access is active. */
  async function finish(access: Access) {
    if (!access.active) {
      setFeedback(
        "A compra ainda não foi confirmada. Use Restaurar compras para consultar novamente.",
      );
      return;
    }
    if (courseId) {
      await post(`learning/courses/${courseId}/enroll`);
      router.replace({ pathname: "/courses/[id]", params: { id: courseId } });
    } else setFeedback("Sua assinatura está ativa.");
  }
  return (
    <Screen>
      <Text style={ui.title}>Seu próximo{"\n"}capítulo começa aqui.</Text>
      <Text style={ui.body}>
        Uma assinatura para se matricular nos cursos e acompanhar suas aulas na
        web e no celular.
      </Text>
      {storeReason ? (
        <WithoutStore reason={storeReason} finish={finish} />
      ) : (
        <StoreCheckout finish={finish} setFeedback={setFeedback} />
      )}
      {!!feedback && (
        <Text accessibilityRole="alert" style={ui.body}>
          {feedback}
        </Text>
      )}
    </Screen>
  );
}
/** Expo Go and web: simulated checkout when the server allows it. */
function WithoutStore({
  reason,
  finish,
}: {
  reason: string;
  finish: (access: Access) => Promise<void>;
}) {
  const access = useResource<Access>("mobile/access");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (access.loading || access.error)
    return (
      <ResourceState
        loading={access.loading}
        error={access.error}
        retry={() => {
          void access.reload();
        }}
      />
    );
  if (access.data?.active)
    return (
      <>
        <Text style={ui.body}>Sua assinatura está ativa.</Text>
        {error && <Text style={ui.error}>{error}</Text>}
        <Button
          title="Continuar"
          busy={busy}
          onPress={() => {
            setBusy(true);
            setError(null);
            finish(access.data!)
              .catch((cause) => setError(messageOf(cause)))
              .finally(() => setBusy(false));
          }}
        />
      </>
    );
  if (access.data?.simulated) return <SimulatedCheckout onPaid={finish} />;
  return <Text style={ui.error}>{reason}</Text>;
}
/** Installed app: subscription through the App Store or Google Play. */
function StoreCheckout({
  finish,
  setFeedback,
}: {
  finish: (access: Access) => Promise<void>;
  setFeedback: (message: string) => void;
}) {
  const { user } = useSession();
  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [managementURL, setManagementURL] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    void storeFor(user!.userId)
      .then(async (store) => {
        const [offerings, info] = await Promise.all([
          store.getOfferings(),
          store.getCustomerInfo(),
        ]);
        if (active) {
          setPackages(offerings.current?.availablePackages ?? []);
          setManagementURL(info.managementURL);
        }
      })
      .catch((cause) => {
        if (active) setError(messageOf(cause));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, attempt]);
  async function purchase(item?: PurchasesPackage) {
    setBusy(true);
    setError(null);
    setFeedback("");
    try {
      const store = await storeFor(user!.userId);
      if (item) await store.purchasePackage(item);
      else await store.restorePurchases();
      const access = await post<Access>("mobile/access/sync");
      await finish(access);
      if (access.active) setAttempt((value) => value + 1);
    } catch (cause) {
      if (
        !(
          cause &&
          typeof cause === "object" &&
          "userCancelled" in cause &&
          cause.userCancelled
        )
      )
        setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <ResourceState
        loading={loading}
        error={error}
        retry={() => {
          setLoading(true);
          setError(null);
          setAttempt((value) => value + 1);
        }}
      />
      {packages.map((item) => (
        <View key={item.identifier} style={ui.card}>
          <Text style={ui.heading}>{item.product.title}</Text>
          <Text style={ui.body}>{item.product.description}</Text>
          <Text style={ui.title}>{item.product.priceString}</Text>
          <Text style={ui.small}>
            Período de cobrança:{" "}
            {billingPeriods[item.product.subscriptionPeriod || ""] ||
              "conforme informado pela loja"}
            . A assinatura é renovada automaticamente até o cancelamento nas
            configurações da loja.
          </Text>
          <Button
            title="Assinar pela loja"
            busy={busy}
            onPress={() => {
              void purchase(item);
            }}
          />
        </View>
      ))}
      {!loading && !error && !packages.length && (
        <Text style={ui.body}>Nenhum plano disponível no momento.</Text>
      )}
      <Button
        title="Restaurar compras"
        secondary
        busy={busy}
        onPress={() => {
          void purchase();
        }}
      />
      {managementURL && (
        <Button
          title="Gerenciar assinatura"
          secondary
          onPress={() => {
            void Linking.openURL(managementURL).catch((cause) =>
              setError(messageOf(cause)),
            );
          }}
        />
      )}
    </>
  );
}
