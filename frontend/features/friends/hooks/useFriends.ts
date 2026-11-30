import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { log } from "@/utils/log";
import { toast } from "@/utils/toast";
import type { Friend } from "@/features/friends/types";
import { getFriends } from "@/features/friends/api";

//Loads a list of Friends
export function useFriends() {
	const [friends, setFriends] = useState<Friend[]>([]);

	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState(false);

	const fetchFriends = useCallback(async (isRefresh = false) => {
		try {
			setFriends(await getFriends());
			setError(false);
		} catch (e) {
			log.error("Get Friends fetch failed:", e);
			if (isRefresh) toast.error("Couldn't refresh. Pull down to try again.");
			else setError(true);
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	}, []);

	useFocusEffect(
		useCallback(() => {
			fetchFriends();
		}, [fetchFriends]),
	);

	// pull to refresh: a failure shows a toast instead of replacing the diary with an error
	const refresh = () => {
		setRefreshing(true);
		fetchFriends(true);
	};

	return { friends, loading, refreshing, error, refetch: fetchFriends, refresh };
}
