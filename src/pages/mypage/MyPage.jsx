// 마이페이지 (피그마 05 마이페이지 M01~M09)
// 왼쪽: 프로필 카드 + 메뉴 / 오른쪽: 선택한 메뉴 화면
// 메뉴 전환은 주소 뒤 ?tab=... 으로 합니다. (예: /mypage?tab=interest)
// → App.jsx 라우터를 건드리지 않고 마이페이지 폴더 안에서만 동작하게 하려는 것
import { useSearchParams } from "react-router-dom";
import RequireAuth from "../../auth/RequireAuth.jsx";
import { useUser } from "../../auth/session.js";
import SiteLayout from "../../components/layout/SiteLayout.jsx";
import "./MyPage.css";

import Icon from "./components/Icon.jsx";
import { NEEDS_LOGIN, loadAccount, loadSegments, useLoad } from "./api.js";
import { user as mockUser } from "./mockData.js";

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

function MyPage() {
  const user = useUser();
  if (!NEEDS_LOGIN) return <MyPageContent />;
  // key: 다른 탭에서 계정을 바꾸면 새 계정의 데이터로 다시 불러와요
  return (
    <RequireAuth>
      <MyPageContent key={user?.userId} loginName={user?.name} />
    </RequireAuth>
  );
}

// loginName: 상단바에 나오는 이름(닉네임)과 같게 보여주려고 로그인 정보에서 받아요
function MyPageContent({ loginName }) {
  const [params, setParams] = useSearchParams();
  const current = ALL_ITEMS.find((i) => i.key === params.get("tab")) ?? ALL_ITEMS[0];
  const { Section } = current;

  // 프로필 카드: 불러오지 못해도 메뉴와 본문은 쓸 수 있게 이름 자리만 비워 둬요
  const account = useLoad(loadAccount, mockUser).data;
  const name = loginName ?? account?.name;
  // 이름은 성을 뺀 첫 글자(피그마: 이지원 → 지), 닉네임이나 기본 이름 "회원"은 성이 없으니 맨 앞 글자
  const initial = name && name === account?.name ? name.slice(1, 2) || name : (name ?? "회").slice(0, 1);
  const segments = useLoad(loadSegments, mockUser.segments).data ?? [];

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
                <span className="mp-avatar">{initial}</span>
                <div>
                  <p className="mp-profile-name">{name ? `${name}님` : "회원님"}</p>
                  {account?.email && <p className="mp-profile-email">{account.email}</p>}
                </div>
              </div>
              <div className="mp-chips">
                {segments.map((s) => (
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
