import { useMemo, type ReactNode } from "react";
import { Text, FlatList, StyleSheet, RefreshControl, type StyleProp, type ViewStyle } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import type { PublicUser } from "../types";
import { UserRow } from "./UserRow";

interface UserListProps<T extends PublicUser> {
	users: T[];
	/** Tapping a row. Leave out for a list you can't tap into. */
	onPressUser?: (user: T) => void;

	renderRight?: (user: T) => ReactNode; //render something on right of row

	emptyText?: string; //nothing rendered

	//used for refreshing this list
	refreshing?: boolean;
	onRefresh?: () => void;

	//header of list (friends or groups etc.)
	header?: ReactNode;
	contentContainerStyle?: StyleProp<ViewStyle>;
}

// A vertical list of people: friends, search results, group members etc. Each row is a UserRow.
export function UserList<T extends PublicUser>({
	users,
	onPressUser,
	renderRight,
	emptyText = "No one here yet",
	refreshing,
	onRefresh,
	header,
	contentContainerStyle,
}: UserListProps<T>) {
	const { theme } = useTheme();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				content: { padding: 16, paddingBottom: 32, gap: 10 },
				empty: { fontSize: 13, color: theme.textTertiary, textAlign: "center", marginTop: 24 },
			}),
		[theme],
	);

	return (
		<FlatList
			data={users}
			keyExtractor={(u) => String(u.user_id)}
			renderItem={({ item }) => <UserRow user={item} onPress={onPressUser ? () => onPressUser(item) : undefined} right={renderRight?.(item)} />}
			ListHeaderComponent={header ? <>{header}</> : null}
			ListEmptyComponent={<Text style={styles.empty}>{emptyText}</Text>}
			contentContainerStyle={[styles.content, contentContainerStyle]}
			showsVerticalScrollIndicator={false}
			keyboardShouldPersistTaps="handled"
			refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={theme.primary} /> : undefined}
		/>
	);
}
