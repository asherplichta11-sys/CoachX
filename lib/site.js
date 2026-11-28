export const stxUrl = 'https://stxavierbkbstats.site/';
export const contactUrl = '/#contact';
export const prices = [500, 1200, 2500];
export const pricingIsEstimate = true;

const hostname = process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  'https://coachx-kappa.vercel.app';
export const siteOrigin = new URL(hostname).origin;
export const inquiryEmail = process.env.NEXT_PUBLIC_COACHX_EMAIL;
export const inquiryBooking = process.env.NEXT_PUBLIC_COACHX_BOOKING_URL;

const entries = [
  ['login', 'Team Log In', 1440, 931, 'Log In', ['team-site'], 'A private entrance to the team site in St. Xavier’s colors.'],
  ['coaches-panel', 'Coaches Panel', 1440, 697, 'Log In', ['full-program'], 'The staff workspace links to stats, scouting, analytics, and roster tools.'],
  ['schedule', 'Varsity Schedule', 1440, 607, 'Team Stats', ['team-site'], 'Upcoming games and results in the same schedule.'],
  ['player-stats', 'Player Stats', 1440, 861, 'Player Stats', ['team-stats'], 'A searchable season stat table with game filters and CSV export.'],
  ['team-stats', 'Team Stats', 1440, 816, 'Team Stats', ['team-stats'], 'A season record, shooting splits, and team totals.'],
  ['live-game', 'Live Game Desk', 1440, 739, 'Stats Program', ['full-program'], 'A clock, scoreboard, and lineups for both teams during game entry.'],
  ['entry-controls', 'Play Entry', 932, 568, 'Stats Program', ['full-program'], 'Record a play as it happens with on-screen controls or keyboard shortcuts.'],
  ['box-scores', 'Box Scores', 1440, 403, 'Stats Program', ['team-stats', 'full-program'], 'Both teams’ box scores side by side.'],
  ['analytics', 'Season Analytics', 1438, 874, 'Analytics', ['full-program'], 'Compare game-by-game numbers with the staff’s season goals.'],
  ['efficiency', 'OER/DER Tracker', 1440, 897, 'Analytics', ['full-program'], 'Track points, possessions, and turnovers during practice.'],
  ['notebook', 'Opponent Notebook', 1069, 808, 'Scouting Report', ['full-program'], 'Keep research and game preparation in one place per opponent.'],
  ['scouting-report', 'Scouting Report', 1440, 742, 'Scouting Report', ['full-program'], 'Add roster rows to a scouting sheet and print it for the bench.']
];

export const screens = entries.map(([id, title, width, height, group, packages, description]) => ({
  id, title, width, height, group, packages, description
}));

export const walkthrough = ['live-game', 'player-stats', 'team-stats', 'schedule', 'analytics']
  .map((id) => screens.find((screen) => screen.id === id));
