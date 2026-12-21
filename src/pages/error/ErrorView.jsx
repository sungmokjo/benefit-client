import { Link } from 'react-router-dom';
import SiteLayout from '../../components/layout/SiteLayout.jsx';
import Icon from '../../components/common/Icon.jsx';
import './ErrorPage.css';

// Figma "06 에러 페이지" 공통 틀: 오류 코드 · 제목 · 설명 · 버튼 · (추가 내용) · 바로가기 링크

export function QuickLinks() {
  return (
    <nav className="er-links" aria-label="바로가기">
      <Link to="/"><Icon name="home" size={17} />홈</Link>
      <Link to="/policies"><Icon name="search" size={17} />전체 정책 탐색</Link>
      <Link to="/support"><Icon name="headset" size={17} />고객센터</Link>
    </nav>
  );
}

export default function ErrorView({ icon, code, title, lines = [], actions, children, links = true }) {
  return (
    <SiteLayout>
      <section className="sl-wrap er" aria-labelledby="er-title">
        <p className="er-code"><Icon name={icon} size={24} strokeWidth={1.6} />{code}</p>
        <h1 id="er-title">{title}</h1>
        <p className="er-desc">
          {lines.map((line, i) => <span key={i}>{line}</span>)}
        </p>
        {actions && <div className="er-actions">{actions}</div>}
        {children}
        {links && <QuickLinks />}
      </section>
    </SiteLayout>
  );
}
