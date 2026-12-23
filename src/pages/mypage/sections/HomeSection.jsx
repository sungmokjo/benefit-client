// M01 마이페이지 홈 — 다음에 할 일 / 관심 정책 미리보기 / 최근 판정이 바뀐 정책
import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { PageHeader, StatusBadge, DdayBadge, LoadView, PartialError } from "../components/ui.jsx";
import { USE_API, loadHome, useLoad } from "../api.js";
import { todos as baseTodos, nationalDocsTodo, judgeChanges, interestPolicies } from "../mockData.js";
import { getProgress, useNationalScholarship } from "../../../application/nationalScholarship.js";

const CHANGE_STYLE = {
  match: { icon: "check", tone: "green" },
  unmatch: { icon: "x", tone: "red" },
};

// 정책 상세가 맨 위부터 보이게 해요. 새 탭으로 열 때는 이 화면을 그대로 둬요
const scrollTop = (e) => {
  if (!e.ctrlKey && !e.metaKey && !e.shiftKey) window.scrollTo(0, 0);
};

// 예시 데이터에서 홈에 미리 보여 줄 정책 (피그마)
const MOCK_PREVIEW_IDS = ["national-scholarship-1", "seoul-youth-rent", "k-pass"];
const MOCK_HOME = { todos: baseTodos, favorites: interestPolicies, changes: judgeChanges };

function HomeSection({ go }) {
  const home = useLoad(loadHome, MOCK_HOME);
  // 국가장학금 할 일은 신청 상태를 따라 바뀌어요: 신청 전 → 남은 서류 → (다 챙기면) 없음
  const { phase, missing } = getProgress(useNationalScholarship());
  const todos = (home.data?.todos ?? []).flatMap((t) => {
    if (!t.national || phase === "before") return [t];
    if (phase !== "docs") return [];
    return [{ ...nationalDocsTodo, desc: `${nationalDocsTodo.desc} · ${missing.join(", ")}` }];
  });

  const header = <PageHeader title="마이페이지" desc="할 일과 관심 정책을 한곳에서 확인해요." />;
  if (home.status !== "ready") {
    return (
      <>
        {header}
        <LoadView {...home} />
      </>
    );
  }

  // 미리보기 3개: 서버 목록은 마감 가까운 순이라 앞에서부터, 예시 데이터는 피그마에 나온 정책
  const { todosFailed, changes } = home.data;
  const favorites = home.data.favorites ?? [];
  const favoritesFailed = home.data.favorites === null;
  const topInterest = USE_API ? favorites.slice(0, 3) : favorites.filter((p) => MOCK_PREVIEW_IDS.includes(p.id));

  return (
    <>
      {header}

      {/* 다음에 할 일 */}
      <section className="mp-home-block">
        <h2 className="mp-home-title">다음에 할 일 {todos.length}가지</h2>
        {todosFailed && <PartialError message="할 일 일부를 불러오지 못했어요." reload={home.reload} />}
        <ul className="mp-card mp-home-list">
          {todos.map((t) => {
            const actionClass = `mp-btn mp-btn-sm mp-home-action ${t.primary ? "mp-btn-primary" : "mp-btn-outline"}`;
            return (
              <li key={t.id} className="mp-home-row">
                {/* 피그마 v8.1: 시점 배지는 제목 오른쪽 칸에, 시점이 없는 할 일은 비워 둠 */}
                <div className="mp-home-todo-text">
                  <p className="mp-row-title">{t.title}</p>
                  <p className="mp-row-sub">{t.desc}</p>
                </div>
                <span className="mp-home-todo-badge">
                  {t.badge && <span className={`mp-home-badge mp-tone-${t.tone}`}>{t.badge}</span>}
                </span>
                {/* href: 마이페이지 밖의 화면으로 가는 할 일 */}
                {t.href ? (
                  <Link to={t.href} className={actionClass} onClick={scrollTop}>
                    {t.action}
                  </Link>
                ) : (
                  <button type="button" className={actionClass} onClick={() => go(t.to)}>
                    {t.action}
                  </button>
                )}
              </li>
            );
          })}
          {todos.length === 0 && <li className="mp-empty">{todosFailed ? "할 일을 확인하지 못했어요." : "지금 할 일이 없어요."}</li>}
        </ul>
      </section>

      {/* 관심 정책 미리보기 */}
      <section className="mp-home-block">
        <div className="mp-home-head">
          <h2 className="mp-home-title">
            관심 정책 {!favoritesFailed && <small>{favorites.length}개 · 마감 가까운 순</small>}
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
              <StatusBadge status={p.status} label={p.statusLabel} />
            </li>
          ))}
          {favoritesFailed && (
            <li className="mp-empty">
              <PartialError message="관심 정책을 불러오지 못했어요." reload={home.reload} />
            </li>
          )}
          {!favoritesFailed && topInterest.length === 0 && <li className="mp-empty">아직 저장한 관심 정책이 없어요.</li>}
        </ul>
      </section>

      {/* 최근 판정이 바뀐 정책 */}
      <section className="mp-home-block">
        <h2 className="mp-home-title">최근 판정이 바뀐 정책</h2>
        <ul className="mp-card mp-home-list">
          {(changes ?? []).map((c) => {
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
                {/* 예시 데이터에는 정책 번호가 없어서 관심 정책으로 가요 */}
                {c.policyId ? (
                  <Link
                    to={`/benefits/${c.policyId}`}
                    className="mp-link"
                    aria-label={`${c.title} 보기`}
                    onClick={scrollTop}
                  >
                    보기
                  </Link>
                ) : (
                  <button type="button" className="mp-link" onClick={() => go("interest")}>
                    보기
                  </button>
                )}
              </li>
            );
          })}
          {changes === null && (
            <li className="mp-empty">
              <PartialError message="판정이 바뀐 정책을 불러오지 못했어요." reload={home.reload} />
            </li>
          )}
          {changes?.length === 0 && <li className="mp-empty">최근 30일 동안 새로 맞거나 맞지 않게 된 정책이 없어요.</li>}
        </ul>
      </section>
    </>
  );
}

export default HomeSection;
