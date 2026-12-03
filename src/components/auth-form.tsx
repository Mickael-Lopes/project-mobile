import { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { Link, router } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { useSession } from "@/providers/session";
import { messageOf } from "@/lib/api";
import { enableNotifications } from "@/lib/notifications";
import { Button, colors, Screen, ui } from "./course-ui";
export function AuthForm({ register = false }: { register?: boolean }) {
  const session = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);
  async function submit() {
    if (!email.trim() || !password || (register && !name.trim())) {
      setError("Preencha todos os campos.");
      return;
    }
    if (register && password.length < 8) {
      setError("Use uma senha com pelo menos 8 caracteres.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      if (register) {
        await session.register(name, email, password);
        void enableNotifications().catch(() => undefined);
      } else await session.signIn(email, password);
      router.replace("/(tabs)");
    } catch (cause) {
      setError(messageOf(cause));
    } finally {
      setBusy(false);
    }
  }
  return (
    <SafeAreaView
      style={ui.screen}
      edges={register ? ["bottom"] : ["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Screen>
          <Text
            style={{
              fontSize: 29,
              letterSpacing: -1,
              color: colors.green,
              fontWeight: "700",
              marginTop: 20,
            }}
          >
            lumina.
          </Text>
          <View
            style={{
              backgroundColor: colors.lime,
              padding: 28,
              borderRadius: 24,
              gap: 12,
              marginVertical: 12,
            }}
          >
            <Text style={ui.title}>
              {register
                ? "Seu próximo passo\ncomeça aqui."
                : "Aprenda hoje.\nTransforme amanhã."}
            </Text>
            <Text style={ui.body}>
              Trilhas e cursos para continuar evoluindo, onde você estiver.
            </Text>
          </View>
          <Text style={ui.heading}>
            {register ? "Crie sua conta" : "Entre na sua conta"}
          </Text>
          {register && (
            <>
              <Text style={ui.small}>Nome</Text>
              <TextInput
                accessibilityLabel="Nome"
                style={ui.input}
                value={name}
                onChangeText={setName}
                autoComplete="name"
                maxLength={100}
              />
            </>
          )}
          <Text style={ui.small}>E-mail</Text>
          <TextInput
            accessibilityLabel="E-mail"
            style={ui.input}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            maxLength={254}
          />
          <View style={ui.row}>
            <Text style={ui.small}>Senha</Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => setVisible(!visible)}
            >
              <Text style={{ color: colors.green }}>
                {visible ? "Ocultar" : "Mostrar"}
              </Text>
            </Pressable>
          </View>
          <TextInput
            accessibilityLabel="Senha"
            style={ui.input}
            value={password}
            onChangeText={setPassword}
            secureTextEntry={!visible}
            autoCapitalize="none"
            autoComplete={register ? "new-password" : "current-password"}
            maxLength={72}
            onSubmitEditing={() => {
              void submit();
            }}
          />
          {error && (
            <Text accessibilityRole="alert" style={ui.error}>
              {error}
            </Text>
          )}
          <Button
            title={register ? "Criar conta" : "Entrar"}
            busy={busy}
            onPress={() => {
              void submit();
            }}
          />
          <Link
            href={register ? "/sign-in" : "/register"}
            style={[ui.link, { textAlign: "center" }]}
          >
            {register ? "Já tenho uma conta" : "Criar uma conta"}
          </Link>
        </Screen>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
