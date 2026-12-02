import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { useMemo } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useTheme } from "@/theme/ThemeProvider";
import { PressableScale } from "@/components/PressableScale";
import type { Group, GroupRole } from "../types";

// Card width in the "Your Squads" row. Narrower than the screen so the next card peeks in,
// which is what tells people the row scrolls. Export so the row can snap by it.
export const GROUP_CARD_WIDTH = 280;

const ROLE_LABELS: Record<GroupRole, string> = {
	owner: "Leader",
	admin: "Admin",
	member: "Member",
};

interface GroupCardProps {
	/** A MyGroup (has my role) shows a role badge; a plain Group (search results) doesn't. */
	group: Group & { role?: GroupRole };
	onPress?: () => void;
	/** Overrides, e.g. { width: "100%" } to use the card in a vertical list instead of a row. */
	style?: StyleProp<ViewStyle>;
}

export function GroupCard({ group, onPress, style }: GroupCardProps) {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				card: {
					width: GROUP_CARD_WIDTH,
					minHeight: 150,
					backgroundColor: theme.cardBg,
					borderRadius: 16,
					padding: 16,
					gap: 10,
				},
				header: {
					flexDirection: "row",
					justifyContent: "space-between",
					alignItems: "center",
				},
				badge: {
					borderRadius: 6,
					paddingHorizontal: 8,
					paddingVertical: 4,
					backgroundColor: theme.cardBgAlt,
				},
				badgeLeader: { backgroundColor: theme.primary },
				badgeText: { fontSize: 12, fontWeight: "600", color: theme.textMuted },
				badgeTextLeader: { color: theme.textInverse },
				members: { flexDirection: "row", alignItems: "center", gap: 6, marginLeft: "auto" },
				memberText: { fontSize: 13, color: theme.textMuted },
				name: { color: theme.text, fontSize: 17, fontWeight: "700" },
				description: { color: theme.textSecondary, fontSize: 14, lineHeight: 20 },
			}),
		[theme],
	);

	const isLeader = group.role === "owner";

	return (
		<PressableScale style={[styles.card, style]} onPress={onPress} disabled={!onPress}>
			<View style={styles.header}>
				{group.role ? (
					<View style={[styles.badge, isLeader && styles.badgeLeader]}>
						<Text style={[styles.badgeText, isLeader && styles.badgeTextLeader]}>{ROLE_LABELS[group.role]}</Text>
					</View>
				) : null}
				{group.member_count != null ? (
					<View style={styles.members}>
						<FontAwesome5 name="user-friends" size={12} color={theme.textMuted} />
						<Text style={styles.memberText}>
							{group.member_count} {group.member_count === 1 ? "member" : "members"}
						</Text>
					</View>
				) : null}
			</View>
			<Text style={styles.name} numberOfLines={1}>
				{group.name}
			</Text>
			{group.description ? (
				<Text style={styles.description} numberOfLines={2}>
					{group.description}
				</Text>
			) : null}
		</PressableScale>
	);
}
