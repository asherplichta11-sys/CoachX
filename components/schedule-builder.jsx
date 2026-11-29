'use client';

import { useEffect, useState } from 'react';
import { googleEvent, makeCalendar, scheduleTimes } from '../lib/calendar.mjs';

export default function ScheduleBuilder() {
  const [events, setEvents] = useState([]);
  const [timezone, setTimezone] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
  }, []);

  function addEvent(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const title = data.get('title').trim();
    const times = scheduleTimes(data.get('date'), data.get('time'), data.get('duration'));
    if (!title || !times) {
      setStatus('Enter an event name and a valid date, time, and duration.');
      return;
    }
    const game = { ...times, id: crypto.randomUUID(), title, location: data.get('location').trim() };
    setEvents((current) => [...current, game].sort((a, b) => a.start - b.start));
    form.reset();
    form.elements.title.focus();
    setStatus(title + ' added to the schedule.');
  }

  function download() {
    const url = URL.createObjectURL(new Blob([makeCalendar(events)], { type: 'text/calendar;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'coachx-schedule.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatus('Schedule downloaded. Import it from Google Calendar settings on a computer.');
  }

  return (
    <>
      <form className="schedule-form" onSubmit={addEvent}>
        <label className="schedule-wide">Game or practice name<input name="title" required maxLength={120} placeholder="Varsity practice" /></label>
        <label>Date<input name="date" type="date" required /></label>
        <label>Start time<input name="time" type="time" required /></label>
        <label>Duration in minutes<input name="duration" type="number" required defaultValue={90} min={1} max={720} /></label>
        <label>Location<input name="location" maxLength={160} placeholder="Main gym" /></label>
        {timezone && <p className="schedule-wide">Times use your device’s timezone ({timezone.replaceAll('_', ' ')}).</p>}
        <button className="button" type="submit">Add To Schedule</button>
      </form>
      <section className="schedule-events" aria-label="Your schedule">
        {events.length ? (
          <>
            <ul>
              {events.map((event) => (
                <li key={event.id}>
                  <div>
                    <strong>{event.title}</strong>
                    <p>{event.start.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                      {event.location && ' · ' + event.location}</p>
                  </div>
                  <div className="schedule-actions">
                    <a className="text-link" href={googleEvent(event)} target="_blank" rel="noreferrer">Add To Google Calendar</a>
                    <button type="button" aria-label={'Remove ' + event.title} onClick={() => {
                      setEvents((current) => current.filter((item) => item.id !== event.id));
                      setStatus(event.title + ' removed.');
                    }}>Remove</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="schedule-actions">
              <button className="button" type="button" onClick={download}>Download Schedule</button>
              <a className="text-link" href="https://calendar.google.com/calendar/u/0/r/settings/export" target="_blank" rel="noreferrer">Open Google Calendar Import</a>
            </div>
          </>
        ) : <p>Add your first game or practice to start the schedule.</p>}
        <p role="status" className="schedule-status">{status}</p>
      </section>
    </>
  );
}
