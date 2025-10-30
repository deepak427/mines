import { PixelFont } from '@components/PixelFont';
import { Counter } from '@components/Counter';
import { Button } from '@components/Button';
import { Logo } from '@components/Logo';
import { PixelSymbol } from '@components/PixelSymbol';
import { ProgressBar } from '@components/ProgressBar';
import { trpc } from '@client/trpc/client';
import { useTelemetry } from '@client/hooks/useTelemetry';
import { useEffect } from 'react';

type MenuProps = {
  onPlay: () => void;
  onMyGames: () => void;
  onLeaderboard: () => void;
  onHowToPlay: () => void;
  onLevelClick: () => void;
  onCreateGame: () => void;
};

export function Menu(props: MenuProps) {
  const {
    onPlay,
    onMyGames,
    onLeaderboard,
    onHowToPlay,
    onLevelClick,
    onCreateGame,
  } = props;

  const { track } = useTelemetry();
  useEffect(() => {
    void track('view_menu');
  }, [track]);

  const { data: userProfile } = trpc.app.user.getProfile.useQuery(undefined, {
    enabled: true,
  });

  const progressPercentage = userProfile?.levelProgressPercentage ?? 0;

  return (
    <main className="absolute inset-0 flex flex-col items-center justify-evenly min-h-screen px-4 bg-dark-gunmetal text-platinum">
      <div className="flex flex-col items-center gap-4">
        <Logo size={64} />
        <PixelFont scale={4}>Minesweeper</PixelFont>
      </div>

      <nav className="flex flex-col gap-3 w-full max-w-3xs">
        <Button onClick={onPlay} size="medium" telemetryEvent="click_play">
          Play
        </Button>

        <Button
          onClick={onCreateGame}
          size="medium"
          variant="secondary"
          telemetryEvent="click_create_game"
        >
          Create Game
        </Button>

        <Button
          onClick={onMyGames}
          size="medium"
          variant="secondary"
          telemetryEvent="click_my_games"
        >
          My Games
        </Button>

        <Button
          onClick={onHowToPlay}
          size="medium"
          variant="secondary"
          telemetryEvent="click_my_rewards"
        >
          My Rewards
        </Button>

        <Button
          onClick={onLeaderboard}
          size="medium"
          variant="secondary"
          telemetryEvent="click_leaderboard"
        >
          Leaderboard
        </Button>
      </nav>

      <button
        onClick={() => {
          void track('click_level_details');
          onLevelClick();
        }}
        className="level-button hover:opacity-70 transition-opacity cursor-pointer flex flex-col items-center justify-center gap-2"
      >
        <div className="flex relative">
          <PixelFont scale={2}>Level </PixelFont>
          <Counter value={userProfile?.level} scale={2} />
          <div className="absolute -right-5 level-arrow">
            <PixelSymbol
              type="arrow-right"
              scale={2}
              className="text-gunmetal"
            />
          </div>
        </div>

        <ProgressBar percentage={progressPercentage} width={200} height={8} />
      </button>
    </main>
  );
}
