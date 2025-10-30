import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the devvit web client
vi.mock('@devvit/web/client', () => ({
  context: {
    postData: undefined,
    userId: undefined,
  },
}));

import { getPostData } from './context';
import { context } from '@devvit/web/client';

describe('getPostData', () => {
  beforeEach(() => {
    // Reset mocks before each test
    vi.clearAllMocks();
    context.postData = undefined;
    context.userId = undefined;
    // @ts-ignore
    import.meta.env.DEV = false;
  });

  it('returns context.postData on non-dev environments', () => {
    const mockPostData = { type: 'drawing', word: 'test' };
    context.postData = mockPostData;

    const result = getPostData();
    expect(result).toBe(mockPostData);
  });

  it('returns mock data on dev environments', () => {
    // @ts-ignore
    import.meta.env.DEV = true;

    const result = getPostData();
    expect(result).toEqual({ type: 'pinned' });
  });
});
