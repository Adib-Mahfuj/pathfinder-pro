export default function Node({
  row,
  col,
  isStart,
  isEnd,
  isWall,
  isVisited,
  isPath,
  onMouseDown,
  onMouseEnter,
}) {
  // Pick the look of the cell. Start and end are markers on an empty cell.
  let style = "bg-surface hover:bg-accent-soft";
  if (isStart || isEnd) style = "bg-surface cursor-grab";
  else if (isWall) style = "bg-ink animate-wall";
  else if (isPath) style = "bg-path animate-path";
  else if (isVisited) style = "bg-visited animate-visited";

  return (
    <div
      className={`flex h-[22px] w-[22px] items-center justify-center ${style}`}
      onMouseDown={(e) => {
        // Prevent the browser's native text/drag selection
        e.preventDefault();
        onMouseDown(row, col);
      }}
      onMouseEnter={() => onMouseEnter(row, col)}
    >
      {/* Start is a filled dot, end is a ring: different shapes, not only colors */}
      {isStart && <span className="block h-3.5 w-3.5 rounded-full bg-marker-start" />}
      {isEnd && (
        <span className="block h-4 w-4 rounded-full border-[3px] border-marker-end" />
      )}
    </div>
  );
}