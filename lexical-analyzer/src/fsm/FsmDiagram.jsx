import React, { useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getStraightPath,
  MarkerType,
} from 'reactflow'
import 'reactflow/dist/style.css'
import { ACCEPT_STATES, START_STATE } from './fsm.js'

/* ── Custom self-loop edge ─────────────────────────────────────────── */
function SelfLoopEdge({ id, sourceX, sourceY, label, style = {}, markerEnd, data }) {
  const r = 28
  const d = `M ${sourceX} ${sourceY - 12}
             C ${sourceX - r * 2} ${sourceY - r * 3},
               ${sourceX + r * 2} ${sourceY - r * 3},
               ${sourceX} ${sourceY - 12}`
  const labelX = sourceX
  const labelY = sourceY - r * 3 + 4
  return (
    <>
      <path id={id} d={d} fill="none" style={style} markerEnd={markerEnd} />
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
            fontSize: 11,
            background: '#111827',
            color: data?.active ? '#fbbf24' : '#9ca3af',
            padding: '1px 5px',
            borderRadius: 4,
            pointerEvents: 'none',
            fontFamily: 'monospace',
          }}
          className="nodrag nopan"
        >
          {label}
        </div>
      </EdgeLabelRenderer>
    </>
  )
}

const edgeTypes = { selfloop: SelfLoopEdge }

/* ── Node style helpers ────────────────────────────────────────────── */
function nodeStyle(state, activeState) {
  const isActive = activeState === state
  const isAccept = ACCEPT_STATES.has(state)
  const isStart = state === START_STATE
  const isDead = state === 'C'

  if (isActive) {
    return {
      background: '#d97706',
      border: '2.5px solid #fbbf24',
      color: '#fff',
      borderRadius: '50%',
      width: 56,
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 15,
      fontWeight: 'bold',
      fontFamily: 'monospace',
      boxShadow: '0 0 16px #fbbf2488',
    }
  }
  if (isAccept) {
    return {
      background: '#052e16',
      border: '3px double #4ade80',
      color: '#86efac',
      borderRadius: '50%',
      width: 56,
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 15,
      fontWeight: 'bold',
      fontFamily: 'monospace',
    }
  }
  if (isStart) {
    return {
      background: '#172554',
      border: '2px solid #60a5fa',
      color: '#bfdbfe',
      borderRadius: '50%',
      width: 56,
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 15,
      fontWeight: 'bold',
      fontFamily: 'monospace',
    }
  }
  if (isDead) {
    return {
      background: '#1c0a0a',
      border: '2px solid #7f1d1d',
      color: '#fca5a5',
      borderRadius: '50%',
      width: 56,
      height: 56,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: 15,
      fontWeight: 'bold',
      fontFamily: 'monospace',
    }
  }
  return {
    background: '#1e2130',
    border: '2px solid #3a3f5c',
    color: '#e2e8f0',
    borderRadius: '50%',
    width: 56,
    height: 56,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 15,
    fontWeight: 'bold',
    fontFamily: 'monospace',
  }
}

function edgeStyle(active) {
  return {
    stroke: active ? '#fbbf24' : '#4b5563',
    strokeWidth: active ? 2.5 : 1.5,
  }
}

/* ── Layout positions ──────────────────────────────────────────────── */
//        S(200,120)
//       /           \
//   A(80,260)    B(320,260)
//       \
//    C(80,400)

const POS = {
  S: { x: 172, y:  60 },
  A: { x:  52, y: 200 },
  B: { x: 292, y: 200 },
  C: { x:  52, y: 340 },
}

/* ── Main component ────────────────────────────────────────────────── */
export default function FsmDiagram({ activeState = null, activeEdge = null }) {
  const nodes = useMemo(() => [
    {
      id: 'S',
      position: POS.S,
      data: { label: 'S' },
      style: nodeStyle('S', activeState),
      type: 'default',
      draggable: false,
    },
    {
      id: 'A',
      position: POS.A,
      data: { label: 'A' },
      style: nodeStyle('A', activeState),
      type: 'default',
      draggable: false,
    },
    {
      id: 'B',
      position: POS.B,
      data: { label: 'B' },
      style: nodeStyle('B', activeState),
      type: 'default',
      draggable: false,
    },
    {
      id: 'C',
      position: POS.C,
      data: { label: 'C' },
      style: nodeStyle('C', activeState),
      type: 'default',
      draggable: false,
    },
  ], [activeState])

  const isActive = (from, ch) => activeEdge?.from === from && activeEdge?.char === ch

  const edges = useMemo(() => {
    const mkEdge = (id, source, target, label, opts = {}) => {
      const active = activeEdge?.from === source && activeEdge?.char === label
      return {
        id,
        source,
        target,
        label,
        type: opts.type ?? 'default',
        animated: active,
        style: edgeStyle(active),
        labelStyle: { fill: active ? '#fbbf24' : '#9ca3af', fontSize: 11, fontFamily: 'monospace' },
        labelBgStyle: { fill: '#111827' },
        markerEnd: { type: MarkerType.ArrowClosed, color: active ? '#fbbf24' : '#4b5563' },
        data: opts.data,
        ...( opts.extra ?? {} ),
      }
    }

    return [
      mkEdge('S-0-A', 'S', 'A', '0'),
      mkEdge('S-1-B', 'S', 'B', '1'),
      mkEdge('A-0-C', 'A', 'C', '0'),
      mkEdge('A-1-B', 'A', 'B', '1'),
      mkEdge('B-0-A', 'B', 'A', '0'),
      mkEdge('B-1-B', 'B', 'B', '1', {
        type: 'selfloop',
        data: { active: activeEdge?.from === 'B' && activeEdge?.char === '1' },
        extra: {
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: (activeEdge?.from === 'B' && activeEdge?.char === '1') ? '#fbbf24' : '#4b5563',
          },
        },
      }),
      mkEdge('C-0-C', 'C', 'C', '0', {
        type: 'selfloop',
        data: { active: activeEdge?.from === 'C' && activeEdge?.char === '0' },
        extra: {
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: (activeEdge?.from === 'C' && activeEdge?.char === '0') ? '#fbbf24' : '#4b5563',
          },
        },
      }),
      mkEdge('C-1-C', 'C', 'C', '1', {
        type: 'selfloop',
        data: { active: activeEdge?.from === 'C' && activeEdge?.char === '1' },
        extra: {
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: (activeEdge?.from === 'C' && activeEdge?.char === '1') ? '#fbbf24' : '#4b5563',
          },
        },
      }),
    ]
  }, [activeEdge])

  return (
    <div className="relative rounded-xl border border-gray-700 overflow-hidden" style={{ height: 460 }}>
      {/* Legend */}
      <div className="absolute bottom-3 left-3 z-10 flex flex-col gap-1 text-xs bg-gray-900/90 border border-gray-700 rounded-lg p-2.5">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border-2 border-blue-400 bg-blue-950" />
          <span className="text-gray-400">Start state</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border-[3px] border-double border-green-400 bg-green-950" />
          <span className="text-gray-400">Accept state</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border-2 border-red-800 bg-red-950" />
          <span className="text-gray-400">Dead/trap state</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded-full border-2 border-yellow-400 bg-yellow-700" />
          <span className="text-gray-400">Active state</span>
        </div>
      </div>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        edgeTypes={edgeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={false}
        panOnDrag={true}
        zoomOnScroll={true}
        attributionPosition="bottom-right"
      >
        <Background color="#2a2f45" gap={20} />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  )
}
