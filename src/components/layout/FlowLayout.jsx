import { Link } from 'react-router-dom';
import { LogoMark, SiteFooter } from './SiteLayout.jsx';
import './SiteLayout.css';
import './FlowLayout.css';

// 가입·상황 입력처럼 한 가지 일에 집중하는 화면용 레이아웃입니다.
// Figma "02 사용자 — 약관·상황 입력·분류 결과" 화면들은 전체 메뉴 대신
// 로고와 오른쪽 버튼(홈으로, 임시 저장·나가기)만 있는 간단한 머리글을 씁니다.
// 푸터는 SiteLayout의 SiteFooter를 같이 씁니다.

const icons = {
  home: <><path d="M4 10.5 12 3.5l8 7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" /><path d="M9.5 20.5v-6h5v6" /></>,
  save: <><path d="M5 3h11l3 3v15H5Z" /><path d="M8 3v5h7V3M8 21v-7h8v7" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
};

export function FlowIcon({ name, size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  );
}

// 기본 오른쪽 버튼: 홈으로
export function HomeLink() {
  return <Link to="/" className="fl-action"><FlowIcon name="home" />홈으로</Link>;
}

export default function FlowLayout({ actions = <HomeLink />, children }) {
  return (
    <div className="sl-page">
      <header className="fl-header">
        <div className="sl-wrap fl-head">
          <Link to="/" className="sl-logo">
            <LogoMark />
            <b>혜택바로</b>
          </Link>
          <div className="fl-actions">{actions}</div>
        </div>
      </header>
      <main className="fl-body">{children}</main>
      <SiteFooter />
    </div>
  );
}
