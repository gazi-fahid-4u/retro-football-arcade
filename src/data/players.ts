export type Position = 'GK' | 'DEF' | 'MID' | 'FWD';

export interface Player {
  id: number;
  name: string;
  alias: string;
  position: Position;
  number: number;
  clubId: string;
  rating: number;
  pace: number;
  shot: number;
  pass: number;
  def: number;
  quote: string;
  rarity: 'HOLO' | 'GOLD' | 'SILVER';
  nation: string;
}

export const PLAYERS: Player[] = [
  { id: 1, name: 'Dixon Kane', alias: 'THE BULLET', position: 'FWD', number: 9, clubId: 'northfield', rating: 94, pace: 96, shot: 94, pass: 71, def: 24, quote: 'If I see the net, I hit the net.', rarity: 'HOLO', nation: 'ENG' },
  { id: 2, name: 'Marcelo Vega', alias: 'EL MAESTRO', position: 'MID', number: 10, clubId: 'riverport', rating: 92, pace: 78, shot: 84, pass: 97, def: 55, quote: 'The grass tells me where to pass.', rarity: 'HOLO', nation: 'ARG' },
  { id: 3, name: 'Trevor Ogun', alias: 'THE WALL', position: 'DEF', number: 5, clubId: 'castleford', rating: 90, pace: 69, shot: 42, pass: 66, def: 96, quote: 'Nobody passes this gate.', rarity: 'GOLD', nation: 'NGA' },
  { id: 4, name: 'Piet van der Kroon', alias: 'THE DUTCH DOOR', position: 'GK', number: 1, clubId: 'ironworks', rating: 91, pace: 62, shot: 20, pass: 58, def: 95, quote: 'I have six arms. Ask anyone.', rarity: 'GOLD', nation: 'NED' },
  { id: 5, name: 'Jimmy Hodges', alias: 'THE TANK', position: 'FWD', number: 9, clubId: 'southbank', rating: 88, pace: 74, shot: 91, pass: 63, def: 38, quote: 'The ball goes in. The keeper goes with it.', rarity: 'GOLD', nation: 'ENG' },
  { id: 6, name: 'Akira Morita', alias: 'SILENT STORM', position: 'MID', number: 8, clubId: 'kingsbridge', rating: 89, pace: 88, shot: 79, pass: 90, def: 60, quote: 'Run quiet. Strike loud.', rarity: 'GOLD', nation: 'JPN' },
  { id: 7, name: 'Des Walker', alias: 'THE MILLSTONE', position: 'DEF', number: 6, clubId: 'millfield', rating: 84, pace: 72, shot: 35, pass: 70, def: 89, quote: 'Tackle first. Ask later.', rarity: 'SILVER', nation: 'ENG' },
  { id: 8, name: 'Luca Ferraro', alias: 'THE TRICKSTER', position: 'MID', number: 7, clubId: 'harbourside', rating: 86, pace: 91, shot: 76, pass: 84, def: 41, quote: 'Watch my hips, not my boots.', rarity: 'SILVER', nation: 'ITA' },
  { id: 9, name: 'Sergio Blanco', alias: 'EL GATO', position: 'GK', number: 1, clubId: 'oaklane', rating: 85, pace: 77, shot: 18, pass: 62, def: 88, quote: 'Cats land on their feet. So do I.', rarity: 'GOLD', nation: 'ESP' },
  { id: 10, name: 'Barry Quinn', alias: 'MISTER 94', position: 'FWD', number: 11, clubId: 'westgate', rating: 83, pace: 86, shot: 85, pass: 58, def: 29, quote: 'Five yards out is my office.', rarity: 'SILVER', nation: 'IRL' },
  { id: 11, name: 'Kwame Asante', alias: 'THE ENGINE', position: 'DEF', number: 3, clubId: 'northfield', rating: 87, pace: 89, shot: 46, pass: 74, def: 90, quote: 'I run the whole touchline twice.', rarity: 'GOLD', nation: 'GHA' },
  { id: 12, name: 'Ruben dos Santos', alias: 'THE ARCHITECT', position: 'MID', number: 14, clubId: 'castleford', rating: 88, pace: 75, shot: 82, pass: 92, def: 57, quote: 'A pass is a promise. I keep mine.', rarity: 'HOLO', nation: 'POR' },
];

export const POSITIONS: Array<'ALL' | Position> = ['ALL', 'GK', 'DEF', 'MID', 'FWD'];
