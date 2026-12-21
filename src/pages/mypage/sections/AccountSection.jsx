// M08 계정 설정 (PRF-03: 소셜 계정 연결·해제, 로그인 기기) — 소셜 로그인 전용이라 비밀번호 변경 없음
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader, Card } from "../components/ui.jsx";
import { socialAccounts, devices as initialDevices } from "../mockData.js";

const SOCIAL_STYLE = {
  kakao: { className: "mp-social-kakao", mark: <Icon name="message" size={16} /> },
  naver: { className: "mp-social-naver", mark: "N" },
};

// TODO(API) 계정 정보: API-112 GET /api/v1/me/account
// TODO(API) 소셜 연결: API-113 POST /api/v1/me/social-links/{provider}, 연결 해제: API-114 DELETE /api/v1/me/social-links/{provider}
// TODO(API) 로그인 기기 목록·기기 로그아웃: 명세서에 API 없음 → 백엔드 확인 필요
function AccountSection() {
  const [socials, setSocials] = useState(socialAccounts);
  const [devices, setDevices] = useState(initialDevices);

  // 소셜 로그인만 있어서 연결된 소셜 계정 수가 곧 로그인 방법 수예요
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
      <PageHeader title="계정 설정" crumb="계정 설정" desc="연결된 계정과 로그인 기기를 관리해요." />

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
