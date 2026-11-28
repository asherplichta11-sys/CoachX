'use client';

import { useEffect, useRef, useState } from 'react';

const features = [
  'Scores and stats', 'Schedules and results', 'Rosters and player profiles', 'Custom branding',
  'Live game desk and offline iPad entry', 'Season analytics and team goals',
  'Opponent scouting and reports', 'Stat-sheet scanning', 'Program history and alumni tracker'
];

export default function Brief() {
  const details = useRef(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const openPlanner = () => {
      if (location.hash === '#plan') details.current.open = true;
    };
    openPlanner();
    window.addEventListener('hashchange', openPlanner);
    return () => window.removeEventListener('hashchange', openPlanner);
  }, []);

  function download(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const team = data.get('team').trim();
    const selected = data.getAll('feature');
    if (!team || !selected.length) {
      setStatus('Enter your team name and choose at least one feature.');
      return;
    }
    const text = ['CoachX Website Project Brief', '', 'Team: ' + team, '', 'Requested features',
      ...selected.map((item) => '- ' + item), ''].join('\n');
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'coachx-project-brief.txt';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Your project brief is ready.');
  }

  return (
    <details ref={details} className="brief-form">
      <summary>Build Your Brief</summary>
      <form onSubmit={download}>
        <label htmlFor="team-name">Team or program name</label>
        <input id="team-name" name="team" required maxLength={100} placeholder="Your team name" />
        <fieldset>
          <legend>Features</legend>
          {features.map((feature, index) => (
            <label key={feature}><input type="checkbox" name="feature" value={feature} defaultChecked={index === 0} /> {feature}</label>
          ))}
        </fieldset>
        <button className="button" type="submit">Download Project Brief</button>
        {status && <p role="status">{status}</p>}
      </form>
    </details>
  );
}
