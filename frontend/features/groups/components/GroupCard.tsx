import { View, Text, StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { useMemo } from "react";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useTheme } from "@/theme/ThemeProvider";
import { PressableScale } from "@/components/PressableScale";
import type { Group } from "../types";

// Card width in the "Your Squads" row. Narrower than the screen so the next card peeks in,
// which is what tells people the row scrolls. Export so the row can snap by it.
export const GROUP_CARD_WIDTH = 240;

interface GroupCardProps {
	group: Group;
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
					height: 140,
					backgroundColor: theme.cardBg,
					borderRadius: 14,
					padding: 14,
					gap: 10,
				},
				iconBox: {
					width: 34,
					height: 34,
					borderRadius: 9,
					backgroundColor: theme.cardBgAlt,
					alignItems: "center",
					justifyContent: "center",
				},
				name: { color: theme.text, fontSize: 16, fontWeight: "700" },
				description: { color: theme.textMuted, fontSize: 13 },
			}),
		[theme],
	);

	return (
		<PressableScale style={[styles.card, style]} onPress={onPress}>
			<View style={styles.iconBox}>
				<FontAwesome5 name="users" size={14} color={theme.primary} />
			</View>
			<View>
				<Text style={styles.name} numberOfLines={1}>
					{group.name}
				</Text>
				{group.description ? (
					<Text style={styles.description} numberOfLines={2}>
						{group.description}
					</Text>
				) : null}
			</View>
		</PressableScale>
	);
}
