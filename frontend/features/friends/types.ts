import type { WorkoutSummary } from "@/features/workouts/types";
import type { RecipeSummary, DiaryEntry } from "@/features/nutrition/types";
import type { MacroGoals } from "@/utils/macroDefaults";

//Define shapes from backend

//public avail attributes
export interface PublicUser {
	user_id: number;
	user_name: string;
	first_name: string | null;
	last_name: string | null;
}

//What you can set to share, per side specific
export interface SharePermissions {
	workouts: boolean;
	recipes: boolean;
	diary: boolean;
	goals: boolean;
}

// PATCH /friends/:friend_id/permissions body - only the toggles you're changing
export type SharePermissionsPatch = Partial<SharePermissions>;

// A friendships row. Always stored smaller user id first (user_id_a < user_id_b).
// `id` is the friendship id the request endpoints take - not either user's id.
export interface Friendship {
	id: number;
	user_id_a: number;
	user_id_b: number;
	requested_by: number;
	status: "pending" | "accepted";
}

// A pending request with the *other* person attached
export interface FriendRequest extends Friendship {
	user: PublicUser;
}

// GET /friends/requests
export interface FriendRequests {
	incoming: FriendRequest[]; //they asked me - I can accept or decline
	outgoing: FriendRequest[]; //I asked them - I can cancel
}

// GET /friends - each friend with what I share with them and what they share with me
export interface Friend extends PublicUser {
	i_share: SharePermissions;
	they_share: SharePermissions;
}

// GET /friends/:friend_id - sections they don't share are left out entirely, so check they_share
// (or the key's presence) before reading them
export interface FriendOverview {
	user: PublicUser;
	they_share: SharePermissions;
	workouts?: WorkoutSummary[]; //newest first, same shape as GET /workouts
	recipes?: RecipeSummary[];
	diary?: DiaryEntry[];
	goals?: MacroGoals; //macro goals only, never body metrics
}
