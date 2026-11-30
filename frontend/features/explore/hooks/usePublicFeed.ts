import type { Post } from "@/features/posts/types";

// Public posts, for the Community tab's Explore segment. Explore has no endpoints of its own - it
// pulls from features/posts (the feed) and later groups/friends (discover groups, find people).
// Placeholder: same shape as the other list hooks so the screen can be wired up now.
// TODO: fetch with getPublicFeed() from posts/api + useFocusEffect, and loadMore() for the createdAt cursor.
export function usePublicFeed() {
	const list: Post[] = [];

	return {
		list,
		loading: false,
		refreshing: false,
		error: false,
		refetch: async () => {},
		refresh: () => {},
	};
}
