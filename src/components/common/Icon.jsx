// 홈·로그인·가입·오류 화면에서 같이 쓰는 선 아이콘 모음입니다.
// 사용법: <Icon name="mail" size={18} />

const paths = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
  chevronDown: <path d="m6 9 6 6 6-6" />,
  arrowLeft: <path d="M19 12H5m6-6-6 6 6 6" />,
  home: <><path d="M4 10.5 12 3.5l8 7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" /><path d="M9.5 20.5v-6h5v6" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  mailCheck: <><path d="M21 12V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h7" /><path d="m3 7 9 6 9-6" /><path d="m15 18 2 2 4-4" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
  eyeOff: <><path d="M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-2.6 3.6M6.6 6.6C3.7 8.5 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6" /><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" /><path d="m3 3 18 18" /></>,
  check: <path d="m5 12 5 5 9-10" />,
  checkCircle: <><circle cx="12" cy="12" r="9" /><path d="m8 12 3 3 5-6" /></>,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.5h.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.5h.01" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M9 2h6" /></>,
  shield: <><path d="M12 3 4 6v6c0 4.5 3.4 8.3 8 9 4.6-.7 8-4.5 8-9V6Z" /><path d="m9 12 2 2 4-4" /></>,
  send: <><path d="M21 3 3 10.5l7 2.5 2.5 7Z" /><path d="m10 13 4-4" /></>,
  linkOff: <><path d="M9 15 15 9" /><path d="M11 6.5 12.5 5a4.2 4.2 0 0 1 6 6L17 12.5M13 17.5 11.5 19a4.2 4.2 0 0 1-6-6L7 11.5" /><path d="m4 4 16 16" /></>,
  wifiOff: <><path d="M2 8.5a15 15 0 0 1 4.2-2.6M10 5.1A15 15 0 0 1 22 8.5M5 12a10 10 0 0 1 3.4-2.1M15.6 10A10 10 0 0 1 19 12M8.5 15.5a5 5 0 0 1 7 0" /><path d="M12 19h.01" /><path d="m3 3 18 18" /></>,
  refresh: <><path d="M20 11a8 8 0 1 0-2.3 5.7" /><path d="M20 4v7h-7" /></>,
  wrench: <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18v3h3l6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4Z" />,
  shieldOff: <><path d="M12 3c-2 1.6-4.5 2.4-7 2.5V12c0 4.5 3.2 7.6 7 9 3.8-1.4 7-4.5 7-9V5.5C16.5 5.4 14 4.6 12 3Z" /><path d="m5 7 12.5 10.2" /></>,
  fileX: <><path d="M14 3H6v18h12V7Z" /><path d="M14 3v4h4" /><path d="m10 12 4 4m0-4-4 4" /></>,
  pinOff: <><path d="M8.3 4A7.5 7.5 0 0 1 19 13.2M5.6 6.6a7.3 7.3 0 0 0-1.1 3.6c0 5.3 7.5 11.3 7.5 11.3s2.2-1.7 4.2-4.3" /><path d="M12.6 7.6a2.6 2.6 0 0 1 2 2M9.6 9.8a2.6 2.6 0 0 0 2.7 2.7" /><path d="m3 3 18 18" /></>,
  serverBolt: <><path d="M7 10H5.5A1.5 1.5 0 0 1 4 8.5v-3A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v3a1.5 1.5 0 0 1-1.5 1.5H17" /><path d="M7 14H5.5A1.5 1.5 0 0 0 4 15.5v3A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5v-3a1.5 1.5 0 0 0-1.5-1.5H17" /><path d="M7 7h.01M7 17h.01M13 7l-3 5h4l-3 5" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" />,
  bookmark: <path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4.5L6 21Z" />,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></>,
  megaphone: <><path d="M3 10v4h4l7 4V6L7 10Z" /><path d="M17 9a4 4 0 0 1 0 6" /></>,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>,
  userEdit: <><circle cx="9" cy="8" r="4" /><path d="M3 20a6 6 0 0 1 9.5-4.9" /><path d="m14 19 5-5 2 2-5 5h-2Z" /></>,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /><path d="M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01" /></>,
  clipboardCheck: <><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1" /><path d="m9 13 2 2 4-4" /></>,
  columns: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" /></>,
  calendarClock: <><path d="M21 10V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h6" /><path d="M3 10h18M8 3v4M16 3v4" /><circle cx="17" cy="17" r="4" /><path d="M17 15.5V17l1 1" /></>,
  cap: <><path d="m2 9 10-5 10 5-10 5Z" /><path d="M6 11v5c3 2 9 2 12 0v-5" /></>,
  house: <><path d="m3 11 9-7 9 7" /><path d="M5 10v10h14V10" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5h6v2M3 13h18" /></>,
  bus: <><rect x="4" y="3" width="16" height="15" rx="2" /><path d="M4 11h16M8 18v2M16 18v2M8 14.5h.01M16 14.5h.01" /></>,
  piggy: <><path d="M5 11a6 6 0 0 1 6-5h3a6 6 0 0 1 6 6v1l2 1v3h-2.5L18 19h-3v-2h-4v2H8l-1-3a5 5 0 0 1-2-4Z" /><path d="M15 10h.01" /></>,
  handHeart: <><path d="M3 15h4l5 3 6-3 3-2-1.5-1.5L14 13h-4" /><path d="M14.5 4.5a2 2 0 0 0-3 0 2 2 0 0 0-3 2.6L12 10l3.5-2.9a2 2 0 0 0-1-2.6Z" /></>,
  pulse: <><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /><path d="M7 12h3l1-2 2 4 1-2h3" /></>,
  ticket: <><path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4Z" /><path d="M10 6v12" /></>,
  list: <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />,
  question: <><circle cx="12" cy="12" r="9" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.2M12 17h.01" /></>,
  questionMark: <path d="M8 8.5a4 4 0 1 1 5.6 3.7c-1 .5-1.6 1.3-1.6 2.4v.4M12 19.5h.01" />,
  source: <><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" /><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></>,
  // 소셜 로그인 로고(단순화한 모양)
  kakao: <path d="M12 4c-4.9 0-9 3.1-9 7 0 2.5 1.7 4.7 4.2 5.9L6.4 21l4.3-2.9c.4 0 .9.1 1.3.1 4.9 0 9-3.1 9-7s-4.1-7-9-7Z" />,
};

export default function Icon({ name, size = 18, strokeWidth = 1.8, className }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {paths[name]}
    </svg>
  );
}

// 네이버 'N' 로고는 선 아이콘이 아니라 글자 모양이라 따로 둡니다.
export function NaverMark({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M10.8 8.6 5 0H0v16h5.2V7.4L11 16h5V0h-5.2Z" />
    </svg>
  );
}
