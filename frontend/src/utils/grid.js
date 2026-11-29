import { ROWS, COLS } from "./constants";

// Creates an empty grid
export const createGrid = () => {
  const grid = [];
  for (let row = 0; row < ROWS; row++) {
    const currentRow = [];
    for (let col = 0; col < COLS; col++) {
      currentRow.push({ row, col, isWall: false });
    }
    grid.push(currentRow);
  }
  return grid;
};

// Toggles a node's wall on/off and returns a new grid
// (React state should not be mutated directly, so a copy must be created)
export const setWall = (grid, row, col, value) => {
  const newGrid = grid.slice();
  const node = newGrid[row][col];
  newGrid[row] = newGrid[row].slice();
  newGrid[row][col] = { ...node, isWall: value };
  return newGrid;
};

// Collect every wall cell as [[row, col], ...] so it can be saved as JSON
export const getWallList = (grid) => {
  const walls = [];
  grid.forEach((rowNodes) => {
    rowNodes.forEach((node) => {
      if (node.isWall) walls.push([node.row, node.col]);
    });
  });
  return walls;
};

// Build a fresh grid and turn the given [[row, col], ...] cells into walls
export const createGridWithWalls = (wallList) => {
  const grid = createGrid();
  wallList.forEach(([row, col]) => {
    if (grid[row] && grid[row][col]) {
      grid[row][col] = { ...grid[row][col], isWall: true };
    }
  });
  return grid;
};