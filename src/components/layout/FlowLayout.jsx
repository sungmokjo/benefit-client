import { Link } from 'react-router-dom';
import './SiteLayout.css';
import './FlowLayout.css';

// 가입·상황 입력처럼 한 가지 일에 집중하는 화면용 레이아웃입니다.
// Figma "02 사용자 — 약관·상황 입력·분류 결과" 화면들은 전체 메뉴 대신
// 로고와 오른쪽 버튼(홈으로, 임시 저장·나가기)만 있는 간단한 머리글을 씁니다.
// 푸터는 SiteLayout과 같은 내용입니다.

const icons = {
  home: <><path d="m3 10 9-7 9 7v10H3Z" /><path d="M9 20v-7h6v7" /></>,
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
            <b>혜택바로</b><small>맞춤형 복지·장학금 통합 안내</small>
          </Link>
          <div className="fl-actions">{actions}</div>
        </div>
      </header>
      <main className="fl-body">{children}</main>
      <footer className="sl-footer">
        <div className="sl-wrap">
          <div className="sl-links">
            <b>개인정보 처리방침</b><span>이용약관</span><span>접근성 정책</span><span>데이터 출처 안내</span><span>공지사항</span><span>고객센터</span>
          </div>
          <div className="sl-foot-brand">
            <b>혜택바로</b><span>학생 프로젝트 · 공공기관이 운영하는 누리집이 아니에요</span>
          </div>
          <p>고객센터 1:1 문의 (평일 09:00~18:00) · 답변은 알림함과 이메일로 드려요</p>
          <p>정책 정보 출처: 공공데이터포털 오픈API(행정안전부, 한국사회보장정보원, 한국고용정보원, 한국장학재단) · 기준중위소득: 보건복지부 고시</p>
          <p>신청 가능성은 입력한 정보로 계산한 참고 결과이며, 최종 지원 여부는 담당 기관 심사로 결정됩니다.</p>
          <p>© 2026 혜택바로</p>
        </div>
      </footer>
    </div>
  );
}
