import { describe, it, expect } from "vitest";
import { createGrid, setWall } from "../utils/grid";
import { bfs } from "./bfs";
import { dijkstra } from "./dijkstra";
import { astar } from "./astar";

const START = { row: 10, col: 8 };
const END = { row: 10, col: 31 };

const algorithms = { BFS: bfs, Dijkstra: dijkstra, "A*": astar };

// Build a grid with walls on the given [row, col] cells
const withWalls = (cells) =>
  cells.reduce((grid, [r, c]) => setWall(grid, r, c, true), createGrid());

// A vertical wall in column 20 with a single gap in the last row
const wallWithGap = () => {
  const cells = [];
  for (let r = 0; r < 19; r++) cells.push([r, 20]);
  return withWalls(cells);
};

describe.each(Object.entries(algorithms))("%s", (_name, run) => {
  it("finds the straight path on an empty grid", () => {
    const { path } = run(createGrid(), START, END);
    // 23 steps = 24 nodes including start and end
    expect(path).toHaveLength(24);
    expect(path[0]).toMatchObject(START);
    expect(path.at(-1)).toMatchObject(END);
  });

  it("returns an empty path when the end node is enclosed", () => {
    const grid = withWalls([[9, 31], [11, 31], [10, 30], [10, 32]]);
    const { path, visitedInOrder } = run(grid, START, END);
    expect(path).toEqual([]);
    expect(visitedInOrder.length).toBeGreaterThan(0);
  });

  it("goes around a wall and never steps on it", () => {
    const { path } = run(wallWithGap(), START, END);
    expect(path.length).toBeGreaterThan(24);
    path.forEach((node) => expect(node.isWall).toBe(false));
  });
});

describe("comparison", () => {
  it("all algorithms find the same shortest length around a wall", () => {
    const lengths = Object.values(algorithms).map(
      (run) => run(wallWithGap(), START, END).path.length,
    );
    expect(new Set(lengths).size).toBe(1);
  });

  it("A* visits fewer nodes than BFS on an empty grid", () => {
    const a = astar(createGrid(), START, END).visitedInOrder.length;
    const b = bfs(createGrid(), START, END).visitedInOrder.length;
    expect(a).toBeLessThan(b);
  });
});