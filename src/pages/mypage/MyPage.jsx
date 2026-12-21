// 마이페이지 (피그마 05 마이페이지 M01~M09)
// 왼쪽: 프로필 카드 + 메뉴 / 오른쪽: 선택한 메뉴 화면
// 메뉴 전환은 주소 뒤 ?tab=... 으로 합니다. (예: /mypage?tab=interest)
// → App.jsx 라우터를 건드리지 않고 마이페이지 폴더 안에서만 동작하게 하려는 것
import { useSearchParams } from "react-router-dom";
import SiteLayout from "../../components/layout/SiteLayout.jsx";
import "./MyPage.css";

import Icon from "./components/Icon.jsx";
import { user } from "./mockData.js";

import HomeSection from "./sections/HomeSection.jsx";
import SituationSection from "./sections/SituationSection.jsx";
import InterestSection from "./sections/InterestSection.jsx";
import ApplicationSection from "./sections/ApplicationSection.jsx";
import DocumentSection from "./sections/DocumentSection.jsx";
import NotificationSection from "./sections/NotificationSection.jsx";
import PrivacySection from "./sections/PrivacySection.jsx";
import AccountSection from "./sections/AccountSection.jsx";
import WithdrawSection from "./sections/WithdrawSection.jsx";

const MENU = [
  {
    group: "내 활동",
    items: [
      { key: "home", label: "마이페이지 홈", icon: "grid", Section: HomeSection },
      { key: "interest", label: "관심 정책", icon: "bookmark", Section: InterestSection },
      { key: "applications", label: "신청 현황", icon: "clipboard", Section: ApplicationSection },
      { key: "documents", label: "서류 체크리스트", icon: "fileCheck", Section: DocumentSection },
      { key: "notifications", label: "알림 설정", icon: "bell", Section: NotificationSection },
    ],
  },
  {
    group: "내 정보",
    items: [
      { key: "situation", label: "내 상황 정보", icon: "userPen", Section: SituationSection },
      { key: "privacy", label: "개인정보 관리", icon: "shield", Section: PrivacySection },
      { key: "account", label: "계정 설정", icon: "key", Section: AccountSection },
      { key: "withdraw", label: "회원 탈퇴", icon: "userX", Section: WithdrawSection },
    ],
  },
];

const ALL_ITEMS = MENU.flatMap((g) => g.items);

// TODO(API) 공통: Base URL /api/v1, Authorization: Bearer {accessToken}
//   성공 응답 { data, meta } / 실패 응답 { error: { code, message, fieldErrors }, traceId }
//   error.message 는 그대로 화면에 보여줘도 됨. 401 TOKEN_EXPIRED → API-007 토큰 재발급 후 다시 요청
// TODO(API) 프로필 카드(user): API-112 GET /me/account, API-027 GET /me/segments
function MyPage() {
  const [params, setParams] = useSearchParams();
  const current = ALL_ITEMS.find((i) => i.key === params.get("tab")) ?? ALL_ITEMS[0];
  const { Section } = current;

  const go = (key) => {
    setParams(key === "home" ? {} : { tab: key });
    window.scrollTo({ top: 0 });
  };

  return (
    <SiteLayout>
      <div className="mp-root">
        <div className="mp-container">
          {/* 왼쪽 사이드바 */}
          <aside className="mp-side">
            <div className="mp-card mp-profile">
              <div className="mp-profile-top">
                {/* 성을 뺀 이름 첫 글자 (피그마: 이지원 → 지) */}
                <span className="mp-avatar">{user.name.slice(1, 2)}</span>
                <div>
                  <p className="mp-profile-name">{user.name}님</p>
                  <p className="mp-profile-email">{user.email}</p>
                </div>
              </div>
              <div className="mp-chips">
                {user.segments.map((s) => (
                  <span key={s} className="mp-chip">
                    {s}
                  </span>
                ))}
              </div>
              <button type="button" className="mp-btn mp-btn-outline mp-btn-block" onClick={() => go("situation")}>
                <Icon name="pencil" size={14} />내 상황 정보 수정
              </button>
            </div>

            <nav className="mp-card mp-nav" aria-label="마이페이지 메뉴">
              {MENU.map((g) => (
                <div key={g.group} className="mp-nav-group">
                  <p className="mp-nav-label">{g.group}</p>
                  {g.items.map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      className={`mp-nav-item ${item.key === current.key ? "is-active" : ""}`}
                      aria-current={item.key === current.key ? "page" : undefined}
                      onClick={() => go(item.key)}
                    >
                      <Icon name={item.icon} size={17} />
                      {item.label}
                    </button>
                  ))}
                </div>
              ))}
            </nav>
          </aside>

          {/* 오른쪽 본문 (main 태그는 SiteLayout에 있음) */}
          <div className="mp-main">
            <Section go={go} />
          </div>
        </div>
      </div>
    </SiteLayout>
  );
}

export default MyPage;
