// 마이페이지 여러 화면에서 같이 쓰는 작은 UI 조각들
import { Link } from "react-router-dom";
import Icon from "./Icon.jsx";
import { STATUS } from "../mockData.js";

// 페이지 제목 영역 (빵부스러기 + 제목 + 설명 + 오른쪽 버튼)
export function PageHeader({ title, crumb, desc, action }) {
  return (
    <div className="mp-page-header">
      <nav className="mp-crumb" aria-label="현재 위치">
        <Link to="/" aria-label="홈으로">
          <Icon name="home" size={14} />
        </Link>
        <Icon name="chevronRight" size={12} />
        {crumb ? <Link to="/mypage">마이페이지</Link> : <span aria-current="page">마이페이지</span>}
        {crumb && (
          <>
            <Icon name="chevronRight" size={12} />
            <span aria-current="page">{crumb}</span>
          </>
        )}
      </nav>
      <div className="mp-page-title-row">
        <div>
          <h1 className="mp-page-title">{title}</h1>
          {desc && <p className="mp-page-desc">{desc}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}

// 흰색 카드
export function Card({ title, extra, children, className = "" }) {
  return (
    <section className={`mp-card ${className}`}>
      {(title || extra) && (
        <header className="mp-card-head">
          {title && <h2 className="mp-card-title">{title}</h2>}
          {extra}
        </header>
      )}
      {children}
    </section>
  );
}

// 신청 가능성 배지
// 서버에서 온 정책은 문구(statusLabel)도 서버가 준 것을 써요
export function StatusBadge({ status, label }) {
  const s = STATUS[status] ?? { tone: "gray", label: "판정 전" };
  return (
    <span className={`mp-status mp-tone-${s.tone}`}>{label ?? s.label}</span>
  );
}

// D-day 배지 (D-7 이하면 빨강, 상시·마감·기간 미정은 회색)
export function DdayBadge({ value, urgent }) {
  const tone = !value.startsWith("D-") ? "gray" : urgent ? "red" : "blue";
  return <span className={`mp-dday mp-tone-${tone}`}>{value}</span>;
}

// 불러오는 중 / 불러오기 실패 안내
export function LoadView({ status, error, reload }) {
  if (status === "loading") {
    return (
      <div className="mp-card mp-empty" role="status">
        불러오는 중이에요…
      </div>
    );
  }
  return (
    <div className="mp-card mp-empty" role="alert">
      <p>{error.message}</p>
      <div className="mp-load-action">
        {error.status === 401 ? (
          <Link to="/login" className="mp-btn mp-btn-primary">
            로그인하기
          </Link>
        ) : (
          <button type="button" className="mp-btn mp-btn-outline" onClick={reload}>
            다시 불러오기
          </button>
        )}
      </div>
    </div>
  );
}

// 저장·삭제 실패 안내
export function ActionError({ message }) {
  return message ? (
    <p className="mp-action-error" role="alert">
      {message}
    </p>
  ) : null;
}

// 일부만 불러오지 못했을 때 그 자리에 보여주는 안내
export function PartialError({ message, reload }) {
  return (
    <p className="mp-partial-error" role="alert">
      {message}{" "}
      <button type="button" className="mp-link" onClick={reload}>
        다시 불러오기
      </button>
    </p>
  );
}

// 켜기/끄기 스위치
export function Toggle({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      className={`mp-toggle ${checked ? "is-on" : ""}`}
      onClick={() => onChange?.(!checked)}
    >
      <span className="mp-toggle-knob" />
    </button>
  );
}

// 아이콘이 들어간 동그란 배경
export function IconBubble({ name, tone = "blue", size = 34 }) {
  return (
    <span className={`mp-bubble mp-tone-${tone}`} style={{ width: size, height: size }}>
      <Icon name={name} size={Math.round(size * 0.5)} />
    </span>
  );
}
