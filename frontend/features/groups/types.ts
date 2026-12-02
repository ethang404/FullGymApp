// Groups types. Fill these in against the backend responses as each endpoint gets wired up.

export type JoinPolicy = "open" | "request" | "invite_only";

// A group row (backend/models/groups.model.js)
export interface Group {
	id: number;
	name: string;
	description: string | null;
	join_policy: JoinPolicy;
	member_count?: number; //TODO: backend doesn't return this yet - GroupCard hides the count until it does
}

export type GroupRole = "owner" | "admin" | "member";

// A group from GET /groups/mine, with my membership on it
export interface MyGroup extends Group {
	role: GroupRole;
	status: "active" | "invited";
}

// GET /groups/mine
export interface MyGroups {
	active: MyGroup[]; //groups I'm in
	invited: MyGroup[]; //groups that invited me - I can accept
}

// TODO: GroupMember (GET /groups/:id/members), group detail shape (GET /groups/:id)
