// M05 서류 체크리스트 (DOC-01) — 서류 사전 검토(DOC-02)는 따로 있는 화면으로 이동
import { useState } from "react";
import { Link } from "react-router-dom";
import Icon from "../components/Icon.jsx";
import { PageHeader, DdayBadge, LoadView, ActionError } from "../components/ui.jsx";
import { USE_API, checkDocument, loadDocuments, useLoad } from "../api.js";
import { documentGroups } from "../mockData.js";
import { toggleDoc as toggleNationalDoc, useNationalScholarship } from "../../../application/nationalScholarship.js";

// 같은 서류가 여러 정책에 있을 수 있어서 정책까지 묶어 구분해요
const savingKey = (groupId, docId) => `${groupId}:${docId}`;

function DocumentSection() {
  const [filter, setFilter] = useState("all");
  const loaded = useLoad(loadDocuments, documentGroups);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState([]); // 저장 중인 서류 (savingKey)
  // 국가장학금 체크 상태는 정책 상세 화면과 같이 써요
  const national = useNationalScholarship();
  const groups = (loaded.data ?? []).map((g) =>
    g.id !== "national" ? g : { ...g, docs: g.docs.map((d) => ({ ...d, done: national.docs[d.id] })) },
  );

  const toggleDoc = async (groupId, docId, done) => {
    if (groupId === "national") {
      toggleNationalDoc(docId);
      return;
    }
    const key = savingKey(groupId, docId);
    if (saving.includes(key)) return;
    setError("");
    if (USE_API) {
      setSaving((prev) => [...prev, key]);
      try {
        await checkDocument(groupId, docId, done);
      } catch (e) {
        setError(e.message);
        return;
      } finally {
        setSaving((prev) => prev.filter((x) => x !== key));
      }
    }
    loaded.setData((prev) =>
      prev.map((g) =>
        g.id !== groupId ? g : { ...g, docs: g.docs.map((d) => (d.id === docId ? { ...d, done } : d)) },
      ),
    );
  };

  const visible = filter === "all" ? groups : groups.filter((g) => g.id === filter);

  const header = (
    <PageHeader
      title="서류 체크리스트"
      crumb="서류 체크리스트"
      desc="정책별로 필요한 서류와 발급처를 확인하고 준비 상태를 체크해요."
      action={
        <Link to="/documents/review" className="mp-btn mp-btn-gray">
          <Icon name="scan" size={15} />
          서류 사전 검토
        </Link>
      }
    />
  );
  if (loaded.status !== "ready") {
    return (
      <>
        {header}
        <LoadView {...loaded} />
      </>
    );
  }

  return (
    <>
      {header}
      <ActionError message={error} />

      <div className="mp-pills">
        {[{ id: "all", tab: "전체" }, ...groups].map((g) => (
          <button
            key={g.id}
            type="button"
            className={`mp-pill ${filter === g.id ? "is-active" : ""}`}
            onClick={() => setFilter(g.id)}
          >
            {g.tab}
          </button>
        ))}
      </div>

      <div className="mp-stack">
        {visible.map((g) => {
          // 기관이 확인하거나 내 상황에 필요 없는 서류는 준비율에서 빼요
          const counted = g.docs.filter((d) => d.counted !== false);
          const doneCount = counted.filter((d) => d.done).length;
          const percent = counted.length === 0 ? 100 : Math.round((doneCount / counted.length) * 100);
          return (
            <section key={g.id} className="mp-card">
              <header className="mp-doc-head">
                <div>
                  <h2 className="mp-card-title">
                    {g.name} {g.dday && <DdayBadge value={g.dday} urgent={g.urgent} />}
                  </h2>
                  <p className="mp-row-sub">{percent}% 준비</p>
                </div>
                <div className="mp-progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
                  <span style={{ width: `${percent}%` }} />
                </div>
              </header>

              <ul className="mp-list">
                {g.docs.map((d) => (
                  <li key={d.id} className={`mp-list-row mp-doc ${d.done ? "is-done" : ""}`}>
                    <input
                      type="checkbox"
                      className="mp-checkbox"
                      checked={d.done}
                      // disabled로 막으면 키보드 초점이 사라져서, 저장 중 클릭은 toggleDoc에서 무시해요
                      aria-disabled={saving.includes(savingKey(g.id, d.id))}
                      onChange={(e) => toggleDoc(g.id, d.id, e.target.checked)}
                      aria-label={`${d.name} 준비 완료`}
                    />
                    <div className="mp-grow">
                      <p className="mp-row-title">
                        <span className="mp-doc-name">{d.name}</span>
                        <span className={`mp-tag ${d.type === "필수" ? "mp-tone-blue" : "mp-tone-orange"}`}>{d.type}</span>
                      </p>
                      <p className="mp-row-sub">{d.desc}</p>
                    </div>
                    <p className="mp-doc-issuer">
                      {d.issuer && (
                        <>
                          <span>발급처</span> {d.issuer}
                        </>
                      )}
                    </p>
                    <div className="mp-doc-state">
                      {saving.includes(savingKey(g.id, d.id)) ? (
                        <span className="mp-muted" role="status">
                          저장 중…
                        </span>
                      ) : d.done ? (
                        <span className="mp-text-green">준비 완료</span>
                      ) : d.issueUrl ? (
                        <a className="mp-link mp-inline-icon" href={d.issueUrl} target="_blank" rel="noreferrer">
                          발급하기 <Icon name="external" size={13} />
                        </a>
                      ) : (
                        !USE_API && (
                          <a className="mp-link mp-inline-icon" href="#" onClick={(e) => e.preventDefault()}>
                            발급하기 <Icon name="external" size={13} />
                          </a>
                        )
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {visible.length === 0 && <div className="mp-card mp-empty">아직 준비 중인 서류가 없어요.</div>}
      </div>
    </>
  );
}

export default DocumentSection;
