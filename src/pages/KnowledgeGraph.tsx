import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Network,
  BookOpen,
  FolderKanban,
  StickyNote,
  Tag,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';

type NodeKind = 'category' | 'collection' | 'resource' | 'note';

interface GraphNode {
  id: string;
  label: string;
  kind: NodeKind;
  x: number;
  y: number;
  color: string;
  meta?: string;
  url?: string;
  targetRoute: string;
}

interface GraphEdge {
  from: string;
  to: string;
}

export default function KnowledgeGraphPage() {
  const navigate = useNavigate();
  const { resources, categories, collections, notes } = useApp();

  const [filterKind, setFilterKind] = useState<'all' | NodeKind>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);

  const { nodes, edges } = useMemo(() => {
    const cx = 460;
    const cy = 320;
    const nodeList: GraphNode[] = [];
    const edgeList: GraphEdge[] = [];

    // Ring 1: Active Categories (inner ring)
    const activeCats = categories.filter((c) =>
      resources.some((r) => r.category_id === c.id)
    );
    activeCats.forEach((cat, i) => {
      const angle = (i / Math.max(1, activeCats.length)) * Math.PI * 2 - Math.PI / 2;
      const r = 115;
      nodeList.push({
        id: `cat:${cat.id}`,
        label: cat.name,
        kind: 'category',
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        color: cat.color || '#6366F1',
        meta: `${resources.filter((res) => res.category_id === cat.id).length} resources`,
        targetRoute: '/library',
      });
    });

    // Ring 2: Collections (top-outer arc / mid ring)
    collections.forEach((col, i) => {
      const angle = (i / Math.max(1, collections.length)) * Math.PI * 2 + 0.35;
      const r = 185;
      const colNodeId = `col:${col.id}`;
      nodeList.push({
        id: colNodeId,
        label: col.title,
        kind: 'collection',
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        color: col.color || '#8B5CF6',
        meta: `${col.resources_count || 0} saved items`,
        targetRoute: '/collections',
      });
      (col.resource_ids || []).forEach((resId) => {
        edgeList.push({ from: colNodeId, to: `res:${resId}` });
      });
    });

    // Ring 3: Resources (outer ring)
    resources.slice(0, 24).forEach((res, i) => {
      const angle = (i / Math.max(1, Math.min(24, resources.length))) * Math.PI * 2;
      const r = 255;
      const resNodeId = `res:${res.id}`;
      nodeList.push({
        id: resNodeId,
        label: res.title,
        kind: 'resource',
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        color:
          res.status === 'completed'
            ? '#10B981'
            : res.status === 'in_progress'
            ? '#3B82F6'
            : '#F59E0B',
        meta: `${res.platform.toUpperCase()} • ${res.status.replace('_', ' ')}`,
        url: res.url,
        targetRoute: `/library?id=${res.id}`,
      });
      if (res.category_id) {
        edgeList.push({ from: `cat:${res.category_id}`, to: resNodeId });
      }
    });

    // Ring 4: Notes (outermost satellite ring)
    notes.slice(0, 16).forEach((note, i) => {
      const angle = (i / Math.max(1, Math.min(16, notes.length))) * Math.PI * 2 + 0.2;
      const r = 305;
      const noteNodeId = `note:${note.id}`;
      nodeList.push({
        id: noteNodeId,
        label: note.title,
        kind: 'note',
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r,
        color: '#EC4899',
        meta: note.tags.join(', ') || 'Markdown Note',
        targetRoute: '/notes',
      });
      if (note.resource_id) {
        edgeList.push({ from: `res:${note.resource_id}`, to: noteNodeId });
      }
    });

    return { nodes: nodeList, edges: edgeList };
  }, [categories, collections, notes, resources]);

  const visibleNodes = useMemo(
    () => (filterKind === 'all' ? nodes : nodes.filter((n) => n.kind === filterKind)),
    [filterKind, nodes]
  );

  const visibleNodeSet = useMemo(() => new Set(visibleNodes.map((n) => n.id)), [visibleNodes]);
  const visibleEdges = useMemo(
    () => edges.filter((e) => visibleNodeSet.has(e.from) && visibleNodeSet.has(e.to)),
    [edges, visibleNodeSet]
  );

  const activeId = hoveredNodeId || selectedNodeId;
  const connectedIds = useMemo(() => {
    if (!activeId) return new Set<string>();
    const set = new Set<string>([activeId]);
    visibleEdges.forEach((e) => {
      if (e.from === activeId) set.add(e.to);
      if (e.to === activeId) set.add(e.from);
    });
    return set;
  }, [activeId, visibleEdges]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || null;

  return (
    <div className="max-w-7xl mx-auto space-y-5 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <Network className="w-6 h-6 text-brand-500 dark:text-brand-400" />
            <span>Knowledge Graph</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Visual map of how your Categories, Collections, Resources, and Notes connect
          </p>
        </div>

        {/* Filter & Zoom Controls */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 text-xs font-medium shadow-sm dark:shadow-none overflow-x-auto max-w-full">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'category', label: 'Categories' },
                { id: 'collection', label: 'Collections' },
                { id: 'resource', label: 'Resources' },
                { id: 'note', label: 'Notes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilterKind(tab.id)}
                className={`px-2.5 py-1.5 rounded-lg transition-colors whitespace-nowrap ${
                  filterKind === tab.id
                    ? 'bg-brand-600 text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-1 shadow-sm dark:shadow-none">
            <button
              onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[11px] font-mono px-1.5 text-slate-600 dark:text-slate-300">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => {
                setZoom(1);
                setSelectedNodeId(null);
              }}
              className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Reset View"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Graph + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        <div className="lg:col-span-3 rounded-2xl bg-white dark:bg-charcoal-900/80 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none overflow-hidden relative min-h-[340px] md:min-h-[540px] flex items-center justify-center">
          <svg
            viewBox="0 0 920 640"
            className="w-full h-[340px] md:h-[540px] select-none"
          >
            <g transform={`translate(460, 320) scale(${zoom}) translate(-460, -320)`}>
              {/* Concentric subtle guide rings */}
              {[115, 185, 255, 305].map((r) => (
                <circle
                  key={r}
                  cx={460}
                  cy={320}
                  r={r}
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800/70"
                  strokeDasharray="4 4"
                />
              ))}

              {/* Edges */}
              {visibleEdges.map((edge, idx) => {
                const fromNode = nodes.find((n) => n.id === edge.from);
                const toNode = nodes.find((n) => n.id === edge.to);
                if (!fromNode || !toNode) return null;
                const isHighlighted =
                  activeId && connectedIds.has(edge.from) && connectedIds.has(edge.to);
                return (
                  <line
                    key={`${edge.from}-${edge.to}-${idx}`}
                    x1={fromNode.x}
                    y1={fromNode.y}
                    x2={toNode.x}
                    y2={toNode.y}
                    stroke={isHighlighted ? '#6366F1' : 'currentColor'}
                    strokeWidth={isHighlighted ? 2 : 1}
                    strokeOpacity={activeId ? (isHighlighted ? 0.9 : 0.12) : 0.35}
                    className={isHighlighted ? '' : 'text-slate-300 dark:text-slate-700'}
                  />
                );
              })}

              {/* Nodes */}
              {visibleNodes.map((node) => {
                const isSelected = node.id === selectedNodeId;
                const isDimmed = Boolean(activeId && !connectedIds.has(node.id));
                const radius =
                  node.kind === 'category'
                    ? 12
                    : node.kind === 'collection'
                    ? 10
                    : node.kind === 'resource'
                    ? 8
                    : 7;

                return (
                  <g
                    key={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    onClick={() => setSelectedNodeId(node.id)}
                    onMouseEnter={() => setHoveredNodeId(node.id)}
                    onMouseLeave={() => setHoveredNodeId(null)}
                    className="cursor-pointer transition-opacity duration-150"
                    style={{ opacity: isDimmed ? 0.22 : 1 }}
                  >
                    {isSelected && (
                      <circle r={radius + 6} fill={node.color} fillOpacity={0.22} />
                    )}
                    <circle
                      r={radius}
                      fill={node.color}
                      stroke="#ffffff"
                      strokeWidth={isSelected ? 2.5 : 1.5}
                    />
                    <text
                      y={radius + 13}
                      textAnchor="middle"
                      className="fill-slate-700 dark:fill-slate-300 text-[10px] font-medium pointer-events-none"
                    >
                      {node.label.length > 20 ? `${node.label.slice(0, 19)}…` : node.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Legend */}
          <div className="absolute bottom-3 left-3 flex flex-wrap gap-3 px-3 py-1.5 rounded-xl bg-white/90 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 backdrop-blur">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" /> Categories
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-violet-500" /> Collections
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500" /> Notes
            </span>
          </div>
        </div>

        {/* Node Inspector Sidebar */}
        <div className="rounded-2xl bg-white dark:bg-charcoal-900/80 border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none p-5 flex flex-col justify-between space-y-4">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: selectedNode.color }}
                />
                <span className="text-[11px] uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400">
                  {selectedNode.kind}
                </span>
              </div>

              <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                {selectedNode.label}
              </h3>

              {selectedNode.meta && (
                <p className="text-xs text-slate-500 dark:text-slate-400">{selectedNode.meta}</p>
              )}

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase">
                  Connected Nodes ({Math.max(0, connectedIds.size - 1)})
                </p>
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {Array.from(connectedIds)
                    .filter((id) => id !== selectedNode.id)
                    .map((id) => {
                      const n = nodes.find((item) => item.id === id);
                      if (!n) return null;
                      return (
                        <button
                          key={id}
                          onClick={() => setSelectedNodeId(id)}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 truncate"
                        >
                          {n.label}
                        </button>
                      );
                    })}
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => navigate(selectedNode.targetRoute)}
                  className="w-full py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-medium"
                >
                  Open in Vault
                </button>
                {selectedNode.url && (
                  <a
                    href={selectedNode.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Open Original URL</span>
                  </a>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto">
                <Network className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Click any node
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect relationships between your saved technical resources, notes, categories, and collections.
              </p>
              <div className="pt-4 grid grid-cols-2 gap-2 text-left text-[11px]">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <Tag className="w-3.5 h-3.5 text-indigo-500 mb-1" />
                  <p className="font-semibold text-slate-900 dark:text-white">{categories.length}</p>
                  <p className="text-slate-500 dark:text-slate-400">Categories</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <FolderKanban className="w-3.5 h-3.5 text-violet-500 mb-1" />
                  <p className="font-semibold text-slate-900 dark:text-white">{collections.length}</p>
                  <p className="text-slate-500 dark:text-slate-400">Collections</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <BookOpen className="w-3.5 h-3.5 text-emerald-500 mb-1" />
                  <p className="font-semibold text-slate-900 dark:text-white">{resources.length}</p>
                  <p className="text-slate-500 dark:text-slate-400">Resources</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                  <StickyNote className="w-3.5 h-3.5 text-pink-500 mb-1" />
                  <p className="font-semibold text-slate-900 dark:text-white">{notes.length}</p>
                  <p className="text-slate-500 dark:text-slate-400">Notes</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
