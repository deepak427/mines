import { initTRPC } from '@trpc/server';
import type { Context } from './context';
import { z } from 'zod';
import type { T3, T1 } from '@devvit/shared-types/tid.js';
import { assertT3 } from '@devvit/shared-types/tid.js';
import {
  getLeaderboard,
  getScore,
  getRank,
  getUserLevel,
  getLevelProgressPercentage,
  getUnclaimedLevelUp,
  claimLevelUp,
} from '../services/progression';
import { isAdmin, isModerator } from '../services/redis';
import {
  createGame,
  getGame,
  updateGameState,
} from '../services/game';
import { trackEventFromContext } from '../services/telemetry';
import type { TelemetryEventType } from '../../shared/types';

const t = initTRPC.context<Context>().create();

export const appRouter = t.router({
  system: t.router({
    ping: t.procedure.query(() => ({ ok: true }) as const),
  }),

  app: t.router({
    game: t.router({
      create: t.procedure
        .input(
          z.object({
            width: z.number().int().min(1).max(100),
            height: z.number().int().min(1).max(100),
            mines: z.number().int().min(1),
            grid: z.string(),
          })
        )
        .mutation(async ({ ctx, input }) => {
          if (!ctx.userId || !ctx.username) {
            throw new Error('Must be logged in');
          }

          const post = await createGame({
            ...input,
            authorId: ctx.userId,
            authorName: ctx.username,
          });

          return {
            success: true,
            postId: post.id,
            navigateTo: `https://reddit.com/r/${ctx.subredditName}/comments/${post.id}`,
          };
        }),

      get: t.procedure
        .input(z.object({ postId: z.string() }))
        .query(async ({ input }) => {
          assertT3(input.postId);
          return await getGame(input.postId);
        }),

      update: t.procedure
        .input(
          z.object({
            postId: z.string(),
            grid: z.string(),
            gameOver: z.boolean(),
            win: z.boolean(),
          })
        )
        .mutation(async ({ input }) => {
          assertT3(input.postId);
          await updateGameState(input.postId, {
            grid: input.grid,
            gameOver: input.gameOver,
            win: input.win,
          });
          return { success: true };
        }),
    }),
    user: t.router({
      getProfile: t.procedure
        .input(z.object({ postId: z.string() }).optional())
        .query(async ({ ctx, input }) => {
          if (!ctx.userId) return null;

          const score = await getScore(ctx.userId);
          const [rank, level] = await Promise.all([
            getRank(ctx.userId),
            getUserLevel(score),
          ]);

          return {
            username: ctx.username ?? '',
            userId: ctx.userId,
            score,
            level: level.rank,
            levelName: level.name,
            levelProgressPercentage: getLevelProgressPercentage(score),
            rank,
            solved: false,
            skipped: false,
            guessCount: 0,
          };
        }),

      getGames: t.procedure
        .input(
          z.object({ limit: z.number().int().min(1).max(100).default(20) })
        )
        .query(async ({ ctx, input }) => {
          if (!ctx.userId) throw new Error('Must be logged in');
          // This should be replaced with a proper implementation to get user games
          return [];
        }),
    }),
    leaderboard: t.router({
      getTop: t.procedure
        .input(
          z.object({
            limit: z.number().int().min(1).max(100).default(10),
            cursor: z.number().int().default(0),
          })
        )
        .query(async ({ input }) => {
          const result = await getLeaderboard({
            limit: input.limit,
            cursor: input.cursor,
          });
          return result.entries;
        }),
    }),
    telemetry: t.router({
      track: t.procedure
        .input(
          z.union([
            z.object({
              eventType: z.string(),
              metadata: z.record(z.union([z.string(), z.number()])),
            }),
            z.object({
              eventType: z.string(),
            }),
          ])
        )
        .mutation(async ({ ctx, input }) => {
          try {
            const metadata = 'metadata' in input ? input.metadata : {};
            await trackEventFromContext(
              input.eventType as TelemetryEventType,
              ctx.postData,
              metadata
            );
          } catch (error) {
            // Silently ignore errors
          }
          return { ok: true };
        }),
    }),
  }),
});

export type AppRouter = typeof appRouter;
