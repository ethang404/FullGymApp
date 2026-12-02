import { View, Text, StyleSheet, ScrollView, RefreshControl, TextInput, TouchableOpacity } from "react-native";
import { useMemo, useState } from "react";
import { router } from "expo-router";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import { useTheme } from "@/theme/ThemeProvider";
import { fonts } from "@/theme/typography";
import { ScreenState } from "@/components/ScreenState";
import Screen from "@/components/Screen";
import SegmentedControl from "@/components/SegmentedControl";
import { HorizontalList } from "@/components/HorizontalList";

import { useFriends } from "@/features/friends/hooks/useFriends";
import { FriendAvatar, getDisplayName } from "@/features/friends/components/FriendAvatar";
import { useMyGroups } from "@/features/groups/hooks/useMyGroups";
import { GroupCard, GROUP_CARD_WIDTH } from "@/features/groups/components/GroupCard";
import { useFeed } from "@/features/posts/hooks/useFeed";
import { PostCard } from "@/features/posts/components/PostCard";

//only ever allows these exact strings. Nothing else (as const)
const TABS = ["community", "explore"] as const;
type CommunityTab = (typeof TABS)[number];

const TAB_LABELS: Record<CommunityTab, string> = {
	community: "Friends & Groups",
	explore: "Explore",
};

const ROW_GAP = 12;

// Social hub: my squads, friends and their activity - or Explore (finding new people/groups/posts)
export default function Community() {
	const { theme } = useTheme();
	const [tab, setTab] = useState<CommunityTab>("community");
	const [search, setSearch] = useState("");

	const friends = useFriends();
	const groups = useMyGroups(); //groups.groups is only my active groups - invites are in groups.invites
	const feed = useFeed();

	// search narrows the squads + friends rows on this device; the feed isn't filtered
	// TODO: on Explore, search should hit the server instead (searchGroups / user search)
	const query = search.trim().toLowerCase();
	const shownGroups = query
		? groups.groups.filter((g) => g.name.toLowerCase().includes(query) || g.description?.toLowerCase().includes(query))
		: groups.groups;
	const shownFriends = query
		? friends.friends.filter((f) => getDisplayName(f).toLowerCase().includes(query) || f.user_name.toLowerCase().includes(query))
		: friends.friends;

	const refreshAll = () => {
		friends.refresh();
		groups.refresh();
		//feed.refresh();
	};

	const styles = useMemo(
		() =>
			StyleSheet.create({
				// Top: title, tabs, search
				top: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, gap: 14 },
				titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
				pageTitle: {
					fontSize: 28,
					lineHeight: 34,
					fontFamily: fonts.headingHeavy,
					color: theme.text,
				},
				searchRow: { flexDirection: "row", gap: 10 },
				searchBox: {
					flex: 1,
					flexDirection: "row",
					alignItems: "center",
					gap: 10,
					backgroundColor: theme.cardBg,
					borderRadius: 12,
					paddingHorizontal: 14,
				},
				searchInput: { flex: 1, paddingVertical: 12, fontSize: 15, color: theme.text },
				iconBtn: {
					width: 48,
					borderRadius: 12,
					backgroundColor: theme.cardBg,
					alignItems: "center",
					justifyContent: "center",
				},

				body: { flex: 1 },
				//bottom padding so the floating Share button never covers the last post
				scrollContent: { paddingTop: 8, paddingBottom: 110, gap: 28 },
				section: { gap: 12 },
				sectionHeader: {
					flexDirection: "row",
					alignItems: "center",
					justifyContent: "space-between",
					paddingHorizontal: 16,
				},
				sectionTitle: {
					fontSize: 22,
					lineHeight: 28,
					fontFamily: fonts.heading,
					color: theme.text,
				},
				sectionAction: { flexDirection: "row", alignItems: "center", gap: 6 },
				sectionActionText: { fontSize: 14, fontWeight: "600", color: theme.primary },
				emptyText: { fontSize: 13, color: theme.textTertiary, paddingHorizontal: 16 },
				feedList: { paddingHorizontal: 16, gap: 16 },

				// Floating "Share Activity" button
				fab: {
					position: "absolute",
					right: 16,
					bottom: 16,
					flexDirection: "row",
					alignItems: "center",
					gap: 10,
					backgroundColor: theme.primary,
					borderRadius: 999,
					paddingHorizontal: 22,
					paddingVertical: 14,
					shadowColor: theme.shadowColor,
					shadowOpacity: 0.3,
					shadowRadius: 8,
					shadowOffset: { width: 0, height: 4 },
					elevation: 6,
				},
				fabText: { fontSize: 15, fontWeight: "700", color: theme.textInverse },
			}),
		[theme],
	);

	// Section title with an optional "Manage >" / "View All" link on the right
	const sectionHeader = (title: string, action?: { label: string; onPress: () => void; chevron?: boolean }) => (
		<View style={styles.sectionHeader}>
			<Text style={styles.sectionTitle}>{title}</Text>
			{action ? (
				<TouchableOpacity style={styles.sectionAction} onPress={action.onPress} hitSlop={8}>
					<Text style={styles.sectionActionText}>{action.label}</Text>
					{action.chevron ? <FontAwesome5 name="chevron-right" size={11} color={theme.primary} /> : null}
				</TouchableOpacity>
			) : null}
		</View>
	);

	return (
		<Screen>
			<View style={styles.top}>
				<View style={styles.titleRow}>
					<Text style={styles.pageTitle}>Community</Text>
					{/* TODO: notifications (friend requests, group invites - groups.invites already has these) */}
					<TouchableOpacity hitSlop={10} onPress={() => {}}>
						<FontAwesome5 name="bell" size={20} color={theme.text} />
					</TouchableOpacity>
				</View>
				<SegmentedControl options={TABS} value={tab} onChange={setTab} labels={TAB_LABELS} />
				<View style={styles.searchRow}>
					<View style={styles.searchBox}>
						<FontAwesome5 name="search" size={14} color={theme.textMuted} />
						<TextInput
							style={styles.searchInput}
							value={search}
							onChangeText={setSearch}
							placeholder="Search friends, squads..."
							placeholderTextColor={theme.inputPlaceholder}
							autoCapitalize="none"
							autoCorrect={false}
							returnKeyType="search"
							clearButtonMode="while-editing"
						/>
					</View>
				</View>
			</View>

			<View style={styles.body}>
				{tab === "community" ? (
					<ScreenState
						loading={friends.loading || groups.loading}
						error={friends.error || groups.error}
						onRetry={() => {
							friends.refetch();
							groups.refetch();
						}}
						errorTitle="Couldn't load your friends and groups"
					>
						<ScrollView
							contentContainerStyle={styles.scrollContent}
							showsVerticalScrollIndicator={false}
							keyboardShouldPersistTaps="handled"
							refreshControl={
								<RefreshControl
									refreshing={friends.refreshing || groups.refreshing /*||  feed.refreshing */}
									onRefresh={refreshAll}
									tintColor={theme.primary}
								/>
							}
						>
							{/* Active Squads */}
							<View style={styles.section}>
								{/* Expanded view elsewhere to show squad invites and whatnot */}
								{sectionHeader("Your Squads", { label: "Manage", onPress: () => {}, chevron: true })}
								{shownGroups.length > 0 ? (
									<HorizontalList
										data={shownGroups}
										keyExtractor={(group) => String(group.id)}
										gap={ROW_GAP}
										snapInterval={GROUP_CARD_WIDTH + ROW_GAP}
										renderItem={({ item: group }) => (
											<GroupCard
												group={group}
												onPress={() =>
													router.push({ pathname: "/(protected)/groups/[group_id]", params: { group_id: group.id } })
												}
											/>
										)}
									/>
								) : (
									<Text style={styles.emptyText}>{query ? "No squads match your search" : "You're not in any squads yet"}</Text>
								)}
							</View>

							<View style={styles.section}>
								{/* Show all friends elsewhere + friend invites and whatnot*/}
								{sectionHeader("Friends", { label: "View All", onPress: () => {} })}
								{shownFriends.length > 0 ? (
									<HorizontalList
										data={shownFriends}
										keyExtractor={(friend) => String(friend.user_id)}
										gap={4}
										renderItem={({ item: friend }) => (
											<FriendAvatar
												user={friend}
												onPress={() =>
													router.push({
														pathname: "/(protected)/friends/[friend_id]",
														params: { friend_id: friend.user_id },
													})
												}
											/>
										)}
									/>
								) : (
									<Text style={styles.emptyText}>
										{query ? "No friends match your search" : "You have no friends at the moment"}
									</Text>
								)}
							</View>

							{/* Community Feed-do later, query over all friends/groups posts for me */}
							<View style={styles.section}>{sectionHeader("Community Feed")}</View>
						</ScrollView>
					</ScreenState>
				) : (
					<ScreenState
						empty
						emptyIcon="compass"
						emptyTitle="Nothing to explore yet"
						emptySubtitle="Public posts, people and groups to join will show up here."
					>
						{null}
					</ScreenState>
				)}
			</View>
		</Screen>
	);
}
