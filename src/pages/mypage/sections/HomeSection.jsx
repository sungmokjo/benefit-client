// M01 마이페이지 홈 — 다음에 할 일 / 관심 정책 미리보기 / 최근 판정이 바뀐 정책
import Icon from "../components/Icon.jsx";
import { PageHeader, StatusBadge, DdayBadge } from "../components/ui.jsx";
import { todos as baseTodos, nationalDocsTodo, judgeChanges, interestPolicies } from "../mockData.js";
import { getProgress, useNationalScholarship } from "../../../application/nationalScholarship.js";

const CHANGE_STYLE = {
  match: { icon: "check", tone: "green" },
  unmatch: { icon: "x", tone: "red" },
};

// TODO(API) 화면 전체 데이터(다음에 할 일·관심 정책 미리보기·판정 변화): API-059 GET /api/v1/me/dashboard
function HomeSection({ go }) {
  // 홈 미리보기에 보여줄 관심 정책 3개 (서버 연결 시 '홈 노출' 기준으로 교체)
  const topInterest = interestPolicies.filter((p) => [2, 4, 5].includes(p.id));

  // 국가장학금 할 일은 신청 상태를 따라 바뀌어요: 신청 전 → 남은 서류 → (다 챙기면) 없음
  const { phase, missing } = getProgress(useNationalScholarship());
  const todos = baseTodos.flatMap((t) => {
    if (!t.national || phase === "before") return [t];
    if (phase !== "docs") return [];
    return [{ ...nationalDocsTodo, desc: `${nationalDocsTodo.desc} · ${missing.join(", ")}` }];
  });

  return (
    <>
      <PageHeader title="마이페이지" desc="할 일과 관심 정책을 한곳에서 확인해요." />

      {/* 다음에 할 일 */}
      <section className="mp-home-block">
        <h2 className="mp-home-title">다음에 할 일 {todos.length}가지</h2>
        <ul className="mp-card mp-home-list">
          {todos.map((t) => (
            <li key={t.id} className="mp-home-row">
              {/* 피그마 v8.1: 시점 배지는 제목 오른쪽 칸에, 시점이 없는 할 일은 비워 둠 */}
              <div className="mp-home-todo-text">
                <p className="mp-row-title">{t.title}</p>
                <p className="mp-row-sub">{t.desc}</p>
              </div>
              <span className="mp-home-todo-badge">
                {t.badge && <span className={`mp-home-badge mp-tone-${t.tone}`}>{t.badge}</span>}
              </span>
              <button
                type="button"
                className={`mp-btn mp-btn-sm mp-home-action ${t.primary ? "mp-btn-primary" : "mp-btn-outline"}`}
                onClick={() => go(t.to)}
              >
                {t.action}
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* 관심 정책 미리보기 */}
      <section className="mp-home-block">
        <div className="mp-home-head">
          <h2 className="mp-home-title">
            관심 정책 <small>{interestPolicies.length}개 · 마감 가까운 순</small>
          </h2>
          <button type="button" className="mp-link-muted" onClick={() => go("interest")}>
            전체 보기 <Icon name="chevronRight" size={14} />
          </button>
        </div>
        <ul className="mp-card mp-home-list">
          {topInterest.map((p) => (
            <li key={p.id} className="mp-home-row mp-home-row-tight">
              <span className="mp-home-dday">
                <DdayBadge value={p.dday} urgent={p.urgent} />
              </span>
              <p className="mp-row-title mp-grow">{p.name}</p>
              <StatusBadge status={p.status} />
            </li>
          ))}
        </ul>
      </section>

      {/* 최근 판정이 바뀐 정책 */}
      <section className="mp-home-block">
        <h2 className="mp-home-title">최근 판정이 바뀐 정책</h2>
        <ul className="mp-card mp-home-list">
          {judgeChanges.map((c) => {
            const style = CHANGE_STYLE[c.type];
            return (
              <li key={c.id} className="mp-home-row">
                <span className={`mp-home-mark mp-tone-${style.tone}`}>
                  <Icon name={style.icon} size={12} strokeWidth={2.6} />
                </span>
                <div className="mp-grow">
                  <p className="mp-row-title">{c.title}</p>
                  <p className="mp-row-sub">{c.desc}</p>
                </div>
                {/* TODO: 정책 상세 화면 주소가 정해지면 해당 정책으로 이동 */}
                <button type="button" className="mp-link" onClick={() => go("interest")}>
                  보기
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

export default HomeSection;
