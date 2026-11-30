import { useMemo, type ReactNode } from "react";
import { View, Text, StyleSheet } from "react-native";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useTheme } from "@/theme/ThemeProvider";
import { PressableScale } from "@/components/PressableScale";
import type { PublicUser } from "../types";

interface UserRowProps {
	user: PublicUser;
	/** Tapping the row. Leave out for a row you can't tap into. */
	onPress?: () => void;
	/** Something on the right instead of the chevron: an "Add" button, Accept/Decline, a role... */
	right?: ReactNode;
}

// One person: avatar initial, username, chevron (or `right`). No list of its own, so it can go in any list:
// UserList's FlatList, or a SectionList like the Community tab.
export function UserRow({ user, onPress, right }: UserRowProps) {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				row: {
					flexDirection: "row",
					alignItems: "center",
					backgroundColor: theme.cardBg,
					borderRadius: 9999,
					padding: 8,
					borderWidth: 1,
					borderColor: theme.border,
					gap: 12,
				},
				rowPressed: { borderColor: theme.primary },
				avatar: {
					width: 40,
					height: 40,
					borderRadius: 20,
					backgroundColor: theme.cardBgAlt,
					alignItems: "center",
					justifyContent: "center",
					borderWidth: 1,
					borderColor: theme.border,
				},
				initial: { fontSize: 15, fontWeight: "700", color: theme.primary },
				name: { fontSize: 15, fontWeight: "700", color: theme.text },
				right: { marginLeft: "auto", marginRight: 30 },
			}),
		[theme],
	);

	return (
		<PressableScale style={styles.row} pressedStyle={styles.rowPressed} onPress={onPress} disabled={!onPress}>
			<View style={styles.avatar}>
				<Text style={styles.initial}>{user.user_name.charAt(0).toUpperCase()}</Text>
			</View>
			<View style={{ flex: 1 }}>
				<Text style={styles.name} numberOfLines={1}>
					{user.user_name}
				</Text>
			</View>
			<View style={styles.right}>
				{right ?? (onPress ? <FontAwesome5 name="chevron-right" size={12} color={theme.primary} /> : null)}
			</View>
		</PressableScale>
	);
}
