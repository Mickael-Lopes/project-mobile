import { useEvent } from "expo";
import { useVideoPlayer, VideoView } from "expo-video";
import { Text, View } from "react-native";
import { ui } from "./course-ui";
export function LessonVideo({ url }: { url: string }) {
  const player = useVideoPlayer(url);
  const { status, error } = useEvent(player, "statusChange", {
    status: player.status,
  });
  return (
    <View style={{ gap: 10 }}>
      <VideoView
        player={player}
        nativeControls
        style={{ width: "100%", aspectRatio: 16 / 9, borderRadius: 16 }}
      />
      {status === "error" && (
        <Text style={ui.error}>
          {error?.message || "Não foi possível carregar o vídeo."}
        </Text>
      )}
    </View>
  );
}
