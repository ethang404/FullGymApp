import { instance } from "@/utils/AuthAPI";
import type { MyGroups } from "./types";

// Every groups endpoint the app calls. Same rules as features/nutrition/api.ts: these only talk
// to the server and hand back data (or throw) - loading flags, toasts and navigation belong to the caller.

// Groups I'm in (active) and groups that invited me, sorted by name. Each comes with my role + status.
export async function getMyGroups(): Promise<MyGroups> {
	const res = await instance.get("/groups/mine");
	return res.data.groups;
}

// TODO - endpoints still to wrap (backend/Groups/route.js):
//   GET    /groups?search=                           searchGroups(query)
//   POST   /groups                                   createGroup(data)
//   GET    /groups/:id                               getGroup(groupId)
//   PATCH  /groups/:id                               updateGroup(groupId, patch)
//   DELETE /groups/:id                               deleteGroup(groupId)
//   POST   /groups/:id/join                          joinGroup(groupId)
//   POST   /groups/:id/invites                       inviteToGroup(groupId, userId)
//   POST   /groups/:id/invites/accept                acceptInvite(groupId)
//   POST   /groups/:id/requests/:user_id/approve     approveRequest(groupId, userId)
//   GET    /groups/:id/members                       getMembers(groupId)
//   PATCH  /groups/:id/members/:user_id              updateMember(groupId, userId, patch)
//   DELETE /groups/:id/members/:user_id              removeMember(groupId, userId)
//   POST   /groups/:id/transfer-ownership            transferOwnership(groupId, userId)
//
// The group feed (GET /groups/:id/posts) lives in features/posts/api.ts with the other feeds.
