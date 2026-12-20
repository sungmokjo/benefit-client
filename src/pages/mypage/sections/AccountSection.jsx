// M08 계정 설정 (PRF-03: 비밀번호 변경, 소셜 계정 연결·해제, 로그인 기기)
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader, Card } from "../components/ui.jsx";
import { socialAccounts, devices as initialDevices } from "../mockData.js";

// 영문·숫자·특수문자 포함 8자 이상
const isStrong = (pw) => pw.length >= 8 && /[a-zA-Z]/.test(pw) && /\d/.test(pw) && /[^a-zA-Z0-9]/.test(pw);

const SOCIAL_STYLE = {
  kakao: { className: "mp-social-kakao", mark: <Icon name="message" size={16} /> },
  naver: { className: "mp-social-naver", mark: "N" },
  apple: { className: "mp-social-apple", mark: <Icon name="apple" size={16} /> },
};

function PasswordField({ label, value, onChange, state, hint }) {
  return (
    <label className="mp-field">
      <span className="mp-field-label">{label}</span>
      <span className={`mp-input-wrap ${state ? `is-${state}` : ""}`}>
        <Icon name="lock" size={16} />
        <input type="password" className="mp-input-bare" value={value} onChange={(e) => onChange(e.target.value)} autoComplete="new-password" />
      </span>
      {hint}
    </label>
  );
}

// TODO(API) 계정 정보: API-112 GET /api/v1/me/account
// TODO(API) 비밀번호 변경 버튼: API-111 PUT /api/v1/me/password
// TODO(API) 소셜 연결: API-113 POST /api/v1/me/social-links/{provider}, 연결 해제: API-114 DELETE /api/v1/me/social-links/{provider}
// TODO(API) 로그인 기기 목록·기기 로그아웃: 명세서에 API 없음 → 백엔드 확인 필요
function AccountSection() {
  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [socials, setSocials] = useState(socialAccounts);
  const [devices, setDevices] = useState(initialDevices);

  const strong = isStrong(pw.next);
  const matches = pw.confirm.length > 0 && pw.confirm === pw.next;
  const canSubmit = pw.current && strong && matches;
  const connectedCount = socials.filter((s) => s.connected).length;

  const toggleSocial = (id) =>
    setSocials((prev) =>
      prev.map((s) =>
        s.id !== id
          ? s
          : s.connected
            ? { ...s, connected: false, desc: "연결되지 않음" }
            : { ...s, connected: true, desc: "2026.12.19 연결" },
      ),
    );

  return (
    <>
      <PageHeader title="계정 설정" crumb="계정 설정" desc="비밀번호와 로그인 방법을 관리해요." />

      <Card
        title={
          <>
            비밀번호 변경 <small className="mp-title-sub">마지막 변경 2026.12.04</small>
          </>
        }
      >
        <div className="mp-form">
          <PasswordField label="현재 비밀번호" value={pw.current} onChange={(v) => setPw({ ...pw, current: v })} />
          <PasswordField
            label="새 비밀번호"
            value={pw.next}
            onChange={(v) => setPw({ ...pw, next: v })}
            state={pw.next ? (strong ? "valid" : "invalid") : null}
            hint={
              <span className={`mp-hint ${!pw.next ? "" : strong ? "is-valid" : "is-invalid"}`}>
                <Icon name={pw.next && !strong ? "alertCircle" : "checkCircle"} size={14} />
                영문·숫자·특수문자 포함 8자 이상
              </span>
            }
          />
          <PasswordField
            label="새 비밀번호 확인"
            value={pw.confirm}
            onChange={(v) => setPw({ ...pw, confirm: v })}
            state={pw.confirm ? (matches ? "valid" : "invalid") : null}
            hint={
              pw.confirm && !matches ? (
                <span className="mp-hint is-invalid">
                  <Icon name="alertCircle" size={14} />
                  새 비밀번호와 달라요
                </span>
              ) : null
            }
          />
          <div className="mp-inline-actions">
            <button type="button" className="mp-btn mp-btn-primary" disabled={!canSubmit}>
              비밀번호 변경
            </button>
            <span className="mp-row-sub">바꾸면 다른 기기의 로그인은 모두 해제돼요.</span>
          </div>
        </div>
      </Card>

      <Card title="소셜 계정 연결">
        <ul className="mp-list">
          {socials.map((s) => (
            <li key={s.id} className="mp-list-row">
              <span className={`mp-social ${SOCIAL_STYLE[s.id].className}`}>{SOCIAL_STYLE[s.id].mark}</span>
              <div className="mp-grow">
                <p className="mp-row-title">{s.name}</p>
                <p className="mp-row-sub">{s.desc}</p>
              </div>
              {s.connected ? (
                <button
                  type="button"
                  className="mp-btn mp-btn-outline mp-btn-sm"
                  disabled={connectedCount <= 1}
                  title={connectedCount <= 1 ? "로그인 방법이 하나만 남으면 해제할 수 없어요" : undefined}
                  onClick={() => toggleSocial(s.id)}
                >
                  연결 해제
                </button>
              ) : (
                <button type="button" className="mp-btn mp-btn-soft mp-btn-sm" onClick={() => toggleSocial(s.id)}>
                  연결하기
                </button>
              )}
            </li>
          ))}
        </ul>
        <p className="mp-footnote mp-footnote-in">
          <Icon name="info" size={14} />
          로그인 방법이 하나만 남으면 연결을 해제할 수 없어요.
        </p>
      </Card>

      <Card title="로그인 기기">
        <ul className="mp-list">
          {devices.map((d) => (
            <li key={d.id} className="mp-list-row">
              <Icon name={d.kind === "phone" ? "phone" : "monitor"} size={20} className="mp-muted" />
              <div className="mp-grow">
                <p className="mp-row-title">{d.name}</p>
                <p className="mp-row-sub">{d.desc}</p>
              </div>
              {d.current ? (
                <span className="mp-tag mp-tone-green">현재 기기</span>
              ) : (
                <button
                  type="button"
                  className="mp-btn mp-btn-outline mp-btn-sm"
                  onClick={() => setDevices((prev) => prev.filter((x) => x.id !== d.id))}
                >
                  로그아웃
                </button>
              )}
            </li>
          ))}
        </ul>
      </Card>
    </>
  );
}

export default AccountSection;
