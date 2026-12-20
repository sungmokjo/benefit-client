import { Link, NavLink } from 'react-router-dom';
import './SiteLayout.css';

// Figma "00 컴포넌트 (헤더·푸터·메뉴)"를 옮긴 공통 레이아웃입니다.
// 혜택 관련 페이지(정책 상세, 혜택 비교, 놓친 혜택)가 같이 씁니다.

const audiences = ['혜택나침반', '대학생', '취업준비생', '사회초년생', '신혼부부', '중장년'];

const menus = [
  ['맞춤 혜택', '/benefits'],
  ['전체 정책', '/policies'],
  ['소득 분석', '/income-analysis'],
  ['신청 일정', '/application-schedule'],
  ['혜택 비교', '/compare'],
  ['놓친 혜택', '/missed'],
];

const icons = {
  cap: <><path d="m2 9 10-5 10 5-10 5L2 9Z" /><path d="M6 11v5c4 3 8 3 12 0v-5" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></>,
  heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />,
  bell: <><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4l2-2Z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-5 3-8 8-8s8 3 8 8" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  headset: <><path d="M4 14v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="14" width="4" height="6" rx="1.5" /><rect x="17" y="14" width="4" height="6" rx="1.5" /></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  home: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></>,
};

export function SiteIcon({ name, size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {icons[name]}
    </svg>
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

function SiteHeader() {
  return (
    <header className="sl-header">
      <div className="sl-announce">
        <SiteIcon name="cap" size={15} />
        <span>2027학년도 1학기 국가장학금 1차 신청 중</span>
        <strong>~ 2027.1.7(목) 18:00까지</strong>
        <SiteIcon name="chevron" size={13} />
      </div>
      <div className="sl-wrap sl-top">
        <div className="sl-audience" role="tablist" aria-label="대상 선택">
          {audiences.map((name, i) => (
            <button key={name} type="button" className={i === 0 ? 'is-brand' : ''}>{name}</button>
          ))}
        </div>
        <div className="sl-account">
          <b>이지원님</b><span>로그아웃</span><span>고객센터</span>
        </div>
      </div>
      <div className="sl-wrap sl-main">
        <Link to="/" className="sl-logo">
          <span className="sl-logo-mark"><SiteIcon name="compass" size={20} /></span>
          <span><b>혜택나침반</b><small>맞춤형 복지·장학금 통합 플랫폼</small></span>
        </Link>
        <form className="sl-search" role="search" onSubmit={e => e.preventDefault()}>
          <select aria-label="검색 범위" defaultValue="통합검색"><option>통합검색</option></select>
          <input aria-label="혜택 검색" placeholder="어떤 혜택을 찾으세요? 예: 국가장학금, 청년 월세" />
          <button type="submit" aria-label="검색"><SiteIcon name="search" size={17} /></button>
        </form>
        <div className="sl-icons">
          <button type="button"><SiteIcon name="heart" size={20} /><small>관심 정책</small></button>
          <button type="button" className="sl-bell"><SiteIcon name="bell" size={20} /><i>3</i><small>알림</small></button>
          <button type="button" className="sl-avatar" aria-label="내 정보"><SiteIcon name="user" size={20} /></button>
        </div>
      </div>
      <div className="sl-wrap sl-nav">
        <button type="button" className="sl-menu" aria-label="전체 메뉴"><SiteIcon name="menu" size={18} /></button>
        <nav aria-label="주요 메뉴">
          {menus.map(([label, to]) => (
            <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'is-active' : '')}>{label}</NavLink>
          ))}
        </nav>
        <div className="sl-nav-side"><span>공지사항</span><span>고객센터</span></div>
      </div>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="sl-footer">
      <div className="sl-wrap sl-help">
        <div><SiteIcon name="headset" size={18} /><b>고객센터</b><span>1:1 문의 · 평일 09:00~18:00</span></div>
        <div>
          <button type="button" className="sl-btn">자주 묻는 질문</button>
          <button type="button" className="sl-btn sl-btn-dark">1:1 문의하기 <SiteIcon name="arrow" size={13} /></button>
        </div>
      </div>
      <div className="sl-wrap sl-legal">
        <div className="sl-links">
          <span>이용약관</span><b>개인정보 처리방침</b><span>접근성 정책</span><span>데이터 출처 안내</span><span>공지사항</span>
        </div>
        <p>혜택나침반 · 맞춤형 복지·장학금 통합 플랫폼 (학생 프로젝트)</p>
        <p>정책 정보 출처: 공공데이터포털 오픈API(행정안전부, 한국사회보장정보원, 한국고용정보원, 한국장학재단) · 기준중위소득: 보건복지부 고시</p>
        <p>신청 가능성은 입력한 정보로 계산한 참고 결과이며, 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
        <p>© 2026 혜택나침반. All rights reserved.</p>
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
