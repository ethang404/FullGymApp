// Post types - shared by every feed (Explore, group feeds, user profiles).
// Fill these in against the backend responses as each endpoint gets wired up.

export type PostVisibility = "public" | "group";

// A post row (backend/models/posts.model.js). At most one of workout_id / recipe_id / diary_log_id is
// what the post is "about" - PostCard picks its attachment section from whichever is set.
export interface Post {
	id: number;
	user_id: number;
	visibility: PostVisibility;
	group_id: number | null;
	workout_id: number | null;
	recipe_id: number | null;
	diary_log_id: number | null;
	caption: string | null;
}

// TODO: author, like/comment counts, liked_by_me, attached workout/recipe summaries - whatever the feeds return
// TODO: PostComment (GET /posts/:id/comments)
// TODO: NewPost (POST /posts body)
