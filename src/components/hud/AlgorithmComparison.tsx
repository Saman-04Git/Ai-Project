import React from 'react';
import { useGameStore } from '../../store/useGameStore';

export const AlgorithmComparison: React.FC = () => {
  const bfs = useGameStore((s) => s.bfsComparison);
  const ucs = useGameStore((s) => s.ucsComparison);

  const costSaved =
    bfs.cost !== null &&
    ucs?.cost !== null &&
    ucs?.cost !== undefined &&
    bfs.cost > ucs.cost
      ? bfs.cost - ucs.cost
      : null;

  return (
    <div data-testid="algorithm-comparison" className="space-y-2.5 text-xs">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-slate-950/60">
        <table className="w-full border-collapse text-left text-[11px]">
          <thead>
            <tr className="border-b border-white/10 bg-white/5 text-slate-400">
              <th className="px-2.5 py-2 font-bold">Algo</th>
              <th className="px-2 py-2 font-bold">Route</th>
              <th className="px-2 py-2 font-bold">Edges</th>
              <th className="px-2 py-2 font-bold">Cost</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-white/5 text-slate-200">
              <td className="px-2.5 py-2 font-extrabold text-sky-300">BFS</td>
              <td className="px-2 py-2 font-mono text-[10px]">
                {bfs.path ? bfs.path.join('→') : 'No path'}
              </td>
              <td className="px-2 py-2">{bfs.edges ?? '—'}</td>
              <td className="px-2 py-2 font-bold">{bfs.cost ?? '—'}</td>
            </tr>
            <tr className="text-slate-100">
              <td className="px-2.5 py-2 font-extrabold text-emerald-300">UCS</td>
              <td className="px-2 py-2 font-mono text-[10px]">
                {ucs?.path ? ucs.path.join('→') : ucs?.error ? 'Rejected' : 'No path'}
              </td>
              <td className="px-2 py-2">
                {ucs?.path ? ucs.path.length - 1 : '—'}
              </td>
              <td className="px-2 py-2 font-bold text-emerald-300">
                {ucs?.cost ?? '—'}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <p className="rounded-xl border border-white/10 bg-white/5 p-2.5 text-[11px] leading-relaxed text-slate-300">
        {costSaved !== null
          ? `UCS saves ${costSaved} total cost over BFS by preferring lower cumulative edge weights over fewer hops.`
          : 'BFS minimizes edge hops; UCS minimizes cumulative path cost.'}
      </p>
    </div>
  );
};

