import { View, Text, StyleSheet, SectionList, type SectionListData } from "react-native";
import { useMemo, useState } from "react";
import { useTheme } from "@/theme/ThemeProvider";
import { fonts } from "@/theme/typography";
import { ScreenState } from "@/components/ScreenState";
import Screen from "@/components/Screen";
import SegmentedControl from "@/components/SegmentedControl";

import { useFriends } from "@/features/friends/hooks/useFriends";
import { UserRow } from "@/features/friends/components/UserRow";
import type { Friend } from "@/features/friends/types";
import { useMyGroups } from "@/features/groups/hooks/useMyGroups";
import { GroupCard } from "@/features/groups/components/GroupCard";
import type { MyGroup } from "@/features/groups/types";

//only ever allows these exact strings. Nothing else (as const)
const TABS = ["community", "explore"] as const;
type CommunityTab = (typeof TABS)[number];

const TAB_LABELS: Record<CommunityTab, string> = {
	community: "Friends & Groups",
	explore: "Explore",
};

//Every item is a Friend or group or Post
type CommunityItem = Friend | MyGroup;

type CommunitySection = { key: string; title: string; fallback: string };

// Social hub: my friends + groups, or Explore (finding new people/groups/posts)
export default function Community() {
	const { theme } = useTheme();
	const [tab, setTab] = useState<CommunityTab>("community");

	const friends = useFriends();
	const groups = useMyGroups();
	//const feed = usePosts();

	const styles = useMemo(
		() =>
			StyleSheet.create({
				top: { paddingHorizontal: 16, paddingTop: 16, gap: 16 },
				pageTitle: {
					fontSize: 28,
					lineHeight: 34,
					fontFamily: fonts.headingHeavy,
					color: theme.text,
				},
				body: { flex: 1 },
				listContent: { paddingHorizontal: 16, paddingBottom: 32 },
				sectionLabel: {
					fontSize: 15,
					fontWeight: "700",
					color: theme.primary,
					paddingTop: 16,
					paddingBottom: 8,
					//section labels stick to the top while you scroll their section (iOS) - the background
					//keeps rows from showing through as they slide under it
					backgroundColor: theme.background,
				},
				emptyText: { fontSize: 13, color: theme.textTertiary },
				separator: { height: 10 },
			}),
		[theme],
	);

	//each section is a community Item (what rows are)
	//and Community Section is extra fields on each section if given
	const sections: SectionListData<CommunityItem, CommunitySection>[] = [
		{
			key: "friends",
			title: "Friends",
			fallback: "You have no friends at the moment",
			data: friends.friends,
			//only needs to be unique within this section - SectionList puts the section's key in front
			keyExtractor: (item) => String((item as Friend).user_id),
			renderItem: ({ item }) => <UserRow user={item as Friend} onPress={() => {}} />,
		},
		{
			key: "groups",
			title: "Groups",
			fallback: "You're in no groups at the moment",
			data: groups.groups,
			keyExtractor: (item) => String((item as MyGroup).id),
			renderItem: ({ item }) => <GroupCard group={item as MyGroup} style={{ width: "100%" }} />,
		},
		//Add feed/posts here
	];

	return (
		<Screen>
			<View style={styles.top}>
				<Text style={styles.pageTitle}>Community</Text>
				<SegmentedControl options={TABS} value={tab} onChange={setTab} labels={TAB_LABELS} />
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
						<SectionList<CommunityItem, CommunitySection>
							sections={sections}
							renderSectionHeader={({ section }) => <Text style={styles.sectionLabel}>{section.title}</Text>}
							//an empty section still shows its label - put its fallback text under it
							renderSectionFooter={({ section }) =>
								section.data.length === 0 ? <Text style={styles.emptyText}>{section.fallback}</Text> : null
							}
							ItemSeparatorComponent={() => <View style={styles.separator} />}
							contentContainerStyle={styles.listContent}
							showsVerticalScrollIndicator={false}
							refreshing={friends.refreshing || groups.refreshing}
							onRefresh={() => {
								friends.refresh();
								groups.refresh();
							}}
						/>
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
