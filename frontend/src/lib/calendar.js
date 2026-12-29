const stamp = (date) => new Date(date).toISOString().replace(/[-:]|\.\d{3}/g, '');
const clean = (text) => String(text).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\r?\n/g, '\\n');

export const calendarFile = (t, url) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Street Sports//EN',
    'BEGIN:VEVENT',
    `UID:${t.id}@street-sports`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(t.start)}`,
    `DTEND:${stamp(t.end || t.start)}`,
    `SUMMARY:${clean(t.name)}`,
    `LOCATION:${clean([t.venue, t.city, t.state].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${clean(url)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

export const downloadCalendar = (t) => {
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([calendarFile(t, window.location.href)], { type: 'text/calendar' }));
  link.href = url;
  link.download = `${t.name}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export const directionsUrl = (t) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([t.venue, t.city, t.state].filter(Boolean).join(', '))}`;
