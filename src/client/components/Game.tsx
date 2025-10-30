import React, { useState, useEffect } from 'react';
import { Tile, TileData } from './Tile';
import { trpc } from '../trpc/client';
import { context } from '@devvit/web/client';

type GameProps = {
  postId: string;
};

export const Game: React.FC<GameProps> = ({ postId }) => {
  const { data: gameData } = trpc.app.game.get.useQuery({ postId });
  const updateGameMutation = trpc.app.game.update.useMutation();

  const [grid, setGrid] = useState<TileData[][]>([]);
  const [gameOver, setGameOver] = useState(false);
  const [win, setWin] = useState(false);

  useEffect(() => {
    if (gameData) {
      setGrid(JSON.parse(gameData.grid));
      setGameOver(gameData.gameOver);
      setWin(gameData.win);
    }
  }, [gameData]);

  const revealTile = (x: number, y: number) => {
    if (gameOver || grid[y][x].isRevealed || grid[y][x].isFlagged) return;

    const newGrid = [...grid];
    newGrid[y][x].isRevealed = true;

    if (newGrid[y][x].isMine) {
      setGameOver(true);
    } else if (newGrid[y][x].adjacentMines === 0) {
      for (let yOffset = -1; yOffset <= 1; yOffset++) {
        for (let xOffset = -1; xOffset <= 1; xOffset++) {
          const newY = y + yOffset;
          const newX = x + xOffset;
          if (
            newY >= 0 &&
            newY < grid.length &&
            newX >= 0 &&
            newX < grid[0].length
          ) {
            revealTile(newX, newY);
          }
        }
      }
    }

    setGrid(newGrid);
    checkWinCondition();
  };

  const flagTile = (e: React.MouseEvent, x: number, y: number) => {
    e.preventDefault();
    if (gameOver || grid[y][x].isRevealed) return;

    const newGrid = [...grid];
    newGrid[y][x].isFlagged = !newGrid[y][x].isFlagged;
    setGrid(newGrid);
  };

  const checkWinCondition = () => {
    const nonMineTiles = grid.flat().filter((tile) => !tile.isMine);
    const revealedTiles = nonMineTiles.filter((tile) => tile.isRevealed);
    if (revealedTiles.length === nonMineTiles.length) {
      setWin(true);
      setGameOver(true);
    }
  };

  useEffect(() => {
    if (gameOver) {
      updateGameMutation.mutate({
        postId,
        grid: JSON.stringify(grid),
        gameOver,
        win,
      });
    }
  }, [gameOver, grid, postId, updateGameMutation, win]);

  const renderGrid = () => {
    return grid.map((row, y) => (
      <div key={y} className="flex">
        {row.map((tile, x) => (
          <Tile
            key={x}
            tile={tile}
            onClick={() => revealTile(x, y)}
            onContextMenu={(e) => flagTile(e, x, y)}
          />
        ))}
      </div>
    ));
  };

  return (
    <div className="flex flex-col items-center">
      {gameOver && (
        <div className="text-2xl font-bold mb-4">
          {win ? 'You Win!' : 'Game Over'}
        </div>
      )}
      <div className="border border-gray-600">{renderGrid()}</div>
    </div>
  );
};
