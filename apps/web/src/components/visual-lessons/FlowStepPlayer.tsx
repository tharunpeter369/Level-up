"use client";

import type { FlowVisualLesson } from "@skillforge/shared";
import { useId } from "react";
import { computeEdgeLanes, computeFlowLayout, type FlowLayoutConfig } from "./player-state.ts";
import { PlayerShell } from "./PlayerShell.tsx";
import styles from "./visual-lessons.module.css";

const LANE_SPACING = 36;

function nodePos(
  col: number,
  row: number,
  layout: FlowLayoutConfig,
): { x: number; y: number; cx: number; cy: number } {
  const x = layout.padX + col * layout.colPitch;
  const y = layout.padY + row * layout.rowPitch;
  return { x, y, cx: x + layout.nodeWidth / 2, cy: y + layout.nodeHeight / 2 };
}

function edgeEndpoints(
  start: { cx: number; cy: number },
  end: { cx: number; cy: number },
  lane: number,
  layout: FlowLayoutConfig,
): { x1: number; y1: number; x2: number; y2: number; mx: number; my: number; horizontal: boolean } {
  const dx = end.cx - start.cx;
  const dy = end.cy - start.cy;
  const horizontal = Math.abs(dx) >= Math.abs(dy);
  const offset = lane * LANE_SPACING;

  const x1 = horizontal ? start.cx + Math.sign(dx) * (layout.nodeWidth / 2) : start.cx + offset;
  const y1 = horizontal ? start.cy + offset : start.cy + Math.sign(dy) * (layout.nodeHeight / 2);
  const x2 = horizontal ? end.cx - Math.sign(dx) * (layout.nodeWidth / 2 + 4) : end.cx + offset;
  const y2 = horizontal ? end.cy + offset : end.cy - Math.sign(dy) * (layout.nodeHeight / 2 + 4);

  return { x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2, horizontal };
}

export function FlowStepPlayer({
  lesson,
  lang = "en",
}: {
  lesson: FlowVisualLesson;
  lang?: "en" | "ml";
}) {
  const markerId = useId().replace(/:/g, "");
  const activeMarkerId = `${markerId}-active`;
  const { lanes, maxGroupSize } = computeEdgeLanes(lesson.edges);
  const layout = computeFlowLayout(lesson.nodes, maxGroupSize);
  const nodeMap = new Map(lesson.nodes.map((node) => [node.id, node]));

  return (
    <PlayerShell title={lesson.title} goal={lesson.goal} steps={lesson.steps} lang={lang}>
      {(stepIndex) => {
        const step = lesson.steps[stepIndex];
        if (!step) return null;
        const caption = lang === "ml" && step.mlCaption ? step.mlCaption : step.caption;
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
            aria-label={`${lesson.title} — step ${String(stepIndex + 1)}: ${caption}`}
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
              const start = nodePos(fromNode.col, fromNode.row, layout);
              const end = nodePos(toNode.col, toNode.row, layout);
              const lane = lanes.get(edge.id) ?? 0;
              const pts = edgeEndpoints(start, end, lane, layout);
              const isActive = activeEdges.has(edge.id) || step.packet?.edgeId === edge.id;
              const labelW = edge.label ? Math.max(28, edge.label.length * 6.5 + 10) : 0;

              return (
                <g key={edge.id}>
                  <line
                    className={`${styles.edgeLine ?? ""} ${styles.animated ?? ""}`}
                    data-active={isActive ? "true" : "false"}
                    x1={pts.x1}
                    y1={pts.y1}
                    x2={pts.x2}
                    y2={pts.y2}
                    markerEnd={`url(#${isActive ? activeMarkerId : markerId})`}
                  />
                  {edge.label && step.packet?.edgeId !== edge.id ? (
                    <g>
                      <rect
                        className={styles.edgeLabelBg}
                        x={pts.mx - labelW / 2}
                        y={pts.my - (pts.horizontal ? 18 : 8)}
                        width={labelW}
                        height={14}
                        rx={4}
                      />
                      <text
                        className={styles.edgeLabel}
                        x={pts.mx}
                        y={pts.my - (pts.horizontal ? 7 : -3)}
                        textAnchor="middle"
                      >
                        {edge.label}
                      </text>
                    </g>
                  ) : null}
                </g>
              );
            })}

            {lesson.nodes.map((node) => {
              const pos = nodePos(node.col, node.row, layout);
              const state = nodeStates.get(node.id);
              const tone = state?.tone ?? (activeNodes.has(node.id) ? "primary" : "neutral");
              return (
                <g key={node.id}>
                  <rect
                    className={`${styles.cellRect ?? ""} ${styles.animated ?? ""}`}
                    data-tone={tone}
                    x={pos.x}
                    y={pos.y}
                    width={layout.nodeWidth}
                    height={layout.nodeHeight}
                    rx={8}
                  />
                  <text
                    className={styles.nodeLabel}
                    x={pos.cx}
                    y={pos.cy + (node.sublabel || state?.tag ? -5 : 4)}
                    textAnchor="middle"
                  >
                    {node.label}
                  </text>
                  {state?.tag ? (
                    <text className={styles.cellTag} x={pos.cx} y={pos.cy + 13} textAnchor="middle">
                      {state.tag}
                    </text>
                  ) : node.sublabel ? (
                    <text
                      className={styles.nodeSublabel}
                      x={pos.cx}
                      y={pos.cy + 13}
                      textAnchor="middle"
                    >
                      {node.sublabel}
                    </text>
                  ) : null}
                </g>
              );
            })}

            {step.packet && packetEdge && packetFrom && packetTo ? (
              <g>
                {(() => {
                  const start = nodePos(packetFrom.col, packetFrom.row, layout);
                  const end = nodePos(packetTo.col, packetTo.row, layout);
                  const lane = lanes.get(packetEdge.id) ?? 0;
                  const pts = edgeEndpoints(start, end, lane, layout);
                  const pillW = Math.max(46, step.packet.label.length * 7 + 16);
                  return (
                    <>
                      <rect
                        className={`${styles.pointerPill ?? ""} ${styles.animated ?? ""}`}
                        data-tone={step.packet.tone}
                        x={pts.mx - pillW / 2}
                        y={pts.my - 11}
                        width={pillW}
                        height={22}
                        rx={11}
                      />
                      <text
                        className={styles.pointerText}
                        x={pts.mx}
                        y={pts.my + 4}
                        textAnchor="middle"
                      >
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
