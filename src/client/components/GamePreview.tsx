import React from 'react';

interface GamePreviewProps {
  size?: number;
  onClick?: () => void;
  className?: string;
}

export const GamePreview: React.FC<GamePreviewProps> = ({
  size = 87,
  onClick,
  className = '',
}) => {
  const grid = Array(10)
    .fill(null)
    .map(() => Array(10).fill('bg-gunmetal'));

  return (
    <div
      className={`relative cursor-pointer ${className}`}
      onClick={onClick}
      style={{ width: size, height: size }}
    >
      <div className="w-full h-full grid grid-cols-10 gap-px p-1 bg-dark-gunmetal">
        {grid.flat().map((cellClass, i) => (
          <div key={i} className={`w-full h-full ${cellClass}`} />
        ))}
      </div>
    </div>
  );
};
