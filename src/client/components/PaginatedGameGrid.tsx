import { useState, useEffect } from 'react';
import { GamePreview } from './GamePreview';
import { IconButton } from './IconButton';
import { PixelFont } from './PixelFont';

interface PaginatedGameGridProps {
  games: Array<{ gameId: string }>;
  onGameClick: (gameId: string) => void;
  isLoading?: boolean;
}

export function PaginatedGameGrid({
  games,
  onGameClick,
  isLoading = false,
}: PaginatedGameGridProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [tilesPerRow, setTilesPerRow] = useState(3);
  const [tilesPerPage, setTilesPerPage] = useState(12);

  useEffect(() => {
    const calculateLayout = () => {
      const width = window.innerWidth;
      const padding = 32;
      const tileSize = 87;
      const gap = 12;

      const availableWidth = width - padding;
      const maxTilesPerRow = Math.floor(availableWidth / (tileSize + gap));
      setTilesPerRow(Math.max(1, maxTilesPerRow));
      setTilesPerPage(maxTilesPerRow * 4);
    };

    calculateLayout();
    window.addEventListener('resize', calculateLayout);
    return () => window.removeEventListener('resize', calculateLayout);
  }, [games.length]);

  useEffect(() => {
    setCurrentPage(1);
  }, [games.length]);

  if (isLoading) {
    return (
      <div className="flex w-full h-full flex-row gap-3 flex-wrap items-start justify-center">
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={i}
            className="w-[87px] h-[87px] bg-gunmetal animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (games.length === 0) {
    return null;
  }

  const totalPages = Math.ceil(games.length / tilesPerPage);
  const startIndex = (currentPage - 1) * tilesPerPage;
  const endIndex = Math.min(startIndex + tilesPerPage, games.length);
  const currentGames = games.slice(startIndex, endIndex);

  const hasNextPage = currentPage < totalPages;
  const hasPrevPage = currentPage > 1;

  const actualColumns = Math.min(tilesPerRow, currentGames.length);
  const actualRows = Math.ceil(currentGames.length / tilesPerRow);

  return (
    <div className="flex flex-col h-full">
      <div
        className="flex-1 flex flex-col gap-3 justify-center items-center"
        style={{
          minHeight: `${actualRows * (87 + 12) - 12}px`,
        }}
      >
        <div
          className="grid gap-3 justify-center"
          style={{
            gridTemplateColumns: `repeat(${actualColumns}, 87px)`,
            gridTemplateRows: `repeat(${actualRows}, 87px)`,
          }}
        >
          {currentGames.map((game) => (
            <GamePreview
              key={game.gameId}
              size={87}
              onClick={() => onGameClick(game.gameId)}
            />
          ))}
        </div>
      </div>

      <div className="shrink-0 w-full flex items-center justify-between mt-4">
        {hasPrevPage ? (
          <IconButton
            symbol="arrow-left"
            onClick={() => setCurrentPage(currentPage - 1)}
            size="medium"
            variant="primary"
          />
        ) : (
          <div className="w-8 h-8" />
        )}

        <div className="flex items-center justify-center flex-1 text-secondary">
          <PixelFont>{`Page ${currentPage} of ${totalPages}`}</PixelFont>
        </div>

        {hasNextPage ? (
          <IconButton
            symbol="arrow-right"
            onClick={() => setCurrentPage(currentPage + 1)}
            size="medium"
            variant="primary"
          />
        ) : (
          <div className="w-8 h-8" />
        )}
      </div>
    </div>
  );
}
