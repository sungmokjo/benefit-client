// M01 마이페이지 홈
import Icon from "../components/Icon.jsx";
import { PageHeader, Card, StatusBadge, DdayBadge, IconBubble } from "../components/ui.jsx";
import { summary, todos, judgeChanges, interestPolicies } from "../mockData.js";

// TODO(API) 화면 전체 데이터(summary·todos·관심 정책 미리보기·판정 변화): API-059 GET /api/v1/me/dashboard
function HomeSection({ go }) {
  // 홈 미리보기에 보여줄 관심 정책 3개 (서버 연결 시 '홈 노출' 기준으로 교체)
  const topInterest = interestPolicies.filter((p) => [2, 4, 5].includes(p.id));

  return (
    <>
      <PageHeader title="마이페이지" />

      {/* 요약 숫자 4개 */}
      <div className="mp-stat-grid">
        {summary.map((s) => (
          <div key={s.key} className="mp-card mp-stat">
            <div className="mp-stat-head">
              <IconBubble name={s.icon} tone={s.tone} size={30} />
              <span>{s.label}</span>
            </div>
            <p className="mp-stat-value">
              {s.value}
              <small>{s.unit}</small>
            </p>
          </div>
        ))}
      </div>

      {/* 다음에 할 일 */}
      <Card
        title={
          <>
            다음에 할 일 <span className="mp-count">{todos.length}</span>
          </>
        }
      >
        <ul className="mp-list">
          {todos.map((t) => (
            <li key={t.id} className="mp-list-row">
              <IconBubble name={t.icon} tone={t.tone} />
              <div className="mp-grow">
                <p className="mp-row-title">{t.title}</p>
                <p className="mp-row-sub">{t.desc}</p>
              </div>
              <button type="button" className="mp-btn mp-btn-outline mp-btn-sm" onClick={() => go(t.to)}>
                {t.action}
              </button>
            </li>
          ))}
        </ul>
      </Card>

      <div className="mp-split">
        {/* 관심 정책 미리보기 */}
        <Card
          title="관심 정책"
          extra={
            <button type="button" className="mp-link-muted" onClick={() => go("interest")}>
              전체보기 <Icon name="chevronRight" size={14} />
            </button>
          }
        >
          <ul className="mp-list">
            {topInterest.map((p) => (
              <li key={p.id} className="mp-list-row mp-list-row-tight">
                <DdayBadge value={p.dday} urgent={p.urgent} />
                <p className="mp-row-title mp-grow">{p.name}</p>
                <StatusBadge status={p.status} />
              </li>
            ))}
          </ul>
        </Card>

        {/* 최근 판정 변화 */}
        <Card title="최근 판정 변화">
          <div className="mp-stack">
            {judgeChanges.map((c) => (
              <div key={c.id} className={`mp-notice mp-tone-${c.tone}`}>
                <Icon name={c.icon} size={18} />
                <div>
                  <p className="mp-notice-title">{c.title}</p>
                  <p className="mp-notice-desc">{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export default HomeSection;
