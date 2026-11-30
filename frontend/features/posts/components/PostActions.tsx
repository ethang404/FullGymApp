import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useTheme } from "@/theme/ThemeProvider";

// The like + comment footer under a post. Placeholder: static icons and counts.
// TODO: tap to like/unlike (optimistic count), tap comments -> comments sheet, "Save Meal" on recipe posts.
export function PostActions({ likeCount = 0, commentCount = 0 }: { likeCount?: number; commentCount?: number }) {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				row: { flexDirection: "row", gap: 18, marginTop: 10 },
				action: { flexDirection: "row", alignItems: "center", gap: 6 },
				count: { color: theme.textMuted, fontSize: 13 },
			}),
		[theme],
	);

	return (
		<View style={styles.row}>
			<View style={styles.action}>
				<FontAwesome5 name="heart" size={14} color={theme.textMuted} />
				<Text style={styles.count}>{likeCount}</Text>
			</View>
			<View style={styles.action}>
				<FontAwesome5 name="comment" size={14} color={theme.textMuted} />
				<Text style={styles.count}>{commentCount}</Text>
			</View>
		</View>
	);
}
