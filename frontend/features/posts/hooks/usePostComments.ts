// Comments on one post, for the post detail screen / comments sheet.
// Placeholder: same shape as the other list hooks so a screen can be wired up now.
// TODO: PostComment type, fetch with getComments(postId), add/delete with addComment/deleteComment.
export function usePostComments(postId: number) {
	void postId; //used once fetching is added

	return {
		list: [] as unknown[],
		loading: false,
		error: false,
		refetch: async () => {},
	};
}
