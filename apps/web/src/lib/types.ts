export type Season = {
  id: string;
  code: string;
  name: string;
  year: number;
  half: number;
  isCurrent: boolean;
};

export type ProfessorRoster = {
  order: { id: string; name: string; positions: string[]; injured?: boolean }[];
  absences: { playedOn: string; playerId: string }[];
  plans?: { playedOn: string; playerId: string; cancelled?: boolean }[];
};

export type PlayerRef = {
  id: string;
  name: string;
  nickname?: string | null;
  birthDate?: string | null;
  photo?: string | null;
  guest: boolean;
  active?: boolean;
  squad?: "mensalista" | "suplente";
  injured?: boolean;
  positions?: string[];
  shirtNumber?: string | null;
};

export type FeeMonth = {
  id: string;
  year: number;
  month: number;
  carried: number;
  paid: number;
  goalkeeper: number;
  missing: number;
  gear: number;
  extra: number;
  fee: number;
  barbecue: number;
  balance: number;
};

export type ClubRecord = {
  id: string;
  title: string;
  value: string;
  holders: { name: string; note: string }[];
};

export type Session =
  | { role: "admin"; id: string; name: string; email: string }
  | { role: "player"; id: string; name: string };

export type StandingRow = {
  position: number;
  player: { id: string; name: string; guest: boolean };
  points: number;
  games: number;
  wins: number;
  draws: number;
  losses: number;
  goalDiff: number;
  goals: number;
  assists: number;
  utilization: number;
  lastWin: string | null;
  lastMatch: string | null;
};

export type Standings = { season: Season; rows: StandingRow[] };

export type LinePlayer = {
  id: string;
  name: string;
  guest: boolean;
  result: "win" | "loss" | "draw";
  points: number;
  goalDiff: number;
  goals: number;
  assists: number;
};

export type MatchDetail = {
  id: string;
  playedOn: string;
  season: { id: string; code: string; name: string };
  scoreA: number | null;
  scoreB: number | null;
  goalDiffA: number;
  scoreLabel: string;
  origin: string;
  scheduled: boolean;
  colorA: "verde" | "roxo";
  professor: { id: string; name: string } | null;
  ownGoals: number;
  teamA: LinePlayer[];
  teamB: LinePlayer[];
};

export type RoundPoint = {
  number: number;
  playedOn: string;
};

export type RoundPlayer = {
  id: string;
  name: string;
  positions: (number | null)[];
};

export type RoundChart = {
  season: Season;
  rounds: RoundPoint[];
  players: RoundPlayer[];
};

export type ScorerRow = {
  position: number;
  player: { id: string; name: string; guest: boolean };
  goals: number;
  assists: number;
  participations: number;
};

export type FutStatsCatalog = {
  embed: string;
  matches: { date: string; label: string; embed: string }[];
};

export type Attendance = {
  scope: string;
  label: string;
  matchCount: number;
  from: string | null;
  to: string | null;
  rows: { player: { id: string; name: string; guest: boolean }; games: number; lastMatch: string }[];
};
