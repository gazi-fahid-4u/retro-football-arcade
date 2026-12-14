export type Tone = 'goal' | 'chance' | 'foul' | 'info';

export interface CommentLine {
  id: number;
  minute: number;
  text: string;
  tone: Tone;
}

export const OPENING_COMMENTARY: CommentLine[] = [
  { id: 1, minute: 38, text: 'Kane drags a low drive across the six-yard box. Nobody gambled.', tone: 'chance' },
  { id: 2, minute: 41, text: 'Vega wins a free kick on the edge of the D. The wall is nervous.', tone: 'foul' },
  { id: 3, minute: 42, text: 'INCREDIBLE VOLLEY FROM OUTSIDE THE BOX! Just over the bar!', tone: 'chance' },
  { id: 4, minute: 45, text: 'Half time at the Iron Yard. NORTHFIELD 1-1 RIVERPORT.', tone: 'info' },
  { id: 5, minute: 49, text: 'Hodges goes down in the area. The referee waves play on!', tone: 'foul' },
  { id: 6, minute: 54, text: 'Asante clears off the line! Absolute heroics from the full back.', tone: 'chance' },
];

export const LIVE_COMMENTARY: Array<{ text: string; tone: Tone }> = [
  { text: 'Kane turns his marker and fires just wide of the far post.', tone: 'chance' },
  { text: 'Vega threads a 40-yard pass. The crowd stands up!', tone: 'chance' },
  { text: 'Referee books Ogun for a late challenge. Yellow card.', tone: 'foul' },
  { text: 'Corner swung in... cleared at the near post.', tone: 'info' },
  { text: 'GOAL! KANE SMASHES IT IN FROM SIX YARDS!', tone: 'goal' },
  { text: 'The keeper palms a stinger over the crossbar!', tone: 'chance' },
  { text: 'Vega strikes the post! The woodwork saves Riverport.', tone: 'chance' },
  { text: 'Substitution: Hodges on for Quinn. Fresh legs up top.', tone: 'info' },
  { text: 'Free kick 25 yards out. The wall is set. Over the wall... over the bar.', tone: 'chance' },
  { text: 'GOAL! DOS SANTOS WITH A FIRST-TIME HALF-VOLLEY!', tone: 'goal' },
  { text: 'A crunching tackle in midfield. Both benches are up.', tone: 'foul' },
  { text: 'Asante sprints 60 yards and wins a throw-in. Pure engine.', tone: 'info' },
  { text: 'Save! Van der Kroon tips it round the post with one hand.', tone: 'chance' },
  { text: 'The linesman flags. Offside by the width of a boot strap.', tone: 'foul' },
  { text: 'Kane rounds the keeper... and the flag is up! Heartbreak.', tone: 'chance' },
  { text: 'Five minutes of added time. The away end is whistling.', tone: 'info' },
];
