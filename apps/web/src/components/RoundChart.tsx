"use client";

import { useEffect, useRef, useState } from "react";
import styled, { useTheme } from "styled-components";
import { ShareImageButton } from "@/components/ShareImageButton";
import { formatTinyDate } from "@/lib/format";
import { roundChartImage, roundColor, roundInitials, roundSpots } from "@/lib/round-image";
import type { RoundPlayer, RoundPoint } from "@/lib/types";

function shortName(name: string) {
  if (name.length <= 18) return name;
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return `${name.slice(0, 16)}…`;
  return `${parts[0]} ${parts[parts.length - 1][0]}.`;
}

export function RoundShare({
  seasonName,
  rounds,
  players,
}: {
  seasonName: string;
  rounds: RoundPoint[];
  players: RoundPlayer[];
}) {
  return (
    <ShareImageButton
      disabled={!rounds.length || !players.length}
      filename="grafico-rodada-real-select.png"
      onImage={() => roundChartImage(seasonName, rounds, players)}
    />
  );
}

export function RoundChart({
  seasonName,
  rounds,
  players,
}: {
  seasonName: string;
  rounds: RoundPoint[];
  players: RoundPlayer[];
}) {
  const theme = useTheme();
  const [active, setActive] = useState<string | null>(null);
  const [frameWidth, setFrameWidth] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const count = players.reduce((max, player) => {
    const last = player.positions.at(-1);
    return last && last > max ? last : max;
  }, 0);

  useEffect(() => {
    const node = scrollRef.current;
    if (!node) return;
    const measure = () => setFrameWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [rounds.length, count]);

  if (!rounds.length || !count) {
    return <EmptyNote>Ainda não há jogos neste semestre.</EmptyNote>;
  }

  const row = count > 32 ? 26 : 32;
  const left = 28;
  const top = 28;
  const nameLane = 156;
  const bottom = 8;
  const host = frameWidth || 1000;
  const col = rounds.length ? Math.max(14, (host - left - nameLane) / rounds.length) : 28;
  const width = left + rounds.length * col + nameLane;
  const height = top + count * row + bottom;
  const yOf = (position: number) => top + (position - 0.5) * row;
  const xOf = (index: number) => left + index * col + col / 2;

  const drawn = [...players].sort((a, b) => (b.positions.at(-1) ?? 0) - (a.positions.at(-1) ?? 0));
  if (active) {
    const chosen = drawn.findIndex((player) => player.id === active);
    if (chosen > -1) drawn.push(drawn.splice(chosen, 1)[0]);
  }

  const mark = Math.min(8, Math.max(5, col / 3));

  return (
    <Chart>
      <Note>{seasonName}. A posição depois de cada terça, com o mesmo desempate da classificação.</Note>
      <Frame ref={scrollRef}>
        <svg
          width="100%"
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Posição dos jogadores nas ${rounds.length} rodadas de ${seasonName}`}
          onClick={() => setActive(null)}
        >
          {Array.from({ length: count }, (_, index) => {
            const position = index + 1;
            return (
              <text key={position} x={left - 8} y={yOf(position) + 4} fill={theme.muted} fontSize={12} fontWeight={700} textAnchor="end">
                {position}
              </text>
            );
          })}
          {rounds.map((round, index) => (
            <g key={round.playedOn}>
              <line x1={xOf(index)} x2={xOf(index)} y1={top - 6} y2={height - bottom} stroke={theme.line} />
              <text x={xOf(index)} y={16} fill={theme.ink} fontSize={12} fontWeight={700} textAnchor="middle">
                {round.number}
              </text>
              <title>{`Rodada ${round.number}, ${formatTinyDate(round.playedOn)}`}</title>
            </g>
          ))}
          {drawn.map((player) => {
            const spots = roundSpots(player);
            if (!spots.length) return null;
            const last = spots[spots.length - 1];
            const rank = player.positions.at(-1) ?? last.position;
            const color = roundColor(rank);
            const on = active === player.id;
            const dim = Boolean(active) && !on;
            const path = spots.map((spot) => `${xOf(spot.index)},${yOf(spot.position)}`).join(" ");
            const label = `${player.name}. ${spots.map((spot) => `rodada ${rounds[spot.index].number}: ${spot.position}º`).join(", ")}`;
            return (
              <g
                key={player.id}
                opacity={dim ? 0.16 : 1}
                style={{ cursor: "pointer" }}
                onClick={(event) => event.stopPropagation()}
                onPointerEnter={(event) => {
                  if (event.pointerType === "mouse") setActive(player.id);
                }}
                onPointerLeave={(event) => {
                  if (event.pointerType === "mouse") setActive((current) => (current === player.id ? null : current));
                }}
                onPointerUp={(event) => {
                  if (event.pointerType === "mouse") return;
                  event.stopPropagation();
                  setActive((current) => (current === player.id ? null : player.id));
                }}
              >
                <polyline points={path} fill="none" stroke="transparent" strokeWidth={18} />
                <polyline
                  points={path}
                  fill="none"
                  stroke={color}
                  strokeWidth={on ? 4.5 : 3}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  tabIndex={0}
                  focusable="true"
                  aria-label={label}
                  onFocus={() => setActive(player.id)}
                >
                  <title>{label}</title>
                </polyline>
                <circle cx={xOf(last.index)} cy={yOf(last.position)} r={on ? mark + 2 : mark} fill={color} />
                {mark >= 7 ? (
                  <text x={xOf(last.index)} y={yOf(last.position) + 3} textAnchor="middle" fill={theme.ink} fontSize={8} fontWeight={700}>
                    {roundInitials(player.name)}
                  </text>
                ) : null}
                <a href={`/jogadores/${player.id}`} onClick={(event) => event.stopPropagation()}>
                  <text x={xOf(last.index) + mark + 6} y={yOf(last.position) + 4} fill={theme.ink} fontSize={13} fontWeight={700}>
                    {shortName(player.name)}
                  </text>
                </a>
              </g>
            );
          })}
        </svg>
      </Frame>
    </Chart>
  );
}

const Chart = styled.section`
  margin-top: 16px;
`;

const Note = styled.p`
  margin: 0 0 12px;
  max-width: 68ch;
  color: ${({ theme }) => theme.muted};
`;

const Frame = styled.div`
  overflow: hidden;
`;

const EmptyNote = styled.p`
  margin: 18px 0 0;
  color: ${({ theme }) => theme.muted};
`;
