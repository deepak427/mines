import { redis } from '@devvit/web/server';
import { Post, PostType } from '@devvit/shared-types/Post';
import { assertT3, T3 } from '@devvit/shared-types/tid.js';
import { a } from '@devvit/remix-server';

export type GameState = {
  grid: string;
  mines: number;
  width: number;
  height: number;
  gameOver: boolean;
  win: boolean;
};

export async function createGame(options: {
  width: number;
  height: number;
  mines: number;
  authorId: string;
  authorName: string;
  grid: string;
}): Promise<Post> {
  const { width, height, mines, authorId, authorName, grid } = options;

  const post = await a.apps.submitPost({
    title: `Minesweeper Game by ${authorName}`,
    subredditName: a.subreddit.name,
    type: PostType.CUSTOM_POST,
    customPost: {
      type: 'minesweeper',
      width,
      height,
      mines,
      grid,
      authorId,
    },
  });

  return post;
}

export async function getGame(postId: T3): Promise<GameState | null> {
  const post = await a.apps.getPostById(postId);
  if (!post || post.customPost?.type !== 'minesweeper') {
    return null;
  }
  return post.customPost as unknown as GameState;
}

export async function updateGameState(
  postId: T3,
  newState: Partial<GameState>
): Promise<void> {
  const post = await a.apps.getPostById(postId);
  if (!post || post.customPost?.type !== 'minesweeper') {
    throw new Error('Post is not a minesweeper game');
  }

  const updatedCustomPost = { ...post.customPost, ...newState };

  await a.apps.updatePost({
    id: postId,
    customPost: updatedCustomPost,
  });
}
