import { Button } from '@components/Button';
import { trpc } from '@client/trpc/client';
import { PixelFont } from '@components/PixelFont';
import { IconButton } from '@components/IconButton';
import { PaginatedGameGrid } from '@components/PaginatedGameGrid';
import { useTelemetry } from '@client/hooks/useTelemetry';
import { useEffect } from 'react';

interface MyGamesProps {
  onClose: () => void;
  onGameClick: (gameId: string) => void;
}

export function MyGames({ onClose, onGameClick }: MyGamesProps) {
  const { track } = useTelemetry();
  useEffect(() => {
    void track('view_my_games');
  }, [track]);

  const { data: games = [], isLoading } = trpc.app.user.getGames.useQuery({
    limit: 20,
  });

  return (
    <main className="absolute inset-0 flex flex-col p-4 gap-4 bg-dark-gunmetal text-platinum">
      <header className="shrink-0 w-full flex flex-row items-center justify-between">
        <PixelFont scale={2.5}>My Games</PixelFont>
        <IconButton
          onClick={onClose}
          symbol="X"
          telemetryEvent="click_close_my_games"
        />
      </header>

      <PaginatedGameGrid
        games={games}
        onGameClick={async (gameId) => {
          await track('click_game_tile');
          onGameClick(gameId);
        }}
        isLoading={isLoading}
      />

      {games.length === 0 && !isLoading && (
        <div className="flex-1 flex items-center justify-center">
          <div className="p-6 text-center">
            <div className="mb-6">
              <h2 className="font-pixel text-pixel-text-scale-3">My Games</h2>
            </div>
            <div className="mb-6">
              <p className="font-pixel text-gray-400">
                You haven't created any games yet.
              </p>
            </div>
            <Button onClick={onClose} telemetryEvent="click_start_game">
              Start a Game
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
