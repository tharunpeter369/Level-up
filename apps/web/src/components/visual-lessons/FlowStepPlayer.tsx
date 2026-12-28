"use client";

import type { FlowVisualLesson } from "@skillforge/shared";
import { useId } from "react";
import { computeFlowLayout } from "./player-state.ts";
import { PlayerShell } from "./PlayerShell.tsx";
import styles from "./visual-lessons.module.css";

const COL_PITCH = 148;
const ROW_PITCH = 104;
const PAD_X = 24;
const PAD_Y = 30;
const NODE_W = 112;
const NODE_H = 56;

function nodePos(col: number, row: number): { x: number; y: number; cx: number; cy: number } {
  const x = PAD_X + col * COL_PITCH;
  const y = PAD_Y + row * ROW_PITCH;
  return { x, y, cx: x + NODE_W / 2, cy: y + NODE_H / 2 };
}

export function FlowStepPlayer({ lesson }: { lesson: FlowVisualLesson }) {
  const markerId = useId().replace(/:/g, "");
  const activeMarkerId = `${markerId}-active`;
  const layout = computeFlowLayout(lesson.nodes);
  const nodeMap = new Map(lesson.nodes.map((node) => [node.id, node]));

  return (
    <PlayerShell title={lesson.title} goal={lesson.goal} steps={lesson.steps}>
      {(stepIndex) => {
        const step = lesson.steps[stepIndex];
        if (!step) return null;
        const activeNodes = new Set(step.activeNodeIds);
        const activeEdges = new Set(step.activeEdgeIds);
        const nodeStates = new Map(step.nodeStates.map((state) => [state.id, state]));

        const packetEdge = step.packet
          ? lesson.edges.find((edge) => edge.id === step.packet?.edgeId)
          : undefined;
        const packetFrom = packetEdge ? nodeMap.get(packetEdge.from) : undefined;
        const packetTo = packetEdge ? nodeMap.get(packetEdge.to) : undefined;

        return (
          <svg
            className={styles.svgFlow}
            viewBox={`0 0 ${String(layout.width)} ${String(layout.height)}`}
            role="img"
            aria-label={`${lesson.title} — step ${String(stepIndex + 1)}: ${step.caption}`}
          >
            <defs>
              <marker
                id={markerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--control-line)" />
              </marker>
              <marker
                id={activeMarkerId}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--primary)" />
              </marker>
            </defs>

            {lesson.edges.map((edge) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;
              const start = nodePos(fromNode.col, fromNode.row);
              const end = nodePos(toNode.col, toNode.row);

              const dx = end.cx - start.cx;
              const dy = end.cy - start.cy;
              const x1 =
                Math.abs(dx) >= Math.abs(dy) ? start.cx + Math.sign(dx) * (NODE_W / 2) : start.cx;
              const y1 =
                Math.abs(dx) >= Math.abs(dy) ? start.cy : start.cy + Math.sign(dy) * (NODE_H / 2);
              const x2 =
                Math.abs(dx) >= Math.abs(dy) ? end.cx - Math.sign(dx) * (NODE_W / 2 + 4) : end.cx;
              const y2 =
                Math.abs(dx) >= Math.abs(dy) ? end.cy : end.cy - Math.sign(dy) * (NODE_H / 2 + 4);
              const isActive = activeEdges.has(edge.id) || step.packet?.edgeId === edge.id;
              const midX = (x1 + x2) / 2;
              const midY = (y1 + y2) / 2 - 8;

              return (
                <g key={edge.id}>
                  <line
                    className={`${styles.edgeLine ?? ""} ${styles.animated ?? ""}`}
                    data-active={isActive ? "true" : "false"}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    markerEnd={`url(#${isActive ? activeMarkerId : markerId})`}
                  />
                  {edge.label && step.packet?.edgeId !== edge.id ? (
                    <text className={styles.edgeLabel} x={midX} y={midY} textAnchor="middle">
                      {edge.label}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {lesson.nodes.map((node) => {
              const pos = nodePos(node.col, node.row);
              const state = nodeStates.get(node.id);
              const tone = state?.tone ?? (activeNodes.has(node.id) ? "primary" : "neutral");
              return (
                <g key={node.id}>
                  <rect
                    className={`${styles.cellRect ?? ""} ${styles.animated ?? ""}`}
                    data-tone={tone}
                    x={pos.x}
                    y={pos.y}
                    width={NODE_W}
                    height={NODE_H}
                    rx={8}
                  />
                  <text
                    className={styles.nodeLabel}
                    x={pos.cx}
                    y={pos.y + (node.sublabel || state?.tag ? 23 : 33)}
                    textAnchor="middle"
                  >
                    {node.label}
                  </text>
                  {state?.tag ? (
                    <text className={styles.cellTag} x={pos.cx} y={pos.y + 41} textAnchor="middle">
                      {state.tag}
                    </text>
                  ) : node.sublabel ? (
                    <text
                      className={styles.nodeSublabel}
                      x={pos.cx}
                      y={pos.y + 41}
                      textAnchor="middle"
                    >
                      {node.sublabel}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {step.packet && packetFrom && packetTo ? (
              <g>
                {(() => {
                  const start = nodePos(packetFrom.col, packetFrom.row);
                  const end = nodePos(packetTo.col, packetTo.row);
                  const mx = (start.cx + end.cx) / 2;
                  const my = (start.cy + end.cy) / 2;
                  const pillW = Math.max(46, step.packet.label.length * 7 + 16);
                  return (
                    <>
                      <rect
                        className={`${styles.pointerPill ?? ""} ${styles.animated ?? ""}`}
                        data-tone={step.packet.tone}
                        x={mx - pillW / 2}
                        y={my - 11}
                        width={pillW}
                        height={22}
                        rx={11}
                      />
                      <text className={styles.pointerText} x={mx} y={my + 4} textAnchor="middle">
                        {step.packet.label}
                      </text>
                    </>
                  );
                })()}
              </g>
            ) : null}
          </svg>
        );
      }}
    </PlayerShell>
  );
}
