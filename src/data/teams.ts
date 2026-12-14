export type KitPattern = 'stripes' | 'hoops' | 'sash' | 'halves' | 'solid';
export type FormResult = 'W' | 'D' | 'L';
export type CrestShape = 'shield' | 'roundel' | 'diamond' | 'pennant';
export type CrestMotif =
  | 'star'
  | 'chevron'
  | 'stripes'
  | 'cross'
  | 'ball'
  | 'crown'
  | 'wings'
  | 'anchor';

export interface Team {
  id: string;
  name: string;
  nickname: string;
  code: string;
  primary: string;
  secondary: string;
  accent: string;
  kit: KitPattern;
  ground: string;
  founded: number;
  crest: { shape: CrestShape; motif: CrestMotif };
  p: number;
  w: number;
  d: number;
  l: number;
  gf: number;
  ga: number;
  form: FormResult[];
  topScorer: { name: string; goals: number };
}

export const TEAMS: Team[] = [
  {
    id: 'northfield',
    name: 'Northfield United',
    nickname: 'The Hammers',
    code: 'NFU',
    primary: '#D9381E',
    secondary: '#F4F1DE',
    accent: '#F2C14E',
    kit: 'stripes',
    ground: 'The Iron Yard',
    founded: 1889,
    crest: { shape: 'shield', motif: 'chevron' },
    p: 24, w: 17, d: 4, l: 3, gf: 52, ga: 21,
    form: ['W', 'W', 'D', 'W', 'W'],
    topScorer: { name: 'Dixon Kane', goals: 19 },
  },
  {
    id: 'riverport',
    name: 'Riverport Athletic',
    nickname: 'The Ferrymen',
    code: 'RPA',
    primary: '#1B4D3E',
    secondary: '#F2C14E',
    accent: '#F4F1DE',
    kit: 'halves',
    ground: 'Dockside Park',
    founded: 1902,
    crest: { shape: 'roundel', motif: 'anchor' },
    p: 24, w: 15, d: 5, l: 4, gf: 47, ga: 26,
    form: ['W', 'D', 'W', 'W', 'L'],
    topScorer: { name: 'Marcelo Vega', goals: 14 },
  },
  {
    id: 'castleford',
    name: 'Castleford Rovers',
    nickname: 'The Knights',
    code: 'CFR',
    primary: '#0D1B2A',
    secondary: '#F4F1DE',
    accent: '#F2C14E',
    kit: 'sash',
    ground: 'Keep Gate',
    founded: 1878,
    crest: { shape: 'diamond', motif: 'star' },
    p: 24, w: 14, d: 6, l: 4, gf: 44, ga: 28,
    form: ['D', 'W', 'W', 'D', 'W'],
    topScorer: { name: 'Ruben dos Santos', goals: 12 },
  },
  {
    id: 'ironworks',
    name: 'Ironworks City',
    nickname: 'The Foundry',
    code: 'IWC',
    primary: '#F2C14E',
    secondary: '#0D1B2A',
    accent: '#D9381E',
    kit: 'hoops',
    ground: 'Blast Furnace Lane',
    founded: 1895,
    crest: { shape: 'shield', motif: 'cross' },
    p: 24, w: 12, d: 7, l: 5, gf: 39, ga: 30,
    form: ['L', 'W', 'D', 'W', 'D'],
    topScorer: { name: 'Gunnar Holt', goals: 11 },
  },
  {
    id: 'southbank',
    name: 'Southbank Wanderers',
    nickname: 'The Gulls',
    code: 'SBW',
    primary: '#F4F1DE',
    secondary: '#1B4D3E',
    accent: '#D9381E',
    kit: 'stripes',
    ground: 'Salt Marsh',
    founded: 1911,
    crest: { shape: 'pennant', motif: 'wings' },
    p: 24, w: 11, d: 6, l: 7, gf: 38, ga: 33,
    form: ['W', 'L', 'L', 'W', 'D'],
    topScorer: { name: 'Jimmy Hodges', goals: 13 },
  },
  {
    id: 'kingsbridge',
    name: 'Kingsbridge Town',
    nickname: 'The Regals',
    code: 'KBT',
    primary: '#5B3A8C',
    secondary: '#F2C14E',
    accent: '#F4F1DE',
    kit: 'solid',
    ground: 'Crown Meadow',
    founded: 1907,
    crest: { shape: 'roundel', motif: 'crown' },
    p: 24, w: 10, d: 7, l: 7, gf: 35, ga: 32,
    form: ['D', 'D', 'W', 'L', 'W'],
    topScorer: { name: 'Akira Morita', goals: 10 },
  },
  {
    id: 'millfield',
    name: 'Millfield Albion',
    nickname: 'The Millers',
    code: 'MFA',
    primary: '#246A55',
    secondary: '#F4F1DE',
    accent: '#F2C14E',
    kit: 'halves',
    ground: 'The Waterwheel',
    founded: 1920,
    crest: { shape: 'shield', motif: 'ball' },
    p: 24, w: 9, d: 7, l: 8, gf: 31, ga: 33,
    form: ['L', 'W', 'D', 'D', 'L'],
    topScorer: { name: 'Des Walker', goals: 6 },
  },
  {
    id: 'harbourside',
    name: 'Harbourside FC',
    nickname: 'The Trawlers',
    code: 'HBS',
    primary: '#1B6CA8',
    secondary: '#F4F1DE',
    accent: '#F2C14E',
    kit: 'hoops',
    ground: 'Pier 7',
    founded: 1933,
    crest: { shape: 'pennant', motif: 'stripes' },
    p: 24, w: 8, d: 6, l: 10, gf: 29, ga: 38,
    form: ['W', 'L', 'L', 'D', 'L'],
    topScorer: { name: 'Luca Ferraro', goals: 9 },
  },
  {
    id: 'oaklane',
    name: 'Oaklane County',
    nickname: 'The Oaks',
    code: 'OKC',
    primary: '#7A4B1E',
    secondary: '#F2C14E',
    accent: '#F4F1DE',
    kit: 'sash',
    ground: 'Acorn Hill',
    founded: 1946,
    crest: { shape: 'diamond', motif: 'wings' },
    p: 24, w: 6, d: 5, l: 13, gf: 24, ga: 45,
    form: ['L', 'L', 'D', 'L', 'L'],
    topScorer: { name: 'Terry Vaughn', goals: 7 },
  },
  {
    id: 'westgate',
    name: 'Westgate City',
    nickname: 'The Constables',
    code: 'WGC',
    primary: '#C2410C',
    secondary: '#0D1B2A',
    accent: '#F4F1DE',
    kit: 'stripes',
    ground: 'Gatehouse Road',
    founded: 1962,
    crest: { shape: 'roundel', motif: 'cross' },
    p: 24, w: 4, d: 5, l: 15, gf: 20, ga: 51,
    form: ['L', 'L', 'W', 'L', 'L'],
    topScorer: { name: 'Barry Quinn', goals: 8 },
  },
];

export const teamById = (id: string): Team =>
  TEAMS.find((t) => t.id === id) ?? TEAMS[0];

export const points = (t: Team) => t.w * 3 + t.d;
export const goalDiff = (t: Team) => t.gf - t.ga;

export const sortedTable = (): Team[] =>
  [...TEAMS].sort(
    (a, b) => points(b) - points(a) || goalDiff(b) - goalDiff(a) || b.gf - a.gf
  );

export const TEAM_COLORS: Record<string, { primary: string; secondary: string }> =
  Object.fromEntries(
    TEAMS.map((t) => [t.code, { primary: t.primary, secondary: t.secondary }])
  );

export interface Fixture {
  home: string;
  away: string;
  score: string;
  minute: string;
  live?: boolean;
}

export const FIXTURES: Fixture[] = [
  { home: 'NFU', away: 'RPA', score: '2-1', minute: "62'", live: true },
  { home: 'CFR', away: 'IWC', score: '0-0', minute: "58'", live: true },
  { home: 'SBW', away: 'KBT', score: '3-2', minute: 'FT' },
  { home: 'MFA', away: 'HBS', score: '1-1', minute: 'FT' },
  { home: 'OKC', away: 'WGC', score: '0-3', minute: 'FT' },
  { home: 'RPA', away: 'CFR', score: '2-2', minute: 'FT' },
  { home: 'IWC', away: 'NFU', score: '1-4', minute: 'FT' },
  { home: 'KBT', away: 'MFA', score: '2-0', minute: 'FT' },
  { home: 'HBS', away: 'SBW', score: '1-2', minute: 'FT' },
  { home: 'WGC', away: 'OKC', score: '2-2', minute: 'FT' },
];
