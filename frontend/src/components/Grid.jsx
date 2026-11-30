import Node from "./Node";

export default function Grid({
  grid,
  start,
  end,
  visited,
  pathSet,
  onMouseDown,
  onMouseEnter,
  onMouseUp,
}) {
  const cols = grid[0].length;

  return (
    // The 1px gap shows the container color, which draws the grid lines
    <div
      className="inline-grid select-none gap-px overflow-hidden rounded-lg border border-line-strong bg-line"
      style={{ gridTemplateColumns: `repeat(${cols}, 22px)` }}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
    >
      {grid.flat().map((node) => {
        const key = `${node.row}-${node.col}`;
        return (
          <Node
            key={key}
            row={node.row}
            col={node.col}
            isWall={node.isWall}
            isStart={start.row === node.row && start.col === node.col}
            isEnd={end.row === node.row && end.col === node.col}
            isVisited={visited.has(key)}
            isPath={pathSet.has(key)}
            onMouseDown={onMouseDown}
            onMouseEnter={onMouseEnter}
          />
        );
      })}
    </div>
  );
}