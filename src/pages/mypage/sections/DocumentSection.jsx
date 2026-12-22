// M05 서류 체크리스트 (DOC-01) — 서류 사전 검토(DOC-02)는 3단계 기능이라 버튼만 둠
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader, DdayBadge } from "../components/ui.jsx";
import { documentGroups } from "../mockData.js";
import { toggleDoc as toggleNationalDoc, useNationalScholarship } from "../../../application/nationalScholarship.js";

// TODO(API) 서류 준비 현황(정책별 묶음): API-044 GET /api/v1/me/documents  (구분 enum: REQUIRED 필수 / OPTIONAL 선택 / CONDITIONAL 조건부)
function DocumentSection() {
  const [filter, setFilter] = useState("all");
  const [localGroups, setGroups] = useState(documentGroups);
  // 국가장학금 체크 상태는 정책 상세 화면과 같이 써요
  const national = useNationalScholarship();
  const groups = localGroups.map((g) =>
    g.id !== "national" ? g : { ...g, docs: g.docs.map((d) => ({ ...d, done: national.docs[d.id] })) },
  );

  // TODO(API) 체크: API-043 PUT /api/v1/me/policies/{policyId}/documents/{documentId}
  const toggleDoc = (groupId, docId) => {
    if (groupId === "national") {
      toggleNationalDoc(docId);
      return;
    }
    setGroups((prev) =>
      prev.map((g) =>
        g.id !== groupId ? g : { ...g, docs: g.docs.map((d) => (d.id === docId ? { ...d, done: !d.done } : d)) },
      ),
    );
  };

  const visible = filter === "all" ? groups : groups.filter((g) => g.id === filter);

  return (
    <>
      <PageHeader
        title="서류 체크리스트"
        crumb="서류 체크리스트"
        desc="정책별로 필요한 서류와 발급처를 확인하고 준비 상태를 체크해요."
        action={
          <button type="button" className="mp-btn mp-btn-gray">
            <Icon name="scan" size={15} />
            서류 사전 검토
          </button>
        }
      />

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
          const doneCount = g.docs.filter((d) => d.done).length;
          const percent = Math.round((doneCount / g.docs.length) * 100);
          return (
            <section key={g.id} className="mp-card">
              <header className="mp-doc-head">
                <div>
                  <h2 className="mp-card-title">
                    {g.name} <DdayBadge value={g.dday} urgent={g.urgent} />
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
                      onChange={() => toggleDoc(g.id, d.id)}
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
                      <span>발급처</span> {d.issuer}
                    </p>
                    <div className="mp-doc-state">
                      {d.done ? (
                        <span className="mp-text-green">준비 완료</span>
                      ) : (
                        <a className="mp-link mp-inline-icon" href="#" onClick={(e) => e.preventDefault()}>
                          발급하기 <Icon name="external" size={13} />
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}

export default DocumentSection;
