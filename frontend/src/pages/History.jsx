import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../services/api";
import { formatDate } from "../utils/format";

const LABELS = {
  astar: "A* Search",
  dijkstra: "Dijkstra",
  bfs: "Breadth-First Search",
};

export default function History() {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .listRuns()
      .then(setRuns)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  // Number of runs and average checked cells for each algorithm
  const stats = useMemo(() => {
    const byAlgorithm = {};
    runs.forEach((r) => {
      const s = (byAlgorithm[r.algorithm] ??= { runs: 0, visited: 0 });
      s.runs += 1;
      s.visited += r.visitedCount;
    });
    return Object.entries(byAlgorithm).map(([key, s]) => ({
      key,
      runs: s.runs,
      avgVisited: Math.round(s.visited / s.runs),
    }));
  }, [runs]);

  // The longest bar is the algorithm that checked the most cells on average
  const maxAvg = Math.max(...stats.map((s) => s.avgVisited), 1);

  return (
    <main className="mx-auto max-w-4xl px-6 py-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Run history</h1>

      {loading && <p className="mt-6 text-muted">Loading…</p>}
      {error && (
        <p role="alert" className="mt-6 text-danger">
          {error}
        </p>
      )}

      {!loading && !error && runs.length === 0 && (
        <p className="mt-6 text-muted">
          No runs yet. Press Visualize on the{" "}
          <Link to="/" className="font-semibold text-accent underline underline-offset-2">
            board
          </Link>{" "}
          and every run is saved here.
        </p>
      )}

      {stats.length > 0 && (
        <section className="mt-8">
          <h2 className="font-display text-lg font-semibold">Average cells checked</h2>
          <p className="mt-1 text-sm text-muted">
            A shorter bar means less searching. Runs on different boards are not
            directly comparable.
          </p>
          <ul className="mt-4 space-y-3">
            {stats.map((s) => (
              <li
                key={s.key}
                className="grid grid-cols-[8rem_1fr] items-center gap-x-4 gap-y-1 text-sm sm:grid-cols-[10rem_1fr_9rem]"
              >
                <span className="font-medium">{LABELS[s.key] ?? s.key}</span>
                <div className="h-2.5 rounded-full bg-line">
                  <div
                    className="h-full rounded-full bg-accent"
                    style={{ width: `${(s.avgVisited / maxAvg) * 100}%` }}
                  />
                </div>
                <span className="col-span-2 text-muted tabular-nums sm:col-span-1">
                  {s.avgVisited} avg · {s.runs} {s.runs === 1 ? "run" : "runs"}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {runs.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-lg font-semibold">Latest runs</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-muted">
                <tr>
                  <th className="py-2 pr-4 font-medium">Date</th>
                  <th className="py-2 pr-4 font-medium">Algorithm</th>
                  <th className="py-2 pr-4 font-medium">Checked</th>
                  <th className="py-2 pr-4 font-medium">Path</th>
                  <th className="py-2 font-medium">Walls</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id} className="border-t border-line">
                    <td className="py-2.5 pr-4 text-muted">{formatDate(r.createdAt)}</td>
                    <td className="py-2.5 pr-4 font-medium">
                      {LABELS[r.algorithm] ?? r.algorithm}
                    </td>
                    <td className="py-2.5 pr-4 tabular-nums">{r.visitedCount}</td>
                    <td className="py-2.5 pr-4 tabular-nums">
                      {r.pathLength > 0 ? (
                        r.pathLength
                      ) : (
                        <span className="text-danger">No path</span>
                      )}
                    </td>
                    <td className="py-2.5 tabular-nums">{r.wallCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}