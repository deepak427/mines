import React, { useState } from 'react';
import { Tile, TileData } from './Tile';
import { trpc } from '../trpc/client';
import { navigateTo } from '@devvit/web/client';

type MineSetterProps = {
  width: number;
  height: number;
};

export const MineSetter: React.FC<MineSetterProps> = ({
  width,
  height,
}) => {
  const [grid, setGrid] = useState<TileData[][]>(() => {
    return Array(height)
      .fill(null)
      .map(() =>
        Array(width)
          .fill(null)
          .map(() => ({
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            adjacentMines: 0,
          }))
      );
  });

  const createGameMutation = trpc.app.game.create.useMutation({
    onSuccess: (data) => {
      navigateTo(data.navigateTo);
    },
  });

  const handleTileClick = (x: number, y: number) => {
    const newGrid = [...grid];
    newGrid[y][x].isMine = !newGrid[y][x].isMine;
    setGrid(newGrid);
  };

  const handleGameCreate = () => {
    const mines = grid.flat().filter((tile) => tile.isMine).length;
    createGameMutation.mutate({
      width,
      height,
      mines,
      grid: JSON.stringify(grid),
    });
  };

  const renderGrid = () => {
    return grid.map((row, y) => (
      <div key={y} className="flex">
        {row.map((tile, x) => (
          <Tile
            key={x}
            tile={tile}
            onClick={() => handleTileClick(x, y)}
            onContextMenu={(e) => e.preventDefault()}
          />
        ))}
      </div>
    ));
  };

  return (
    <div className="flex flex-col items-center">
      <div className="border border-gray-600">{renderGrid()}</div>
      <button
        className="mt-4 px-4 py-2 bg-blue-500 text-white rounded"
        onClick={handleGameCreate}
      >
        Create Game
      </button>
    </div>
  );
};
