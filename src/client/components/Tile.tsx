import React from 'react';

export type TileData = {
  isMine: boolean;
  isRevealed: boolean;
  isFlagged: boolean;
  adjacentMines: number;
};

type TileProps = {
  tile: TileData;
  onClick: () => void;
  onContextMenu: (e: React.MouseEvent) => void;
};

export const Tile: React.FC<TileProps> = ({ tile, onClick, onContextMenu }) => {
  const { isRevealed, isMine, isFlagged, adjacentMines } = tile;

  const getTileClass = () => {
    if (isFlagged) return 'bg-yellow-500';
    if (!isRevealed) return 'bg-gray-400 hover:bg-gray-500';
    if (isMine) return 'bg-red-500';
    if (adjacentMines > 0) return 'bg-white';
    return 'bg-gray-200';
  };

  const getTileContent = () => {
    if (isFlagged) return '🚩';
    if (!isRevealed) return null;
    if (isMine) return '💣';
    if (adjacentMines > 0) return adjacentMines;
    return null;
  };

  return (
    <div
      className={`w-8 h-8 border border-gray-600 flex items-center justify-center text-lg font-bold ${getTileClass()}`}
      onClick={onClick}
      onContextMenu={onContextMenu}
    >
      {getTileContent()}
    </div>
  );
};
