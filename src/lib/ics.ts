const stamp = (d: Date) =>
  `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
const escape = (s: string) => s.replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, '\\n');

/** An all-day reminder `inDays` days from `now`. */
export function calendarFile(title: string, inDays: number, now = new Date()): string {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + inDays);
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 1);
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Skin Mood//Lobby//PL', 'BEGIN:VEVENT',
    `UID:${now.getTime()}@skinmood`,
    `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
    `DTSTART;VALUE=DATE:${stamp(start)}`, `DTEND;VALUE=DATE:${stamp(end)}`,
    `SUMMARY:${escape(`Skin Mood: ${title}`)}`,
    `DESCRIPTION:${escape('Czas umówić wizytę w Skin Mood Kosmetologia.')}`,
    'BEGIN:VALARM', 'TRIGGER:PT10H', 'ACTION:DISPLAY', `DESCRIPTION:${escape(title)}`, 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n');
}

export function downloadCalendar(title: string, inDays: number): void {
  const url = URL.createObjectURL(new Blob([calendarFile(title, inDays)], { type: 'text/calendar' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'skin-mood-wizyta.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
