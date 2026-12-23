// M04 신청 현황 (MY-01: 준비 중 → 신청 완료 → 심사 중 → 선정 → 지급 완료)
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader, LoadView, ActionError } from "../components/ui.jsx";
import { USE_API, loadApplications, updateApplication, useLoad, usePolicyNames } from "../api.js";
import { applications, APPLY_STEPS } from "../mockData.js";
import { getProgress, setStep, useNationalScholarship } from "../../../application/nationalScholarship.js";

const TABS = [
  { key: "progress", label: "진행 중" },
  { key: "done", label: "완료" },
  { key: "rejected", label: "미선정" },
];

// 단계에 맞는 묶음(탭)
function groupOf(step, rejected) {
  if (rejected) return "rejected";
  return step === APPLY_STEPS.length - 1 ? "done" : "progress";
}

// 저장된 국가장학금 상태를 목록 한 줄에 필요한 값으로 바꿔요
function nationalItem(state) {
  const { phase, missing } = getProgress(state);
  const text = {
    before: { memo: "아직 신청 전이에요", next: "1.7(목) 18시까지 한국장학재단에서 신청", to: null },
    docs: { memo: "신청 완료로 기록했어요", next: `1.14(목) 18시까지 ${missing.join(", ")}`, to: "documents" },
    waiting: { memo: "필요한 서류를 모두 체크했어요", next: null, to: null },
    finished: { memo: "심사 결과를 기록했어요", next: null, to: null },
  }[phase];
  return { ...text, step: state.step, group: groupOf(state.step, state.rejected) };
}

// 서버가 이름을 주지 않은 정책. name: 아직 찾는 중이면 undefined, 찾지 못했으면 null
function policyNameText(name, policyId) {
  if (name === undefined) return "정책 이름을 불러오는 중…";
  return name ?? `정책 이름을 불러오지 못했어요 (번호 ${policyId})`;
}

function Stepper({ step }) {
  return (
    <ol className="mp-stepper">
      {APPLY_STEPS.map((label, i) => {
        const state = i < step ? "done" : i === step ? "current" : "todo";
        return (
          <li key={label} className={`mp-step-item is-${state}`}>
            <span className="mp-step-dot">{state === "done" && <Icon name="check" size={12} strokeWidth={3} />}</span>
            <span className="mp-step-label">{label}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ApplicationSection({ go }) {
  const [tab, setTab] = useState("progress");
  const loaded = useLoad(loadApplications, applications);
  const [error, setError] = useState("");
  const localItems = loaded.data ?? [];
  const names = usePolicyNames(localItems);
  const national = useNationalScholarship();
  const items = localItems.map((a) => (a.national ? { ...a, ...nationalItem(national) } : a));
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState([]); // 저장 중인 신청 id

  const visible = items.filter((a) => a.group === tab);
  const count = (key) => items.filter((a) => a.group === key).length;

  // value: 단계 번호(0~4) 또는 "rejected"(미선정). 예시 데이터의 미선정은 멈춘 단계를 그대로 보여줘요.
  const changeStep = async (id, value) => {
    setEditing(null);
    if (USE_API) {
      setError("");
      setSaving((prev) => [...prev, id]);
      try {
        const updated = await updateApplication(id, value);
        loaded.setData((prev) => prev.map((a) => (a.id === id ? updated : a)));
      } catch (e) {
        setError(e.message);
      } finally {
        setSaving((prev) => prev.filter((x) => x !== id));
      }
      return;
    }
    if (localItems.find((a) => a.id === id)?.national) {
      setStep(value);
      return;
    }
    loaded.setData((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        if (value === "rejected") return { ...a, group: "rejected" };
        const step = Number(value);
        return { ...a, step, group: groupOf(step, false) };
      }),
    );
  };

  const header = (
    <PageHeader title="신청 현황" crumb="신청 현황" desc="신청한 정책의 진행 상태를 기록하고 다음 할 일을 확인해요." />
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

      <div className="mp-tabs" role="tablist">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            className={`mp-tab ${tab === t.key ? "is-active" : ""}`}
            onClick={() => setTab(t.key)}
          >
            {t.label} <span>{count(t.key)}</span>
          </button>
        ))}
      </div>

      <div className="mp-stack">
        {visible.map((a) => (
          <div key={a.id} className="mp-card mp-apply">
            <div className="mp-apply-top">
              <div>
                {a.org && <p className="mp-row-sub">{a.org}</p>}
                <p className="mp-apply-name">{a.name || policyNameText(names[a.policyId], a.policyId)}</p>
              </div>
              <Stepper step={a.step} />
            </div>
            <div className="mp-apply-bottom">
              <span className="mp-inline-icon mp-muted">
                <Icon name="file" size={14} />
                {a.memo}
              </span>
              <div className="mp-apply-actions">
                {a.next && (
                  <span className="mp-inline-icon mp-link">
                    <span className="mp-dot-alert" aria-hidden="true">
                      !
                    </span>
                    {a.to ? (
                      <button type="button" className="mp-link" onClick={() => go(a.to)}>
                        {a.next}
                      </button>
                    ) : (
                      a.next
                    )}
                  </span>
                )}
                {editing === a.id ? (
                  <select
                    className="mp-select"
                    value={a.group === "rejected" ? "rejected" : a.step}
                    onChange={(e) => changeStep(a.id, e.target.value)}
                    onBlur={() => setEditing(null)}
                    autoFocus
                    aria-label="진행 상태 선택"
                  >
                    {APPLY_STEPS.map((s, i) => (
                      <option key={s} value={i}>
                        {s}
                      </option>
                    ))}
                    <option value="rejected">미선정</option>
                  </select>
                ) : (
                  <button
                    type="button"
                    className="mp-btn mp-btn-outline mp-btn-sm"
                    disabled={saving.includes(a.id)}
                    onClick={() => setEditing(a.id)}
                  >
                    {saving.includes(a.id) ? "저장 중…" : "상태 변경"}
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
        {visible.length === 0 && <div className="mp-card mp-empty">해당하는 신청 기록이 없어요.</div>}
      </div>

      <p className="mp-footnote">신청 상태는 직접 기록하는 메모예요. 실제 진행 상황은 각 기관에서 확인해 주세요.</p>
    </>
  );
}

export default ApplicationSection;
