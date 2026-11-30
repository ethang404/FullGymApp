import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { log } from "@/utils/log";
import { toast } from "@/utils/toast";
import type { MyGroup } from "../types";
import { getMyGroups } from "../api";

// Groups I'm in, plus groups that have invited me. Same shape as useFriends.
export function useMyGroups() {
	const [groups, setGroups] = useState<MyGroup[]>([]);
	const [invites, setInvites] = useState<MyGroup[]>([]);

	const [loading, setLoading] = useState(true);
	const [refreshing, setRefreshing] = useState(false);
	const [error, setError] = useState(false);

	const fetchGroups = useCallback(async (isRefresh = false) => {
		try {
			const { active, invited } = await getMyGroups();
			setGroups(active);
			setInvites(invited);
			setError(false);
		} catch (e) {
			log.error("Get my groups fetch failed:", e);
			if (isRefresh) toast.error("Couldn't refresh. Pull down to try again.");
			else setError(true);
		} finally {
			setLoading(false);
			setRefreshing(false);
		}
	}, []);

	useFocusEffect(
		useCallback(() => {
			fetchGroups();
		}, [fetchGroups]),
	);

	// pull to refresh: a failure shows a toast instead of replacing the list with an error
	const refresh = () => {
		setRefreshing(true);
		fetchGroups(true);
	};

	return { groups, invites, loading, refreshing, error, refetch: fetchGroups, refresh };
}
