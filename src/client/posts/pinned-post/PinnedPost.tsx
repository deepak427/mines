import { useState } from 'react';
import { Game } from '../../components/Game';
import { MyGames } from './_components/MyGames';
import { Leaderboard } from './_components/Leaderboard';
import { MyRewards } from './_components/MyRewards';
import { LevelDetails } from './_components/LevelDetails';
import { Menu } from './_components/Menu';
import { trpc } from '../../trpc/client';
import { MineSetter } from '../../components/MineSetter';

type Page =
  | 'menu'
  | 'game'
  | 'my-games'
  | 'leaderboard'
  | 'my-rewards'
  | 'level-details'
  | 'create-game';

export function PinnedPost() {
  const [page, setPage] = useState<Page>('menu');
  const [activePostId, setActivePostId] = useState<string>('');

  trpc.app.user.getGames.useQuery(
    { limit: 20 },
    {
      staleTime: 60000,
      refetchOnWindowFocus: false,
    }
  );

  trpc.app.leaderboard.getTop.useQuery(
    { limit: 10 },
    {
      staleTime: 60000,
      refetchOnWindowFocus: false,
    }
  );

  function handleClose() {
    setPage('menu');
  }

  function goToPage(page: Page, postId?: string) {
    if (postId) {
      setActivePostId(postId);
    }
    setPage(page);
  }

  switch (page) {
    case 'menu':
      return (
        <Menu
          onPlay={() => goToPage('game')}
          onMyGames={() => goToPage('my-games')}
          onLeaderboard={() => goToPage('leaderboard')}
          onHowToPlay={() => goToPage('my-rewards')}
          onLevelClick={() => goToPage('level-details')}
          onCreateGame={() => goToPage('create-game')}
        />
      );
    case 'game':
      return <Game postId={activePostId} />;
    case 'my-games':
      return (
        <MyGames
          onClose={handleClose}
          onGameClick={(postId) => goToPage('game', postId)}
        />
      );
    case 'leaderboard':
      return <Leaderboard onClose={handleClose} />;
    case 'my-rewards':
      return <MyRewards onClose={handleClose} />;
    case 'level-details':
      return <LevelDetails onClose={handleClose} />;
    case 'create-game':
      return <MineSetter width={10} height={10} />;
    default:
      return null;
  }
}
