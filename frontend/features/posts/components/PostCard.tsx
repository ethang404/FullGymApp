import { View, Text, StyleSheet } from "react-native";
import { useMemo } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import type { Post } from "../types";
import { PostActions } from "./PostActions";

// One post in any feed (Explore, a group, a profile). Placeholder: caption + action footer for now.
// TODO: author header, workout/recipe attachment (from workout_id / recipe_id), real like/comment counts.
export function PostCard({ post }: { post: Post }) {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				card: { backgroundColor: theme.cardBg, borderRadius: 14, padding: 14 },
				caption: { color: theme.text, fontSize: 14 },
			}),
		[theme],
	);

	return (
		<View style={styles.card}>
			<Text style={styles.caption}>{post.caption ?? ""}</Text>
			<PostActions />
		</View>
	);
}
