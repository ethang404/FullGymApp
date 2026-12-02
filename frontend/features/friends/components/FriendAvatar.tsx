import { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import { PressableScale } from "@/components/PressableScale";
import type { PublicUser } from "../types";

//Functions/display for showing icon of a Friend like "EG" or something

// Width of one avatar in the "Friends Activity" row (circle + name under it).
export const FRIEND_AVATAR_WIDTH = 84;

//ex: "Marcus Vance" -> "MV"; no real name -> first two letters of the username
export function getInitials(user: PublicUser): string {
	const first = user.first_name?.trim();
	const last = user.last_name?.trim();
	if (first && last) return (first[0] + last[0]).toUpperCase();
	if (first) return first.slice(0, 2).toUpperCase();
	return user.user_name.slice(0, 2).toUpperCase();
}

//ex: "Marcus Vance", or the username if they haven't set a name
export function getDisplayName(user: PublicUser): string {
	const name = [user.first_name, user.last_name].filter(Boolean).join(" ").trim();
	return name || user.user_name;
}

// One friend in a horizontal row: initials circle with their name underneath
export function FriendAvatar({ user, onPress }: { user: PublicUser; onPress?: () => void }) {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				wrap: { width: FRIEND_AVATAR_WIDTH, alignItems: "center", gap: 8 },
				circle: {
					width: 60,
					height: 60,
					borderRadius: 30,
					backgroundColor: theme.cardBgAlt,
					alignItems: "center",
					justifyContent: "center",
				},
				initials: { fontSize: 16, fontWeight: "700", color: theme.primary },
				name: { fontSize: 13, fontWeight: "600", color: theme.text, textAlign: "center" },
			}),
		[theme],
	);

	return (
		<PressableScale style={styles.wrap} onPress={onPress} disabled={!onPress}>
			<View style={styles.circle}>
				<Text style={styles.initials}>{getInitials(user)}</Text>
			</View>
			<Text style={styles.name} numberOfLines={1}>
				{getDisplayName(user)}
			</Text>
		</PressableScale>
	);
}
