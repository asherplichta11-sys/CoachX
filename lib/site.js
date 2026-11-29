export const stxUrl = 'https://stxavierbkbstats.site/';
export const contactUrl = '/#contact';

const hostname = process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  'https://coachx-kappa.vercel.app';
export const siteOrigin = new URL(hostname).origin;
export const inquiryEmail = process.env.NEXT_PUBLIC_COACHX_EMAIL;
export const inquiryBooking = process.env.NEXT_PUBLIC_COACHX_BOOKING_URL;

const entries = [
  ['login', 'Team Log In', 1280, 833, 'Log In', ['team-site'], 'The team site’s private sign-in screen in CoachX colors.'],
  ['coaches-panel', 'Coaches Panel', 1280, 618, 'Log In', ['coaching-suite'], 'The staff workspace links to stats, scouting, analytics, and roster tools.'],
  ['schedule', 'Varsity Schedule', 1280, 504, 'Team Stats', ['team-site'], 'Upcoming games and results in the same schedule.'],
  ['player-stats', 'Player Stats', 1280, 679, 'Player Stats', ['coaching-suite'], 'A searchable season stat table with game filters and CSV export.'],
  ['team-stats', 'Team Stats', 1280, 672, 'Team Stats', ['coaching-suite'], 'A season record, shooting splits, and team totals.'],
  ['live-game', 'Live Game Desk', 1280, 660, 'Stats Program', ['coaching-suite'], 'A clock, scoreboard, and lineups for both teams during game entry.'],
  ['entry-controls', 'Play Entry', 1280, 812, 'Stats Program', ['coaching-suite'], 'Record a play as it happens with on-screen controls or keyboard shortcuts.'],
  ['box-scores', 'Box Scores', 1280, 571, 'Stats Program', ['coaching-suite'], 'Both teams’ box scores side by side.'],
  ['analytics', 'Season Analytics', 1440, 875, 'Analytics', ['coaching-suite'], 'Compare game-by-game numbers with the staff’s season goals.'],
  ['efficiency', 'OER/DER Tracker', 1440, 897, 'Analytics', ['coaching-suite'], 'Track points, possessions, and turnovers during practice.'],
  ['notebook', 'Opponent Notebook', 1280, 994, 'Scouting Report', ['coaching-suite'], 'Keep research and game preparation in one place per opponent.'],
  ['scouting-report', 'Scouting Report', 1280, 712, 'Scouting Report', ['coaching-suite'], 'Add roster rows to a scouting sheet and print it for the bench.']
];

export const screens = entries.map(([id, title, width, height, group, packages, description]) => ({
  id, title, width, height, group, packages, description
}));

export const walkthrough = ['live-game', 'player-stats', 'team-stats', 'schedule', 'analytics']
  .map((id) => screens.find((screen) => screen.id === id));
