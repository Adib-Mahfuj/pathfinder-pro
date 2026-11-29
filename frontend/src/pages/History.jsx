import { useEffect, useMemo, useState } from "react";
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

  // Number of runs and average visited nodes for each algorithm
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

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-2xl font-bold mb-4">Run History</h1>

      {loading && <p className="text-slate-400">Loading...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && runs.length === 0 && (
        <p className="text-slate-400">
          No runs yet. Go to the Visualizer and press Visualize, results are saved here
          automatically.
        </p>
      )}

      {stats.length > 0 && (
        <div className="flex flex-wrap gap-3 mb-6">
          {stats.map((s) => (
            <div
              key={s.key}
              className="px-4 py-3 rounded bg-slate-800 border border-slate-700"
            >
              <p className="font-semibold">{LABELS[s.key] ?? s.key}</p>
              <p className="text-sm text-slate-400">
                {s.runs} runs · avg {s.avgVisited} visited nodes
              </p>
            </div>
          ))}
        </div>
      )}

      {runs.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border border-slate-700">
            <thead className="bg-slate-800 text-slate-300">
              <tr>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Algorithm</th>
                <th className="px-3 py-2">Visited</th>
                <th className="px-3 py-2">Path</th>
                <th className="px-3 py-2">Walls</th>
              </tr>
            </thead>
            <tbody>
              {runs.map((r) => (
                <tr key={r.id} className="border-t border-slate-700">
                  <td className="px-3 py-2">{formatDate(r.createdAt)}</td>
                  <td className="px-3 py-2">{LABELS[r.algorithm] ?? r.algorithm}</td>
                  <td className="px-3 py-2">{r.visitedCount}</td>
                  <td className="px-3 py-2">
                    {r.pathLength > 0 ? (
                      r.pathLength
                    ) : (
                      <span className="text-red-400">No path</span>
                    )}
                  </td>
                  <td className="px-3 py-2">{r.wallCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}