// Basit çizgi ikonlar. Hepsi 24x24 kutuda çizilir, rengi yazı renginden (currentColor) alır.
const paths = {
  home: 'M4 4h7v7H4z M13 4h7v7h-7z M4 13h7v7H4z M13 13h7v7h-7z',
  calendar: 'M4 6h16v14H4z M4 10h16 M8 3v5 M16 3v5',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3 2',
  members: 'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1 M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M21 20v-1a4 4 0 0 0-3-3.8 M15.5 4.3a3.5 3.5 0 0 1 0 6.4',
  trainer: 'M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M5 21v-1a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v1',
  rooms: 'M4 21V4h11v17 M2 21h20 M15 9h5v12 M8 8h3 M8 12h3 M8 16h3',
  finance: 'M5 19V11 M10 19V6 M15 19v-5 M20 19V8 M3 21h18',
  lotus: 'M12 20c-4.5 0-8-3-8-8 3.2 0 6 2 8 5 2-3 4.8-5 8-5 0 5-3.5 8-8 8z M12 16.5c-2-3-2-7.5 0-11.5 2 4 2 8.5 0 11.5z',
  image: 'M4 5h16v14H4z M4 16l5-5 4 4 2-2 5 5 M15.5 9.5h.01',
  plus: 'M12 5v14 M5 12h14',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  alert: 'M12 4l9 16H3z M12 10v4 M12 17h.01',
  check: 'M5 12l4 4 10-10',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3.5h-4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4L6.6 11a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4z',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z M20 20l-4-4',
  edit: 'M4 20h4L19 9l-4-4L4 16z M13.5 6.5l4 4',
  close: 'M6 6l12 12 M18 6L6 18',
  trash: 'M4 7h16 M10 11v6 M14 11v6 M6 7l1 13h10l1-13 M9 7V4h6v3',
  device: 'M4 5h16v11H4z M8 20h8 M12 16v4',
  lesson: 'M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M12 10v5 M5 12.5c2.5 1.5 4.5 2 7 2s4.5-.5 7-2 M6 20c2-1.6 4-2.3 6-2.3s4 .7 6 2.3',
  logout: 'M15 4h4v16h-4 M10 8l-4 4 4 4 M6 12h10',
  coin: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9 9.5c0-1 1.3-1.8 3-1.8s3 .8 3 1.8-1.3 1.6-3 2-3 1-3 2 1.3 1.8 3 1.8 3-.8 3-1.8 M12 6v1.7 M12 16.3V18',
};

export default function Icon({ name, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
