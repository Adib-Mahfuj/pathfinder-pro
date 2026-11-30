import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import Grid from "../components/Grid";
import { createGrid, setWall, getWallList, createGridWithWalls } from "../utils/grid";
import { START, END, ROWS, COLS } from "../utils/constants";
import { nodeKey } from "../algorithms/helpers";
import { bfs } from "../algorithms/bfs";
import { dijkstra } from "../algorithms/dijkstra";
import { astar } from "../algorithms/astar";
import { recursiveDivisionWalls, randomWalls } from "../utils/maze";
import { formatDate } from "../utils/format";
import { api } from "../services/api";
import { useAuth } from "../context/AuthContext";

// Available algorithms: button label, short explanation and the function to run
const ALGORITHMS = {
  astar: {
    short: "A*",
    run: astar,
    description:
      "Heads toward the end using a distance estimate, so it usually checks the fewest cells.",
  },
  dijkstra: {
    short: "Dijkstra",
    run: dijkstra,
    description:
      "Always expands the closest unchecked cell. Every step costs 1 here, so it behaves like BFS.",
  },
  bfs: {
    short: "BFS",
    run: bfs,
    description:
      "Spreads out evenly in every direction, one ring at a time, until it reaches the end.",
  },
};

// Delay (in ms) between two checked cells
const SPEEDS = {
  slow: { label: "Slow", delay: 30 },
  normal: { label: "Normal", delay: 12 },
  fast: { label: "Fast", delay: 4 },
};

// Delay (in ms) between two cells of the final path
const PATH_DELAY = 35;

// Delay (in ms) between two walls while a maze is being built
const MAZE_DELAY = 6;

export default function Home() {
  const { user } = useAuth();

  const [grid, setGrid] = useState(createGrid);
  const [start, setStart] = useState(START);
  const [end, setEnd] = useState(END);

  // Animation state
  const [visited, setVisited] = useState(new Set());
  const [pathSet, setPathSet] = useState(new Set());
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null); // { visitedCount, pathLength }

  // Controls
  const [algorithm, setAlgorithm] = useState("astar");
  const [speed, setSpeed] = useState("normal");

  // Saved mazes (only for logged-in users)
  const [savedMazes, setSavedMazes] = useState([]);
  const [mazeName, setMazeName] = useState("");
  const [notice, setNotice] = useState(null); // { type: "success" | "error", text }

  // What the mouse is doing right now: 'start' | 'end' | 'draw' | 'erase' | null
  // useRef is used so changing it does not trigger a re-render
  const dragMode = useRef(null);

  // Holds all pending animation timers so we can cancel them
  const timers = useRef([]);

  const isStart = (r, c) => start.row === r && start.col === c;
  const isEnd = (r, c) => end.row === r && end.col === c;

  // Schedule a function and remember the timer id
  const schedule = (fn, delay) => {
    timers.current.push(setTimeout(fn, delay));
  };

  const cancelTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  // Cancel timers when the component unmounts
  useEffect(() => cancelTimers, []);

  // Load the saved mazes when a user logs in, clear them when the user changes
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    api
      .listMazes()
      .then((list) => {
        if (!cancelled) setSavedMazes(list);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      setSavedMazes([]);
    };
  }, [user]);

  // Remove the visited/path colors and the result text
  const clearVisuals = () => {
    cancelTimers();
    setVisited(new Set());
    setPathSet(new Set());
    setResult(null);
    setIsRunning(false);
  };

  const hasVisuals = visited.size > 0 || result !== null;

  const visualize = () => {
    if (isRunning) return;
    clearVisuals();

    // Run the selected algorithm instantly, then replay the result slowly
    const { visitedInOrder, path } = ALGORITHMS[algorithm].run(grid, start, end);
    const delay = SPEEDS[speed].delay;
    const wallCount = getWallList(grid).length;

    setIsRunning(true);

    // 1) Animate the visited nodes one by one
    visitedInOrder.forEach((node, i) => {
      schedule(() => {
        setVisited((prev) => new Set(prev).add(nodeKey(node)));
      }, i * delay);
    });

    // 2) Animate the shortest path after all visited nodes are shown
    const pathStart = visitedInOrder.length * delay + 200;
    path.forEach((node, i) => {
      schedule(() => {
        setPathSet((prev) => new Set(prev).add(nodeKey(node)));
      }, pathStart + i * PATH_DELAY);
    });

    // 3) Unlock the grid, show the result and save it to the history
    schedule(() => {
      setResult({
        visitedCount: visitedInOrder.length,
        pathLength: path.length,
      });
      setIsRunning(false);

      // Only logged-in users get a history. A failure here must not break the page.
      if (user) {
        api
          .createRun({
            algorithm,
            visitedCount: visitedInOrder.length,
            pathLength: path.length,
            wallCount,
          })
          .catch(() => {});
      }
    }, pathStart + path.length * PATH_DELAY + 100);
  };

  const handleMouseDown = (row, col) => {
    if (isRunning) return; // grid is locked during the animation
    if (hasVisuals) clearVisuals(); // editing invalidates the old result

    if (isStart(row, col)) {
      dragMode.current = "start";
    } else if (isEnd(row, col)) {
      dragMode.current = "end";
    } else {
      // If the node is already a wall, erase it; otherwise draw a wall
      const mode = grid[row][col].isWall ? "erase" : "draw";
      dragMode.current = mode;
      setGrid((g) => setWall(g, row, col, mode === "draw"));
    }
  };

  const handleMouseEnter = (row, col) => {
    const mode = dragMode.current;
    if (!mode || isRunning) return;

    if (mode === "start") {
      if (isEnd(row, col)) return;
      setStart({ row, col });
      // Remove a wall if the start node is dragged onto it
      setGrid((g) => (g[row][col].isWall ? setWall(g, row, col, false) : g));
    } else if (mode === "end") {
      if (isStart(row, col)) return;
      setEnd({ row, col });
      // Remove a wall if the end node is dragged onto it
      setGrid((g) => (g[row][col].isWall ? setWall(g, row, col, false) : g));
    } else {
      // Do not draw or erase on the start/end nodes
      if (isStart(row, col) || isEnd(row, col)) return;
      setGrid((g) => setWall(g, row, col, mode === "draw"));
    }
  };

  const handleMouseUp = () => {
    dragMode.current = null;
  };

  // Remove all walls and any visualization
  const clearWalls = () => {
    clearVisuals();
    setGrid(createGrid());
  };

  // Reset walls, visualization and move start/end back to the defaults
  const resetAll = () => {
    clearVisuals();
    setGrid(createGrid());
    setStart(START);
    setEnd(END);
  };

  // Build a maze or random walls, one wall at a time (animated)
  const generateMaze = (type) => {
    if (isRunning) return;
    clearVisuals();

    // Start from an empty grid
    setGrid(createGrid());

    const allWalls =
      type === "maze" ? recursiveDivisionWalls() : randomWalls(0.3);

    // Never put a wall on the start or end node
    const walls = allWalls.filter(([r, c]) => !isStart(r, c) && !isEnd(r, c));

    // Lock the grid, add walls one by one, then unlock
    setIsRunning(true);
    walls.forEach(([r, c], i) => {
      schedule(() => setGrid((g) => setWall(g, r, c, true)), i * MAZE_DELAY);
    });
    schedule(() => setIsRunning(false), walls.length * MAZE_DELAY + 50);
  };

  // Save the current walls, start and end to the backend
  const saveMaze = async () => {
    const name = mazeName.trim();
    if (!name) {
      setNotice({ type: "error", text: "Enter a name for the board first." });
      return;
    }
    try {
      await api.saveMaze({
        name,
        gridRows: ROWS,
        gridCols: COLS,
        startRow: start.row,
        startCol: start.col,
        endRow: end.row,
        endCol: end.col,
        // The backend stores the walls as a JSON text
        walls: JSON.stringify(getWallList(grid)),
      });
      setMazeName("");
      setSavedMazes(await api.listMazes());
      setNotice({ type: "success", text: `Saved "${name}".` });
    } catch (e) {
      setNotice({ type: "error", text: e.message });
    }
  };

  // Load a saved maze into the grid
  const loadMaze = async (id) => {
    try {
      const data = await api.getMaze(id);
      if (data.gridRows !== ROWS || data.gridCols !== COLS) {
        throw new Error("This board was saved with a different grid size.");
      }
      clearVisuals();
      setGrid(createGridWithWalls(JSON.parse(data.walls)));
      setStart({ row: data.startRow, col: data.startCol });
      setEnd({ row: data.endRow, col: data.endCol });
      setNotice({ type: "success", text: `Loaded "${data.name}".` });
    } catch (e) {
      setNotice({ type: "error", text: e.message });
    }
  };

  const deleteMaze = async (maze) => {
    if (!window.confirm(`Delete "${maze.name}"?`)) return;
    try {
      await api.deleteMaze(maze.id);
      setSavedMazes((list) => list.filter((m) => m.id !== maze.id));
      setNotice({ type: "success", text: `Deleted "${maze.name}".` });
    } catch (e) {
      setNotice({ type: "error", text: e.message });
    }
  };

  return (
    <main className="mx-auto max-w-[1360px] px-6 py-6">
      {/* Search controls: the main job of the page */}
      <section aria-label="Search controls">
        <div className="flex flex-wrap items-center gap-3">
          <div className="segmented" role="group" aria-label="Algorithm">
            {Object.entries(ALGORITHMS).map(([key, a]) => (
              <button
                key={key}
                type="button"
                aria-pressed={algorithm === key}
                disabled={isRunning}
                onClick={() => setAlgorithm(key)}
              >
                {a.short}
              </button>
            ))}
          </div>

          <div className="segmented" role="group" aria-label="Animation speed">
            {Object.entries(SPEEDS).map(([key, s]) => (
              <button
                key={key}
                type="button"
                aria-pressed={speed === key}
                disabled={isRunning}
                onClick={() => setSpeed(key)}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button
            onClick={visualize}
            disabled={isRunning}
            className="btn btn-primary px-6"
          >
            {isRunning ? "Searching…" : "Visualize"}
          </button>
        </div>

        <p className="mt-3 max-w-prose text-sm text-muted">
          {ALGORITHMS[algorithm].description}
        </p>
      </section>

      <div className="mt-6 flex flex-col gap-8 xl:flex-row xl:gap-6">
        {/* Board */}
        <section className="min-w-0" aria-label="Board">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => generateMaze("maze")}
              disabled={isRunning}
              className="btn"
            >
              Generate maze
            </button>
            <button
              onClick={() => generateMaze("random")}
              disabled={isRunning}
              className="btn"
            >
              Random walls
            </button>
            <span
              className="mx-1 hidden h-5 w-px bg-line-strong sm:block"
              aria-hidden="true"
            />
            <button
              onClick={clearVisuals}
              disabled={isRunning || !hasVisuals}
              className="btn btn-quiet"
            >
              Clear path
            </button>
            <button
              onClick={clearWalls}
              disabled={isRunning}
              className="btn btn-quiet"
            >
              Clear walls
            </button>
            <button
              onClick={resetAll}
              disabled={isRunning}
              className="btn btn-quiet"
            >
              Reset
            </button>
          </div>

          <div className="overflow-x-auto pb-1">
            <Grid
              grid={grid}
              start={start}
              end={end}
              visited={visited}
              pathSet={pathSet}
              onMouseDown={handleMouseDown}
              onMouseEnter={handleMouseEnter}
              onMouseUp={handleMouseUp}
            />
          </div>

          <ul className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
            <li className="flex items-center gap-2">
              <span className="block h-3.5 w-3.5 rounded-full bg-marker-start" />
              Start
            </li>
            <li className="flex items-center gap-2">
              <span className="block h-3.5 w-3.5 rounded-full border-[3px] border-marker-end" />
              End
            </li>
            <li className="flex items-center gap-2">
              <span className="block h-3.5 w-3.5 bg-ink" />
              Wall
            </li>
            <li className="flex items-center gap-2">
              <span className="block h-3.5 w-3.5 border border-line-strong bg-visited" />
              Checked
            </li>
            <li className="flex items-center gap-2">
              <span className="block h-3.5 w-3.5 bg-path" />
              Shortest path
            </li>
          </ul>
          <p className="mt-2 text-sm text-muted">
            Drag on the board to draw or erase walls. Drag the start and end
            markers to move them.
          </p>
        </section>

        {/* Right rail: result and saved boards, separated by lines instead of cards */}
        <aside className="w-full border-t border-line pt-6 xl:w-[17rem] xl:shrink-0 xl:border-l xl:border-t-0 xl:pl-6 xl:pt-0">
          <section aria-live="polite">
            <h2 className="font-display text-lg font-semibold">This run</h2>

            {result && result.pathLength > 0 && (
              <dl className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Cells checked</dt>
                  <dd className="font-semibold tabular-nums">{result.visitedCount}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Cells on path</dt>
                  <dd className="font-semibold tabular-nums">{result.pathLength}</dd>
                </div>
              </dl>
            )}
            {result && result.pathLength === 0 && (
              <p className="mt-3 text-sm text-danger">
                No path found after checking {result.visitedCount} cells. The end
                is blocked. Remove a wall and run again.
              </p>
            )}
            {!result && (
              <p className="mt-3 text-sm text-muted">
                {isRunning
                  ? "Searching…"
                  : "Press Visualize to see how many cells the search checks."}
              </p>
            )}
          </section>

          <section className="mt-8 border-t border-line pt-6">
            <h2 className="font-display text-lg font-semibold">Saved boards</h2>

            {!user ? (
              <p className="mt-3 text-sm text-muted">
                <Link
                  to="/login"
                  className="font-semibold text-accent underline underline-offset-2"
                >
                  Log in
                </Link>{" "}
                to save boards and keep a history of your runs.
              </p>
            ) : (
              <>
                <div className="mt-3 space-y-2">
                  <input
                    value={mazeName}
                    onChange={(e) => setMazeName(e.target.value)}
                    maxLength={100}
                    placeholder="Board name"
                    aria-label="Board name"
                    className="field"
                  />
                  <button
                    onClick={saveMaze}
                    disabled={isRunning}
                    className="btn w-full"
                  >
                    Save this board
                  </button>
                </div>

                {notice && (
                  <p
                    role="status"
                    className={`mt-3 text-sm ${
                      notice.type === "error" ? "text-danger" : "text-success"
                    }`}
                  >
                    {notice.text}
                  </p>
                )}

                {savedMazes.length === 0 ? (
                  <p className="mt-3 text-sm text-muted">
                    No saved boards yet. Draw walls, name the board and save it.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-line border-t border-line">
                    {savedMazes.map((m) => (
                      <li
                        key={m.id}
                        className="flex items-center justify-between gap-2 py-3"
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{m.name}</p>
                          <p className="text-xs text-muted">
                            {formatDate(m.createdAt)}
                          </p>
                        </div>
                        <div className="flex shrink-0 gap-1">
                          <button
                            onClick={() => loadMaze(m.id)}
                            disabled={isRunning}
                            className="btn btn-sm"
                          >
                            Load
                          </button>
                          <button
                            onClick={() => deleteMaze(m)}
                            disabled={isRunning}
                            className="btn btn-sm btn-danger-quiet"
                          >
                            Delete
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}