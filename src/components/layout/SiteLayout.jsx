import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useUser, logout } from '../../auth/session.js';
import useApi from '../../api/useApi.js';
import './SiteLayout.css';

// Figma "00 컴포넌트 (헤더·푸터·메뉴)" v8.1 디자인을 옮긴 공통 레이아웃입니다.
// 혜택 관련 페이지(정책 상세, 혜택 비교, 놓친 혜택)가 같이 씁니다.

const menus = [
  ['맞춤 혜택', '/benefits'],
  ['전체 정책', '/policies'],
  ['소득 분석', '/income-analysis'],
  ['신청 일정', '/application-schedule'],
  ['혜택 비교', '/compare'],
  ['놓친 혜택', '/missed'],
];

const icons = {
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  bell: <><path d="M6.5 9.5a5.5 5.5 0 0 1 11 0c0 4 2.5 5.5 2.5 7.5H4c0-2 2.5-3.5 2.5-7.5Z" /><path d="M10.5 20.5a2 2 0 0 0 3 0" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  home: <><path d="M4 10.5 12 3.5l8 7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" /><path d="M9.5 20.5v-6h5v6" /></>,
  share: <><circle cx="18" cy="5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="19" r="2.5" /><path d="m8.2 10.8 7.6-4.4m-7.6 6.8 7.6 4.4" /></>,
  print: <><path d="M7 8V3h10v5" /><rect x="3" y="8" width="18" height="9" rx="2" /><path d="M7 14h10v7H7Z" /></>,
};

export function SiteIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
  );
}

// 로고 그림 (돋보기 + 체크 + 반짝임). 손잡이를 먼저 그리고 동그라미를 덮어서 손잡이가 링 뒤로 들어가 보여요.
// 머리글은 파랑→남보라 그라데이션, 푸터는 회색 배경에 흰색으로 써요. (색은 SiteLayout.css의 --sl-mark-* 변수)
export function LogoMark() {
  const paint = { stroke: 'var(--sl-mark-paint, currentColor)' };
  return (
    <span className="sl-mark">
      <svg viewBox="0 0 44 44" fill="none" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <defs>
          <linearGradient id="sl-logo-grad" gradientUnits="userSpaceOnUse" x1="8" y1="8" x2="36" y2="36">
            <stop offset="0" stopColor="#3b8bff" />
            <stop offset=".55" stopColor="#256ef4" />
            <stop offset="1" stopColor="#5b3df5" />
          </linearGradient>
        </defs>
        <path d="m22 24.5 10.3 10.3" strokeWidth="4.6" style={paint} />
        <circle cx="19" cy="21" r="8.7" strokeWidth="3.4" style={{ ...paint, fill: 'var(--sl-mark-bg, #fff)' }} />
        <path d="m15 21.2 3 3 5.2-5.6" strokeWidth="3" style={paint} />
        <path d="M31.7 9.6q.6 3.2 3.8 3.8-3.2.6-3.8 3.8-.6-3.2-3.8-3.8 3.2-.6 3.8-3.8Z" stroke="none" style={{ fill: 'var(--sl-mark-paint, currentColor)' }} />
      </svg>
    </span>
  );
}

// 경로 표시줄: items = [['맞춤 혜택', '/benefits'], ['정책 상세']]
export function Breadcrumb({ items }) {
  return (
    <nav className="sl-crumb" aria-label="현재 위치">
      <Link to="/" aria-label="홈"><SiteIcon name="home" size={13} /></Link>
      {items.map(([label, to]) => (
        <span key={label}>
          <SiteIcon name="chevron" size={11} />
          {to ? <Link to={to}>{label}</Link> : <span aria-current="page">{label}</span>}
        </span>
      ))}
    </nav>
  );
}

// 제목 오른쪽의 공유·인쇄 아이콘 버튼. onShare에 결과 문구를 넘겨줍니다.
export function PageTools({ onShare }) {
  async function share() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      onShare?.('주소를 복사했어요');
    } catch {
      onShare?.('주소를 복사하지 못했어요. 주소창에서 직접 복사해 주세요.');
    }
  }
  return (
    <div className="sl-tools">
      <button type="button" aria-label="공유" onClick={share}><SiteIcon name="share" size={15} /></button>
      <button type="button" aria-label="인쇄" onClick={() => window.print()}><SiteIcon name="print" size={15} /></button>
    </div>
  );
}

const ratings = ['매우 만족', '만족', '보통', '불만족', '매우 불만족'];

// 페이지 하단 "이 페이지에서 제공하는 정보에 만족하셨나요?" 카드
export function SatisfactionSurvey({ updated = '2026.12.19' }) {
  const [rating, setRating] = useState('만족');
  const [comment, setComment] = useState('');
  const [sent, setSent] = useState(false);

  function submit(event) {
    event.preventDefault();
    setSent(true); // 의견 저장 API가 생기면 여기서 보냅니다.
  }

  return (
    <form className="sl-survey" onSubmit={submit}>
      <div className="sl-survey-head">
        <div>
          <b>이 페이지에서 제공하는 정보에 만족하셨나요?</b>
          <small>보내 주신 의견은 서비스 개선에만 써요.</small>
        </div>
        <fieldset aria-label="만족도">
          {ratings.map(label => (
            <label key={label}>
              <input type="radio" name="sl-rating" value={label} checked={rating === label}
                onChange={() => { setRating(label); setSent(false); }} />
              {label}
            </label>
          ))}
        </fieldset>
      </div>
      <div className="sl-survey-row">
        <input value={comment} onChange={e => { setComment(e.target.value); setSent(false); }}
          placeholder="의견을 남겨 주세요 (선택)" aria-label="의견" />
        <button type="submit">평가하기</button>
      </div>
      <small className="sl-survey-foot">
        {sent ? '의견을 보내 주셔서 고마워요.' : `정보 제공: 혜택바로 운영팀 · 최종 수정일 ${updated}`}
      </small>
    </form>
  );
}

// 전체메뉴에 함께 보여 줄 페이지
const extraMenus = [
  ['알림함', '/notifications'],
  ['서류 사전 검토', '/documents/review'],
  ['마이페이지', '/mypage'],
  ['공지사항', '/notices'],
  ['고객센터', '/support'],
];

// 로그인 전: 로그인 · 회원가입 · 고객센터 · 사이트맵 (Figma U01)
// 로그인 후: ○○님 · 로그아웃 · 마이페이지 · 고객센터 + 알림 아이콘 (Figma E01)
function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const user = useUser();
  const navigate = useNavigate();
  const { data: inbox, reload: reloadInbox } = useApi(user ? '/me/notifications?unreadOnly=true&size=1' : null);
  const unread = inbox?.unreadCount ?? 0;

  // 알림함에서 읽음 처리에 성공하면 안 읽은 수를 다시 불러와요.
  useEffect(() => {
    window.addEventListener('hb:notifications-read', reloadInbox);
    return () => window.removeEventListener('hb:notifications-read', reloadInbox);
  }, [reloadInbox]);

  async function signOut() {
    await logout();
    navigate('/');
  }

  return (
    <header className="sl-header">
      <div className="sl-wrap sl-top">
        {user ? (
          <div className="sl-account">
            <b>{user.name}님</b>
            <button type="button" className="sl-account-btn" onClick={signOut}>로그아웃</button>
            <Link to="/mypage">마이페이지</Link><Link to="/support">고객센터</Link>
          </div>
        ) : (
          <div className="sl-account">
            <Link to="/login">로그인</Link><Link to="/register">회원가입</Link><Link to="/support">고객센터</Link>
            {/* 사이트맵 화면이 따로 없어서 전체메뉴를 펼쳐 보여 줘요 */}
            <button type="button" className="sl-account-btn" aria-expanded={menuOpen} aria-controls="sl-allmenu"
              onClick={() => setMenuOpen(v => !v)}>사이트맵</button>
          </div>
        )}
      </div>
      <div className="sl-wrap sl-main">
        <Link to="/" className="sl-logo">
          <LogoMark />
          <span><b>혜택바로</b><small>맞춤형 복지·장학금 통합 안내</small></span>
        </Link>
        <nav className="sl-nav" aria-label="주요 메뉴">
          {menus.map(([label, to]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : '')}>{label}</NavLink>
          ))}
        </nav>
        <div className="sl-icons">
          {user && (
            <Link to="/notifications" className="sl-bell" aria-label={unread ? `안 읽은 알림 ${unread}건` : '알림'}>
              <span className="sl-bell-icon"><SiteIcon name="bell" size={24} />{unread > 0 && <i>{unread > 99 ? '99+' : unread}</i>}</span><small>알림</small>
            </Link>
          )}
          <Link to="/policies"><SiteIcon name="search" size={24} /><small>검색</small></Link>
          <button type="button" aria-expanded={menuOpen} aria-controls="sl-allmenu" onClick={() => setMenuOpen(v => !v)}>
            <SiteIcon name="menu" size={24} /><small>전체메뉴</small>
          </button>
        </div>
      </div>
      {menuOpen && (
        <nav id="sl-allmenu" className="sl-allmenu" aria-label="전체 메뉴">
          <div className="sl-wrap">
            {[...menus, ...extraMenus].map(([label, to]) => (
              <Link key={to} to={to} onClick={() => setMenuOpen(false)}>{label}</Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="sl-footer">
      <div className="sl-wrap">
        <div className="sl-links">
          <Link to="/terms" className="sl-links-strong">개인정보 처리방침</Link><Link to="/terms?doc=terms">이용약관</Link><Link to="/terms?doc=accessibility">접근성 정책</Link><Link to="/terms?doc=data">데이터 출처 안내</Link><Link to="/notices">공지사항</Link><Link to="/support">고객센터</Link>
        </div>
        <div className="sl-foot-brand">
          <LogoMark /><b>혜택바로</b><span>학생 프로젝트 · 공공기관이 운영하는 누리집이 아니에요</span>
        </div>
        <p>고객센터 1:1 문의 (평일 09:00~18:00) · 답변은 알림함과 이메일로 드려요</p>
        <p>정책 정보 출처: 공공데이터포털 오픈API(행정안전부, 한국사회보장정보원, 한국고용정보원, 한국장학재단) · 기준중위소득: 보건복지부 고시</p>
        <p>신청 가능성은 입력한 정보로 계산한 참고 결과이며, 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
        <p>© 2026 혜택바로</p>
      </div>
    </footer>
  );
}

export default function SiteLayout({ children }) {
  return (
    <div className="sl-page">
      <SiteHeader />
      <main className="sl-body">{children}</main>
      <SiteFooter />
    </div>
  );
}
