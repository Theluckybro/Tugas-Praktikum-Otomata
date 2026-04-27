import React, { useCallback } from 'react'
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from 'reactflow'
import 'reactflow/dist/style.css'

/**
 * Static DFA diagram showing the high-level state machine of the tokenizer.
 * States: START → (branches per token type) → ACCEPT / ERROR
 */
const NODE_STYLE = {
  background: '#1e2130',
  border: '1.5px solid #3a3f5c',
  color: '#e2e8f0',
  borderRadius: '8px',
  padding: '6px 12px',
  fontSize: '12px',
  fontFamily: 'monospace',
}

const ACCEPT_STYLE = {
  ...NODE_STYLE,
  border: '2px solid #4ade80',
  background: '#052e16',
  color: '#86efac',
}

const START_STYLE = {
  ...NODE_STYLE,
  border: '2px solid #60a5fa',
  background: '#172554',
  color: '#bfdbfe',
  fontSize: '14px',
  fontWeight: 'bold',
}

const INITIAL_NODES = [
  { id: 'q0', position: { x: 320, y: 20  }, data: { label: 'q0 START' }, style: START_STYLE },

  { id: 'q1',  position: { x: 20,  y: 140 }, data: { label: 'q1 Letter/_ ' }, style: NODE_STYLE },
  { id: 'q2',  position: { x: 160, y: 140 }, data: { label: 'q2 Digit'     }, style: NODE_STYLE },
  { id: 'q3',  position: { x: 300, y: 140 }, data: { label: 'q3 "  '        }, style: NODE_STYLE },
  { id: 'q4',  position: { x: 440, y: 140 }, data: { label: "q4 '"          }, style: NODE_STYLE },
  { id: 'q5',  position: { x: 580, y: 140 }, data: { label: 'q5 /'          }, style: NODE_STYLE },
  { id: 'q6',  position: { x: 720, y: 140 }, data: { label: 'q6 Op/Delim'   }, style: NODE_STYLE },
  { id: 'q7',  position: { x: 860, y: 140 }, data: { label: 'q7 #'          }, style: NODE_STYLE },

  { id: 'q1a', position: { x: 20,  y: 260 }, data: { label: 'q1a ident/kw'  }, style: NODE_STYLE },
  { id: 'q2a', position: { x: 100, y: 260 }, data: { label: 'q2a int'        }, style: NODE_STYLE },
  { id: 'q2b', position: { x: 200, y: 260 }, data: { label: 'q2b . (float)' }, style: NODE_STYLE },
  { id: 'q2c', position: { x: 300, y: 260 }, data: { label: 'q2c float'     }, style: NODE_STYLE },
  { id: 'q3a', position: { x: 400, y: 260 }, data: { label: 'q3a str chars' }, style: NODE_STYLE },
  { id: 'q3b', position: { x: 500, y: 260 }, data: { label: 'q3b str end "' }, style: NODE_STYLE },
  { id: 'q4a', position: { x: 600, y: 260 }, data: { label: "q4a str chars" }, style: NODE_STYLE },
  { id: 'q4b', position: { x: 700, y: 260 }, data: { label: "q4b str end '" }, style: NODE_STYLE },
  { id: 'q5a', position: { x: 780, y: 260 }, data: { label: 'q5a // cmt'   }, style: NODE_STYLE },
  { id: 'q5b', position: { x: 880, y: 260 }, data: { label: 'q5b /* cmt'   }, style: NODE_STYLE },

  { id: 'acc', position: { x: 320, y: 380 }, data: { label: '✓ ACCEPT'       }, style: ACCEPT_STYLE },
]

const INITIAL_EDGES = [
  { id: 'e01',  source: 'q0',  target: 'q1',  label: 'a-z,A-Z,_',  animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e02',  source: 'q0',  target: 'q2',  label: '0-9',         animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e03',  source: 'q0',  target: 'q3',  label: '"',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e04',  source: 'q0',  target: 'q4',  label: "'",           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e05',  source: 'q0',  target: 'q5',  label: '/',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e06',  source: 'q0',  target: 'q6',  label: 'op/delim',   animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e07',  source: 'q0',  target: 'q7',  label: '#',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },

  { id: 'e1a',  source: 'q1',  target: 'q1a', label: 'a-z,0-9,_',  animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e2a',  source: 'q2',  target: 'q2a', label: '0-9',         animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e2b',  source: 'q2',  target: 'q2b', label: '.',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e2c',  source: 'q2b', target: 'q2c', label: '0-9',         animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e3a',  source: 'q3',  target: 'q3a', label: 'any',         animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e3b',  source: 'q3a', target: 'q3b', label: '"',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e4a',  source: 'q4',  target: 'q4a', label: 'any',         animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e4b',  source: 'q4a', target: 'q4b', label: "'",           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e5a',  source: 'q5',  target: 'q5a', label: '/',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },
  { id: 'e5b',  source: 'q5',  target: 'q5b', label: '*',           animated: false, style: { stroke: '#4b5563' }, labelStyle: { fill: '#9ca3af', fontSize: 10 }, labelBgStyle: { fill: '#111827' } },

  { id: 'ea1',  source: 'q1a', target: 'acc', label: 'non-ident',   animated: true,  style: { stroke: '#4ade80' }, labelStyle: { fill: '#86efac', fontSize: 10 }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea2a', source: 'q2a', target: 'acc', label: 'non-digit',   animated: true,  style: { stroke: '#4ade80' }, labelStyle: { fill: '#86efac', fontSize: 10 }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea2c', source: 'q2c', target: 'acc', label: 'non-digit',   animated: true,  style: { stroke: '#4ade80' }, labelStyle: { fill: '#86efac', fontSize: 10 }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea3b', source: 'q3b', target: 'acc', label: '',             animated: true,  style: { stroke: '#4ade80' }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea4b', source: 'q4b', target: 'acc', label: '',             animated: true,  style: { stroke: '#4ade80' }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea5a', source: 'q5a', target: 'acc', label: 'EOL',         animated: true,  style: { stroke: '#4ade80' }, labelStyle: { fill: '#86efac', fontSize: 10 }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea5b', source: 'q5b', target: 'acc', label: '*/end',       animated: true,  style: { stroke: '#4ade80' }, labelStyle: { fill: '#86efac', fontSize: 10 }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea6',  source: 'q6',  target: 'acc', label: '',             animated: true,  style: { stroke: '#4ade80' }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea7',  source: 'q7',  target: 'acc', label: 'EOL',         animated: true,  style: { stroke: '#4ade80' }, labelStyle: { fill: '#86efac', fontSize: 10 }, labelBgStyle: { fill: '#052e16' } },
  { id: 'ea1k', source: 'q1a', target: 'acc', label: '',             animated: true,  style: { stroke: '#a78bfa' }, labelBgStyle: { fill: '#052e16' } },
]

export default function AutomataView() {
  const [nodes, , onNodesChange] = useNodesState(INITIAL_NODES)
  const [edges, , onEdgesChange] = useEdgesState(INITIAL_EDGES)

  return (
    <div className="rounded-xl border border-gray-700 overflow-hidden" style={{ height: 480 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        attributionPosition="bottom-right"
      >
        <Background color="#2a2f45" gap={20} />
        <Controls />
        <MiniMap nodeStrokeColor="#3a3f5c" nodeColor="#1e2130" maskColor="rgba(0,0,0,0.5)" />
      </ReactFlow>
    </div>
  )
}
