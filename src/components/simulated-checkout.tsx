import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { messageOf, post, type Access, type Plan } from "@/lib/api";
import { useResource } from "@/hooks/use-resource";
import { Button, colors, ResourceState, ui } from "@/components/course-ui";

const methods = ["PIX", "Cartão de crédito", "Boleto"] as const;
const price = (value: string) =>
  `R$ ${Number(value).toFixed(2).replace(".", ",")}`;
const duration = (months: number) =>
  months === 1 ? "1 mês" : months === 12 ? "12 meses (1 ano)" : `${months} meses`;

/** Demo checkout for Expo Go: records a SIM- payment, no real charge. */
export function SimulatedCheckout({
  onPaid,
}: {
  onPaid: (access: Access) => Promise<void>;
}) {
  const plans = useResource<Plan[]>("mobile/plans");
  const [planId, setPlanId] = useState<number | null>(null);
  const [method, setMethod] = useState<(typeof methods)[number]>("PIX");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const selected = plans.data?.find((plan) => plan.id === planId);
  async function pay() {
    if (!selected) return;
    setBusy(true);
    setError(null);
    try {
      await onPaid(
        await post<Access>("mobile/checkout/simulated", {
          planId: selected.id,
          method,
        }),
      );
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <View style={[ui.card, { backgroundColor: colors.lime }]}>
        <Text style={ui.small}>
          Pagamento simulado para demonstração. Nenhum valor é cobrado e nenhum
          dado bancário é solicitado.
        </Text>
      </View>
      <ResourceState
        loading={plans.loading}
        error={plans.error}
        retry={() => {
          void plans.reload();
        }}
      />
      {plans.data?.map((plan) => {
        const active = plan.id === planId;
        return (
          <Pressable
            key={plan.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: active }}
            onPress={() => setPlanId(plan.id)}
            style={[
              ui.card,
              active && { borderColor: colors.green, borderWidth: 2 },
            ]}
          >
            <Text style={ui.heading}>{plan.name}</Text>
            <Text style={ui.body}>{plan.description}</Text>
            <Text style={ui.title}>{price(plan.price)}</Text>
            <Text style={ui.small}>Acesso por {duration(plan.durationMonths)}</Text>
          </Pressable>
        );
      })}
      {selected && (
        <>
          <Text style={ui.heading}>Forma de pagamento</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {methods.map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected: method === value }}
                onPress={() => setMethod(value)}
                style={{
                  paddingHorizontal: 18,
                  paddingVertical: 12,
                  borderRadius: 24,
                  backgroundColor: method === value ? colors.green : "#E8EEE3",
                }}
              >
                <Text
                  style={{
                    color: method === value ? colors.white : colors.ink,
                    fontWeight: "600",
                  }}
                >
                  {value}
                </Text>
              </Pressable>
            ))}
          </View>
          {error && (
            <Text accessibilityRole="alert" style={ui.error}>
              {error}
            </Text>
          )}
          <Button
            title={`Pagar ${price(selected.price)} (simulado)`}
            busy={busy}
            onPress={() => {
              void pay();
            }}
          />
        </>
      )}
    </>
  );
}
