import React, { useState } from 'react';
import { GitCommitHorizontal, Plus, RefreshCw, Trash2, Unlink } from 'lucide-react';
import { useGameStore } from '../../store/useGameStore';
import { getWorldById } from '../../worlds';

export const GraphEditor: React.FC = () => {
  const worldId = useGameStore((s) => s.worldId);
  const nodes = useGameStore((s) => s.nodes);
  const source = useGameStore((s) => s.source);
  const isPlaying = useGameStore((s) => s.isPlaying);
  const addNode = useGameStore((s) => s.addNode);
  const removeNode = useGameStore((s) => s.removeNode);
  const addEdge = useGameStore((s) => s.addEdge);
  const removeEdge = useGameStore((s) => s.removeEdge);
  const clearGraph = useGameStore((s) => s.clearGraph);
  const showToast = useGameStore((s) => s.showToast);

  const [nodeName, setNodeName] = useState('');
  const [fromNode, setFromNode] = useState(nodes[0] ?? '');
  const [toNode, setToNode] = useState(nodes[1] ?? nodes[0] ?? '');
  const [edgeWeight, setEdgeWeight] = useState('4');

  const world = getWorldById(worldId);

  const activeFrom = nodes.includes(fromNode) ? fromNode : (nodes[0] ?? '');
  const activeTo = nodes.includes(toNode) ? toNode : (nodes[1] ?? nodes[0] ?? '');

  const handleAddNode = () => {
    try {
      addNode(nodeName);
      setNodeName('');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid node name');
    }
  };

  const handleAddEdge = () => {
    try {
      addEdge(activeFrom, activeTo, edgeWeight);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Invalid edge');
    }
  };

  return (
    <div className="space-y-3 pt-2 text-xs">
      {/* Add Node */}
      <div>
        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">
          Add Checkpoint
        </label>
        <div className="flex gap-1.5">
          <input
            type="text"
            maxLength={8}
            disabled={isPlaying}
            value={nodeName}
            onChange={(e) => setNodeName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddNode();
            }}
            placeholder="e.g. E or BOSS"
            className="h-8 flex-1 rounded-lg border border-white/15 bg-slate-950/70 px-2.5 text-xs text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="button"
            disabled={isPlaying}
            onClick={handleAddNode}
            title="Add Node"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition hover:bg-white/20"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Connect Edge */}
      <div>
        <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider opacity-75">
          Connect Route & Cost
        </label>
        <div className="grid grid-cols-3 gap-1.5">
          <select
            disabled={isPlaying}
            value={activeFrom}
            onChange={(e) => setFromNode(e.target.value)}
            className="h-8 rounded-lg border border-white/15 bg-slate-950/70 px-1.5 text-xs text-white"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <select
            disabled={isPlaying}
            value={activeTo}
            onChange={(e) => setToNode(e.target.value)}
            className="h-8 rounded-lg border border-white/15 bg-slate-950/70 px-1.5 text-xs text-white"
          >
            {nodes.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="1"
            disabled={isPlaying}
            value={edgeWeight}
            onChange={(e) => setEdgeWeight(e.target.value)}
            placeholder="Cost"
            className="h-8 rounded-lg border border-white/15 bg-slate-950/70 px-2 text-xs text-white"
          />
        </div>
        <button
          type="button"
          disabled={isPlaying}
          onClick={handleAddEdge}
          style={{ borderColor: `${world.accent}55` }}
          className="mt-1.5 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border bg-white/10 font-bold text-white transition hover:bg-white/20"
        >
          <GitCommitHorizontal className="h-3.5 w-3.5" />
          Add Edge
        </button>
      </div>

      {/* Removal & Reset */}
      <div className="grid grid-cols-2 gap-1.5">
        <button
          type="button"
          disabled={isPlaying || !source}
          onClick={() => removeNode(source)}
          className="flex h-8 items-center justify-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 text-[11px] font-bold text-rose-200 transition hover:bg-rose-500/20"
        >
          <Trash2 className="h-3 w-3" />
          Del Source
        </button>
        <button
          type="button"
          disabled={isPlaying}
          onClick={() => removeEdge(activeFrom, activeTo)}
          className="flex h-8 items-center justify-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/10 text-[11px] font-bold text-rose-200 transition hover:bg-rose-500/20"
        >
          <Unlink className="h-3 w-3" />
          Del Edge
        </button>
      </div>

      <button
        type="button"
        disabled={isPlaying}
        onClick={clearGraph}
        className="flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 text-[11px] font-semibold text-slate-300 transition hover:bg-white/10"
      >
        <RefreshCw className="h-3 w-3" />
        Clear Canvas
      </button>
    </div>
  );
};

