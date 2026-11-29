const google = 'https://calendar.google.com/calendar/';

export function toCalendarDate(date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function scheduleTimes(date, time, minutes) {
  const local = date + 'T' + time;
  const start = new Date(local);
  const duration = Number(minutes);
  if (!Number.isFinite(start.getTime()) || !Number.isInteger(duration) || duration < 1 || duration > 720) return null;

  const pad = (value) => String(value).padStart(2, '0');
  const actual = [start.getFullYear(), pad(start.getMonth() + 1), pad(start.getDate())].join('-') +
    'T' + [pad(start.getHours()), pad(start.getMinutes())].join(':');
  if (actual !== local) return null;
  return { start, end: new Date(start.getTime() + duration * 60000) };
}

function escapeText(text) {
  return text.replace(/\\/g, '\\\\').replace(/\r\n?|\n/g, '\\n').replace(/[;,]/g, '\\$&');
}

function foldLine(text) {
  const encoder = new TextEncoder();
  let output = '';
  let bytes = 0;
  for (const character of text) {
    const width = encoder.encode(character).length;
    if (bytes + width > 75) {
      output += '\r\n ';
      bytes = 1;
    }
    output += character;
    bytes += width;
  }
  return output;
}

export function makeCalendar(events, created = new Date()) {
  const stamp = toCalendarDate(created);
  const lines = ['BEGIN:VCALENDAR', 'PRODID:-//CoachX//Schedule Builder//EN', 'VERSION:2.0', 'CALSCALE:GREGORIAN'];
  for (const event of events) {
    lines.push('BEGIN:VEVENT', 'UID:' + event.id + '@coachx.schedule', 'DTSTAMP:' + stamp,
      'DTSTART:' + toCalendarDate(event.start), 'DTEND:' + toCalendarDate(event.end),
      'SUMMARY:' + escapeText(event.title), 'LOCATION:' + escapeText(event.location), 'END:VEVENT');
  }
  return lines.concat('END:VCALENDAR', '').map(foldLine).join('\r\n');
}

export function googleEvent(event) {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: toCalendarDate(event.start) + '/' + toCalendarDate(event.end),
    location: event.location
  });
  return google + 'render?' + params;
}
