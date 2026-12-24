// 혜택 페이지(맞춤 혜택·정책 상세·혜택 비교·놓친 혜택·전체 정책)가 같이 쓰는 작은 부품이에요.
// 피그마 "03 사용자 — 혜택·일정·서류" v7 시안의 배지·태그·아이콘 모양을 그대로 옮겼어요.
import { Breadcrumb, PageTools } from '../../../components/layout/SiteLayout.jsx';
import { statusLabel } from './statusLabel.js';
import './benefitsUi.css';

// 피그마 시안과 같은 lucide 아이콘
const paths = {
  bookmark: <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />,
  check: <path d="M20 6 9 17l-5-5" />,
  x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
  plus: <><path d="M5 12h14" /><path d="M12 5v14" /></>,
  'chevron-down': <path d="m6 9 6 6 6-6" />,
  'chevron-up': <path d="m18 15-6-6-6 6" />,
  'chevron-left': <path d="m15 18-6-6 6-6" />,
  'chevron-right': <path d="m9 18 6-6-6-6" />,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></>,
  warn: <><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" /><path d="M12 9v4" /><path d="M12 17h.01" /></>,
  refresh: <><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" /><path d="M8 16H3v5" /></>,
  columns: <><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M12 3v18" /></>,
  external: <><path d="M15 3h6v6" /><path d="M10 14 21 3" /><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></>,
  wallet: <><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" /><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" /></>,
  'calendar-range': <><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M16 2v3" /><path d="M3 9h18" /><path d="M8 2v3" /><path d="M17 13h-6" /><path d="M13 17H7" /><path d="M7 13h.01" /><path d="M17 17h.01" /></>,
  'file-check': <><path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z" /><path d="M14 2v5a1 1 0 0 0 1 1h5" /><path d="m9 15 2 2 4-4" /></>,
  building: <><path d="M12 10h.01" /><path d="M12 14h.01" /><path d="M12 6h.01" /><path d="M16 10h.01" /><path d="M16 14h.01" /><path d="M16 6h.01" /><path d="M8 10h.01" /><path d="M8 14h.01" /><path d="M8 6h.01" /><path d="M9 22v-3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3" /><rect x="4" y="2" width="16" height="20" rx="2" /></>,
  quote: <><path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z" /></>,
  database: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" /></>,
  bell: <><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /></>,
  'bell-ring': <><path d="M10.268 21a2 2 0 0 0 3.464 0" /><path d="M22 8c0-2.3-.8-4.3-2-6" /><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326" /><path d="M4 2C2.8 3.7 2 5.7 2 8" /></>,
  'calendar-clock': <><path d="M16 2v3" /><path d="M17 15.5v1.7l1 .625" /><path d="M21 8.936V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.935" /><path d="M3 9h9.873" /><path d="M8 2v3" /><circle cx="17" cy="17" r="5" /></>,
  'clock-fading': <><path d="M12 2a10 10 0 0 1 7.38 16.75" /><path d="M12 6v6l4 2" /><path d="M2.5 8.875a10 10 0 0 0-.5 3" /><path d="M2.83 16a10 10 0 0 0 2.43 3.4" /><path d="M4.636 5.235a10 10 0 0 1 .891-.857" /><path d="M8.644 21.42a10 10 0 0 0 7.631-.38" /></>,
  search: <><path d="m21 21-4.34-4.34" /><circle cx="11" cy="11" r="8" /></>,
  message: <><path d="M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" /><path d="M7 11h10" /><path d="M7 15h6" /><path d="M7 7h8" /></>,
};

export function Icon({ name, size = 18, strokeWidth = 2, filled = false }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor"
      strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
}

const statusTone = { LIKELY: 'ok', NEEDS_INFO: 'warn', UPCOMING: 'info', NOTICE_CHECK: 'warn', DUPLICATE_CHECK: 'warn', PARTIAL: 'mute', INELIGIBLE: 'mute', CLOSED: 'mute' };

// 판정 상태 배지: 흰 바탕 + 상태 색 1px 테두리 + 글자 (해당 없음·종료는 회색 바탕)
export function StatusBadge({ status, children }) {
  return <span className={`bx-badge bx-badge-${statusTone[status] ?? 'mute'}`}>{children ?? statusLabel[status]}</span>;
}

// 마감·분야 태그. tone: dday(남색 글자, 연한 회청 바탕) | urgent(빨간 테두리) | plain(회색 바탕) | line(회색 테두리)
export function Tag({ tone = 'plain', children }) {
  return <span className={`bx-tag bx-tag-${tone}`}>{children}</span>;
}

// 마감 D-day 태그: 7일 이내면 빨간 테두리, 마감 없으면 '상시'
export function DdayTag({ days, label }) {
  if (label) return <Tag tone="plain">{label}</Tag>;
  if (days == null) return <Tag tone="plain">상시</Tag>;
  return <Tag tone={days <= 7 ? 'urgent' : 'dday'}>D-{days}</Tag>;
}

// 조건 결과 표시: 충족 ✓(초록), 확인 필요 ?(갈색), 미충족 ✕(빨강)
export function Mark({ result, size = 14 }) {
  if (result === 'pass' || result === true) return <span className="bx-mark bx-mark-ok"><Icon name="check" size={size} strokeWidth={2.6} /></span>;
  if (result === 'fail') return <span className="bx-mark bx-mark-no"><Icon name="x" size={size} strokeWidth={2.4} /></span>;
  return <span className="bx-mark bx-mark-warn" aria-hidden="true">?</span>;
}

// 관심 정책 버튼(책갈피). 저장하면 남색으로 채워져요.
export function BookmarkButton({ saved, onClick, size = 22 }) {
  return (
    <button type="button" className="bx-bookmark" aria-pressed={!!saved}
      aria-label={saved ? '관심 정책에서 빼기' : '관심 정책에 담기'} onClick={onClick}>
      <Icon name="bookmark" size={size} filled={saved} />
    </button>
  );
}

// 제목 영역: 경로 → 제목 → 설명, 오른쪽에 공유·인쇄(또는 다른 버튼)
export function PageHead({ crumbs, title, lead, onShare, actions, children }) {
  return (
    <div className="bx-head">
      <div className="bx-head-text">
        <Breadcrumb items={crumbs} />
        <h1>{title}</h1>
        {lead && <p className="bx-lead">{lead}</p>}
        {children}
      </div>
      <div className="bx-head-side">{actions ?? <PageTools onShare={onShare} />}</div>
    </div>
  );
}

// 밑줄 탭 (전체 23 처럼 숫자를 함께 보여줘요)
export function UnderlineTabs({ items, value, onChange, label }) {
  return (
    <div className="bx-tabs" role="group" aria-label={label}>
      {items.map(([key, text, count]) => (
        <button key={key} type="button" aria-pressed={value === key} className={value === key ? 'is-active' : ''}
          onClick={() => onChange(key)}>
          {text}{count != null && <span>{count}</span>}
        </button>
      ))}
    </div>
  );
}

// 안내 상자: tone="info"(회색 바탕, 남색 제목) | "warn"(연노랑 바탕, 갈색 제목)
export function Alert({ tone = 'info', title, children }) {
  return (
    <div className={`bx-alert bx-alert-${tone}`} role="note">
      <Icon name={tone === 'warn' ? 'warn' : 'info'} size={22} strokeWidth={1.8} />
      <div><b>{title}</b>{children && <p>{children}</p>}</div>
    </div>
  );
}

export function Disclaimer({ children = '최종 지원 여부는 담당 기관 심사로 결정됩니다.' }) {
  return <p className="bx-disclaimer"><Icon name="info" size={18} strokeWidth={1.8} />{children}</p>;
}

// 선택 상자 (오른쪽 꺾쇠 아이콘)
export function SelectBox({ label, value, onChange, options, format = o => o }) {
  return (
    <label className="bx-select">
      <span className="bx-hidden">{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)}>
        {options.map(o => <option key={o} value={o}>{format(o)}</option>)}
      </select>
      <Icon name="chevron-down" size={18} />
    </label>
  );
}
