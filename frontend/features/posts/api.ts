// Every posts endpoint the app calls. Same rules as features/nutrition/api.ts: these only talk
// to the server and hand back data (or throw) - loading flags, toasts and navigation belong to the caller.
//
// Feeds live here too, since they all return posts - Explore, group screens and profiles import them from here.
//
// TODO - endpoints to wrap (backend/Posts/route.js unless noted):
//   Feeds
//   GET    /posts/public                             getPublicFeed(cursor)
//   GET    /groups/:id/posts       (Groups router)   getGroupPosts(groupId, cursor)
//   GET    /users/:id/posts        (Users router)    getUserPosts(userId, cursor)
//
//   A single post
//   POST   /posts                                    createPost(data)
//   GET    /posts/:id                                getPost(postId)
//   PATCH  /posts/:id                                updatePost(postId, patch)
//   DELETE /posts/:id                                deletePost(postId)
//   POST   /posts/:id/save-recipe                    saveRecipeFromPost(postId)
//
//   Likes
//   POST   /posts/:id/like                           likePost(postId)
//   DELETE /posts/:id/like                           unlikePost(postId)
//
//   Comments
//   GET    /posts/:id/comments                       getComments(postId)
//   POST   /posts/:id/comments                       addComment(postId, text)
//   DELETE /posts/:id/comments/:comment_id           deleteComment(postId, commentId)

export {};
