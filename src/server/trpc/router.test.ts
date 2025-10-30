import { describe, it, expect, vi, beforeEach } from 'vitest';
import { appRouter } from './router';
import { redis } from '@devvit/web/server';
import {
  createMockDictionary,
  createMockUserProfile,
} from '../../shared/test-utils';

vi.mock('../services/dictionary', () => ({
  getWords: vi.fn(async () => ({
    words: ['cat', 'dog', 'tree'],
    total: 3,
    hasMore: false,
  })),
  addWord: vi.fn(async () => true),
  removeWord: vi.fn(async () => true),
  getBannedWords: vi.fn(async () => ({
    words: [],
    total: 0,
    hasMore: false,
  })),
  getAllowedWords: vi.fn(async () => ['cat', 'dog', 'tree']),
}));

vi.mock('../services/game', () => ({
  createGame: vi.fn(async () => ({ postId: 't3_test123' })),
  getGame: vi.fn(async () => ({
    grid: '[]',
    mines: 10,
    width: 10,
    height: 10,
    gameOver: false,
    win: false,
  })),
  updateGameState: vi.fn(async () => {}),
}));

vi.mock('../services/progression', () => ({
  getLeaderboard: vi.fn(async () => ({
    entries: [{ username: 'testuser', score: 100, rank: 1 }],
  })),
  getScore: vi.fn(async () => 100),
  getRank: vi.fn(async () => 1),
  getUserLevel: vi.fn(async () => ({ rank: 1, name: 'Newcomer' })),
  getLevelProgressPercentage: vi.fn(() => 50),
}));

vi.mock('@devvit/web/server', () => {
  return {
    reddit: {
      getPostById: vi.fn(async () => ({ setPostData: vi.fn(async () => {}) })),
      getModerators: vi.fn(async () => ({ all: vi.fn(async () => []) })),
      getCurrentUsername: vi.fn(async () => 'testuser'),
    },
    realtime: { send: vi.fn(async () => {}) },
    redis: {
      get: vi.fn(),
      set: vi.fn(),
      del: vi.fn(),
      incr: vi.fn(),
      mget: vi.fn(),
      zadd: vi.fn(),
      zrange: vi.fn(),
      zcard: vi.fn(),
      zscore: vi.fn(),
      zrank: vi.fn(),
      zrevrank: vi.fn(),
      hget: vi.fn(),
      hset: vi.fn(),
      hGet: vi.fn(),
      hSet: vi.fn(),
      hgetall: vi.fn(),
      hGetAll: vi.fn(),
      hdel: vi.fn(),
      hDel: vi.fn(),
      hincrby: vi.fn(),
      hIncrBy: vi.fn(),
      sadd: vi.fn(),
      srem: vi.fn(),
      smembers: vi.fn(),
      sismember: vi.fn(),
      lpush: vi.fn(),
      lPush: vi.fn(),
      rpop: vi.fn(),
      llen: vi.fn(),
      lrange: vi.fn(),
      expire: vi.fn(),
      ttl: vi.fn(),
      exists: vi.fn(),
      keys: vi.fn(),
      flushdb: vi.fn(),
      zAdd: vi.fn(),
      zRem: vi.fn(),
      zScore: vi.fn(),
      zRevRank: vi.fn(),
      zRank: vi.fn(),
      zCard: vi.fn(),
      zRange: vi.fn(),
      zIncrBy: vi.fn(),
      isRateLimited: vi.fn(),
    },
    scheduler: {
      runAfter: vi.fn(),
      runAt: vi.fn(),
      runEvery: vi.fn(),
      cancelJob: vi.fn(),
    },
    context: {
      postId: 't3_abc',
      subredditName: 'testsub',
      subredditId: 't5_testsub',
      userId: 't2_user123',
      postData: null,
    },
  };
});

describe('appRouter', () => {
  const ctx = {
    postId: 't3_abc' as `t3_${string}`,
    subredditName: 'testsub',
    username: 'testuser',
    userId: 't2_user123' as `t2_${string}`,
    subredditId: 't5_testsub' as `t5_${string}`,
    postData: {
      type: 'minesweeper' as const,
      width: 10,
      height: 10,
      mines: 10,
      grid: '[]',
      authorId: 't2_user123',
    },
    reddit: {
      getPostById: vi.fn(async () => ({ setPostData: vi.fn(async () => {}) })),
      getModerators: vi.fn(async () => ({ all: vi.fn(async () => []) })),
      getCurrentUsername: vi.fn(async () => 'testuser'),
    },
    scheduler: {
      runAfter: vi.fn(),
      runAt: vi.fn(),
      runEvery: vi.fn(),
      cancelJob: vi.fn(),
    },
    realtime: { send: vi.fn(async () => {}) },
  };
  const caller = appRouter.createCaller(
    ctx as unknown as Parameters<typeof appRouter.createCaller>[0]
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('System endpoints', () => {
    it('system.ping returns ok', async () => {
      const res = await caller.system.ping();
      expect(res).toEqual({ ok: true });
    });
  });

  describe('App endpoints', () => {
    beforeEach(() => {
      vi.mocked(redis.get).mockResolvedValue(
        JSON.stringify(createMockDictionary())
      );
      vi.mocked(redis.hGet).mockResolvedValue(
        JSON.stringify(createMockUserProfile())
      );
      vi.mocked(redis.zScore).mockResolvedValue(1000);
      vi.mocked(redis.zRank).mockResolvedValue(5);
      vi.mocked(redis.zCard).mockResolvedValue(100);
    });

    it('app.game.create works', async () => {
      const result = await caller.app.game.create({
        width: 10,
        height: 10,
        mines: 10,
        grid: '[]',
      });
      expect(result).toBeTruthy();
    });

    it('app.game.get returns game state', async () => {
      const game = await caller.app.game.get({ postId: 't3_test123' });
      expect(game).toBeTruthy();
    });

    it('app.user.getProfile returns user profile', async () => {
      const profile = await caller.app.user.getProfile();
      expect(profile).toBeTruthy();
    });

    it('app.leaderboard.getTop returns leaderboard', async () => {
      const leaderboard = await caller.app.leaderboard.getTop({ limit: 10 });
      expect(leaderboard).toBeTruthy();
    });
  });
});
