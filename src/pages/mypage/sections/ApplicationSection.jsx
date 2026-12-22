// M04 신청 현황 (MY-01: 준비 중 → 신청 완료 → 심사 중 → 선정 → 지급 완료)
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader } from "../components/ui.jsx";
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

// TODO(API) 목록: API-060 GET /api/v1/me/applications
//   진행 단계는 서버 enum ApplicationStatus: PREPARING · APPLIED · UNDER_REVIEW · SELECTED · NOT_SELECTED(미선정 탭) · PAID
function ApplicationSection({ go }) {
  const [tab, setTab] = useState("progress");
  const [localItems, setItems] = useState(applications);
  const national = useNationalScholarship();
  const items = localItems.map((a) => (a.national ? { ...a, ...nationalItem(national) } : a));
  const [editing, setEditing] = useState(null);

  const visible = items.filter((a) => a.group === tab);
  const count = (key) => items.filter((a) => a.group === key).length;

  // TODO(API) 상태 변경: API-062 PATCH /api/v1/me/applications/{applicationId} { status }
  // value: 단계 번호(0~4) 또는 "rejected"(미선정 → 서버 NOT_SELECTED). 미선정은 멈춘 단계를 그대로 보여줘요.
  const changeStep = (id, value) => {
    setEditing(null);
    if (localItems.find((a) => a.id === id)?.national) {
      setStep(value);
      return;
    }
    setItems((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        if (value === "rejected") return { ...a, group: "rejected" };
        const step = Number(value);
        return { ...a, step, group: groupOf(step, false) };
      }),
    );
  };

  return (
    <>
      <PageHeader title="신청 현황" crumb="신청 현황" desc="신청한 정책의 진행 상태를 기록하고 다음 할 일을 확인해요." />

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
                <p className="mp-row-sub">{a.org}</p>
                <p className="mp-apply-name">{a.name}</p>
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
                  <button type="button" className="mp-btn mp-btn-outline mp-btn-sm" onClick={() => setEditing(a.id)}>
                    상태 변경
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
