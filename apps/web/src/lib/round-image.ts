import { formatTinyDate } from "./format";
import { drawBanner, fitText, loadLogo, paintSheet } from "./share-image";
import type { RoundPlayer, RoundPoint } from "./types";

const PALETTE = [
  "#3DDC6A",
  "#F5C400",
  "#C084FC",
  "#4EA1FF",
  "#FF5A6A",
  "#FF8A3D",
  "#2EE6D6",
  "#F472B6",
  "#A3E635",
  "#60A5FA",
  "#FB7185",
  "#34D399",
  "#818CF8",
  "#FB923C",
  "#22D3EE",
  "#E879F9",
  "#FBBF24",
  "#4ADE80",
  "#38BDF8",
  "#F87171",
];

export function roundColor(position: number) {
  return PALETTE[(Math.max(position, 1) - 1) % PALETTE.length];
}

export function roundInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function roundSpots(player: RoundPlayer) {
  return player.positions.flatMap((position, index) => (position == null ? [] : [{ index, position }]));
}

export async function roundChartImage(seasonName: string, rounds: RoundPoint[], players: RoundPlayer[]) {
  const logo = await loadLogo();
  const count = players.reduce((max, player) => Math.max(max, player.positions.at(-1) ?? 0), 0);
  const row = count > 32 ? 24 : 30;
  const col = 64;
  const left = 72;
  const nameLane = 220;
  const head = 156;
  const top = head + 48;
  const bottom = 28;
  const width = Math.max(1080, left + Math.max(rounds.length, 1) * col + nameLane);
  const height = top + Math.max(count, 1) * row + bottom;
  return paintSheet(width, height, (ctx) => {
    ctx.fillStyle = "#12161e";
    ctx.fillRect(0, head, width, height - head);
    drawBanner(ctx, width, "Rodada a rodada", seasonName, logo);
    if (!rounds.length || !count) return;

    const yOf = (position: number) => top + (position - 0.5) * row;
    const xOf = (index: number) => left + index * col + col / 2;

    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.font = "700 16px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("Rodada", left, head + 28);
    ctx.textAlign = "right";
    for (let position = 1; position <= count; position += 1) {
      ctx.fillText(String(position), left - 16, yOf(position) + 5);
    }
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 18px Segoe UI, sans-serif";
    rounds.forEach((round, index) => {
      ctx.fillText(String(round.number), xOf(index), head + 28);
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(xOf(index), top - 8);
      ctx.lineTo(xOf(index), height - bottom);
      ctx.stroke();
    });

    const ordered = [...players].sort((a, b) => (b.positions.at(-1) ?? 0) - (a.positions.at(-1) ?? 0));
    ordered.forEach((player) => {
      const spots = roundSpots(player);
      if (!spots.length) return;
      const last = spots[spots.length - 1];
      const color = roundColor(player.positions.at(-1) ?? last.position);
      ctx.strokeStyle = color;
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.beginPath();
      spots.forEach((spot, index) => {
        const x = xOf(spot.index);
        const y = yOf(spot.position);
        if (index === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(xOf(last.index), yOf(last.position), 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#12161e";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(roundInitials(player.name), xOf(last.index), yOf(last.position) + 4);
      ctx.fillStyle = color;
      ctx.font = "700 16px Segoe UI, sans-serif";
      ctx.textAlign = "left";
      ctx.fillText(fitText(ctx, player.name, nameLane - 36), xOf(last.index) + 22, yOf(last.position) + 5);
    });
    ctx.textAlign = "left";
  });
}
