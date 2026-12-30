import { handleBlog } from '../../server/blog-feed.mjs';

export const onRequest = handleBlog;
