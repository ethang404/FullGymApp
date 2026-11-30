import { instance } from "@/utils/AuthAPI";
import type { WorkoutData } from "@/features/workouts/types";
import type { SavedRecipe } from "@/features/nutrition/types";
import type {
	Friend,
	FriendOverview,
	FriendRequests,
	Friendship,
	PublicUser,
	SharePermissions,
	SharePermissionsPatch,
} from "./types";

// Every /friends route needs a real account - guests get a 403.

// ---------------- Requests ----------------
// The request endpoints take the friendship id (FriendRequest.id), not the other user's id.

export async function getRequests(): Promise<FriendRequests> {
	const res = await instance.get("/friends/requests");
	return res.data.requests;
}

// If they'd already sent me a request, this accepts theirs instead - check status on the result.
export async function sendRequest(userId: number): Promise<Friendship> {
	const res = await instance.post("/friends/requests", { user_id: userId });
	return res.data.request;
}

// Only the person who received the request can accept. Creates both share-settings rows.
export async function acceptRequest(friendshipId: number): Promise<Friendship> {
	const res = await instance.post(`/friends/requests/${friendshipId}/accept`);
	return res.data.friendship;
}

// Decline (if I received it) or cancel (if I sent it) - same endpoint
export async function deleteRequest(friendshipId: number): Promise<void> {
	await instance.delete(`/friends/requests/${friendshipId}`);
}

// ---------------- Friends ----------------
// From here on, ids are the friend's user id.

export async function getFriends(): Promise<Friend[]> {
	const res = await instance.get("/friends");
	return res.data.friends ?? [];
}

export async function removeFriend(friendId: number): Promise<void> {
	await instance.delete(`/friends/${friendId}`);
}

// Changes what *I* share with this friend. Send only the toggles that changed.
export async function updatePermissions(friendId: number, patch: SharePermissionsPatch): Promise<SharePermissions> {
	const res = await instance.patch(`/friends/${friendId}/permissions`, patch);
	return res.data.permissions;
}

// ---------------- Viewing a friend's data ----------------

//Friend profile screen. Both dates (YYYY-MM-DD) are required - they bound workouts and diary;
//recipes always come back in full. Sections they don't share are missing from the result.
//Default will be where startDate === endDate for a "daily sort of view"
export async function getFriendOverview(friendId: number, startDate: string, endDate: string): Promise<FriendOverview> {
	const res = await instance.get(`/friends/${friendId}`, { params: { start_date: startDate, end_date: endDate } });
	return res.data.friend;
}

// Read-only, same shape as GET /workouts/:id. 403 if they don't share workouts.
export async function getFriendWorkout(friendId: number, workoutId: number): Promise<WorkoutData> {
	const res = await instance.get(`/friends/${friendId}/workouts/${workoutId}`);
	return res.data.workout;
}

// Read-only. 403 if they don't share recipes.
export async function getFriendRecipe(friendId: number, recipeId: number): Promise<SavedRecipe> {
	const res = await instance.get(`/friends/${friendId}/recipes/${recipeId}`);
	return res.data.recipe;
}

// ---------------- Finding people ----------------

// GET /users/search?q= (Users router). Matches username or first/last name, max 20.
// Leaves out me, guests and anyone blocked either way. An empty query returns [].
export async function searchUsers(query: string): Promise<PublicUser[]> {
	const res = await instance.get("/users/search", { params: { q: query } });
	return res.data.users ?? [];
}
