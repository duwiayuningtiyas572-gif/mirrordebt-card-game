// The 12 Debt Lords of the campaign ladder. Each lord plays the same mirror
// rules you do, but with a readable temperament: how hard they swing
// (aggression), how often they pay to bind instead of eating the flip
// (prudence), how eagerly they bond and challenge, and the suits they favour.
// Their hand is face-up and their intent is announced, so every lord can be
// read and countered — that readability is the game.

export const DEBT_LORDS = [
  { name: 'Pell the Pawnbroker', title: 'Lord of Small Loans', color: '#53d769', aggression: 0.35, prudence: 0.85, bondLove: 0.4, challenge: 0.3, favoured: ['stone', 'tide'], quote: 'Small debts, paid on time. That is the whole secret.' },
  { name: 'Sister Emberline', title: 'Lord of the First Spark', color: '#ff5a3c', aggression: 0.8, prudence: 0.25, bondLove: 0.3, challenge: 0.55, favoured: ['ember', 'gale'], quote: 'Borrow bright. Burn brighter. Worry later.' },
  { name: 'Captain Undertow', title: 'Lord of the Returning Tide', color: '#2fb7ff', aggression: 0.5, prudence: 0.6, bondLove: 0.7, challenge: 0.4, favoured: ['tide', 'mirror'], quote: 'Everything I lend comes back. Everything.' },
  { name: 'Mother Thornveil', title: 'Lord of Snares', color: '#53d769', aggression: 0.45, prudence: 0.7, bondLove: 0.55, challenge: 0.65, favoured: ['thorn', 'void'], quote: 'Step where you like. The lane remembers.' },
  { name: 'Juno Galeforce', title: 'Lord of Borrowed Wind', color: '#ffd23c', aggression: 0.65, prudence: 0.35, bondLove: 0.8, challenge: 0.45, favoured: ['gale', 'bloom'], quote: 'A hand is just weather you have not spent yet.' },
  { name: 'Baroness Bulwark', title: 'Lord of Stone Ledgers', color: '#c9a86a', aggression: 0.4, prudence: 0.95, bondLove: 0.5, challenge: 0.35, favoured: ['stone', 'thorn'], quote: 'I bind every loan. I have never once been flipped.' },
  { name: 'Prince Bloomrot', title: 'Lord of Sweet Interest', color: '#ff6fb5', aggression: 0.6, prudence: 0.45, bondLove: 0.9, challenge: 0.5, favoured: ['bloom', 'ember'], quote: 'Every bond blooms. Some of them bloom on you.' },
  { name: 'The Hollow Auditor', title: 'Lord of Erased Names', color: '#a06bff', aggression: 0.55, prudence: 0.65, bondLove: 0.35, challenge: 0.75, favoured: ['void', 'mirror'], quote: 'I have read your hand. It is already spent.' },
  { name: 'Madame Mirrordeep', title: 'Lord of the Second Face', color: '#4ff2e0', aggression: 0.7, prudence: 0.55, bondLove: 0.85, challenge: 0.6, favoured: ['mirror', 'tide'], quote: 'Play your best card. I would love to meet it again.' },
  { name: 'General Cinderpact', title: 'Lord of War Debts', color: '#ff5a3c', aggression: 0.9, prudence: 0.4, bondLove: 0.45, challenge: 0.85, favoured: ['ember', 'stone'], quote: 'Armies are just loans that learned to march.' },
  { name: 'Queen Nightledger', title: 'Lord of Compound Dark', color: '#a06bff', aggression: 0.75, prudence: 0.8, bondLove: 0.75, challenge: 0.7, favoured: ['void', 'thorn'], quote: 'Interest accrues in the dark, darling.' },
  { name: 'THE WORLD-CREDITOR', title: 'Lord of Every Debt', color: '#ffd23c', aggression: 0.85, prudence: 0.75, bondLove: 0.8, challenge: 0.8, favoured: ['mirror', 'void'], quote: 'Every card ever played was borrowed from me.' },
];

export function lordByIndex(index) {
  return DEBT_LORDS[Math.max(0, Math.min(DEBT_LORDS.length - 1, index))];
}

export function lordCounts() {
  return { lords: DEBT_LORDS.length, uniqueNames: new Set(DEBT_LORDS.map((l) => l.name)).size };
}
