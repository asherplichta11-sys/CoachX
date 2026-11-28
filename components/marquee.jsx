'use client';

import { useState } from 'react';

const features = ['Team Websites', 'Varsity Schedules', 'Live Stat Entry', 'Player Box Scores', 'Scouting Reports', 'Season Analytics'];

export default function Marquee() {
  const [paused, setPaused] = useState(false);
  return (
    <div className="marquee" data-paused={paused}>
      <div className="marquee-track" aria-hidden="true">
        {[0, 1].map((index) => <div className="marquee-repeat" key={index}>
          {features.map((feature) => <span key={feature}>{feature}</span>)}
        </div>)}
      </div>
      <button type="button" className="marquee-toggle" onClick={() => setPaused(!paused)}>
        {paused ? 'Play' : 'Pause'}
      </button>
    </div>
  );
}
