// M07 개인정보 관리 (PRF-02 열람·내보내기·삭제, ONB-02 동의 관리)
import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Card, Toggle, IconBubble, LoadView, ActionError } from "../components/ui.jsx";
import { USE_API, loadConsents, loadSuspensions, saveConsent, useLoad } from "../api.js";
import { DeletePanel, ExportPanel, SuspendPanel, ViewPanel } from "./PrivacyPanels.jsx";
import { consents as mockConsents, privacyLogs, suspensionRequests } from "../mockData.js";

const ACTIONS = [
  { key: "view", icon: "eye", tone: "gray", title: "내 정보 열람", desc: "어떤 정보를 왜, 언제까지 보관하는지 확인해요", button: "열람하기" },
  { key: "export", icon: "download", tone: "gray", title: "내보내기", desc: "내 정보를 JSON·CSV 파일로 내려받아요", button: "파일 요청" },
  { key: "delete", icon: "eraser", tone: "gray", title: "항목별 삭제", desc: "소득·재산 같은 항목만 골라 지워요", button: "삭제할 항목 선택" },
  { key: "suspend", icon: "ban", tone: "gray", title: "처리 정지 요청", desc: "판정에 내 정보를 쓰지 않도록 요청해요", button: "요청하기", danger: true },
];
// 처리가 정지된 동안에는 처리 정지 요청 대신 보여줘요
const RESUME_ACTION = { title: "처리 정지 풀기", desc: "멈춘 맞춤 판정과 알림을 다시 시작해요", button: "정지 풀기", danger: false };
// 정지 중인지 아직 모를 때. 눌러서 펼치면 불러오는 중이거나 실패했다는 안내가 보여요
const CHECKING_ACTION = { title: "처리 정지", desc: "처리 정지 상태를 확인하고 있어요", button: "확인 중…", danger: false };
const CHECK_FAILED_ACTION = { title: "처리 정지", desc: "처리 정지 상태를 불러오지 못했어요", button: "다시 확인", danger: false };

// 철회하면 서버가 바로 지우는 것이 있는 동의 (benefit-server SensitiveAnswerWithdrawalHandler, DocumentReviewWithdrawalHandler)
const WITHDRAW_WARNING = {
  SENSITIVE:
    "동의를 철회하면 내 상황 정보에 입력한 장애·국가보훈·다문화·북한이탈 답과 건강 정보가 담긴 서류의 검토 결과가 바로 삭제되고 되돌릴 수 없어요. 철회할까요?",
  DOCUMENT_UPLOAD: "동의를 철회하면 지금까지 받은 서류 검토 결과가 모두 바로 삭제되고 되돌릴 수 없어요. 철회할까요?",
};

// 지금 적용 중인 약관 내용
function TermDetail({ term }) {
  const rows = [
    ["수집 항목", term.items?.join(", ")],
    ["목적", term.purpose],
    ["보유 기간", term.retention],
  ].filter(([, value]) => value);
  return (
    <details className="mp-term">
      <summary>약관 내용 보기</summary>
      <p>{term.summary}</p>
      {rows.map(([label, value]) => (
        <p key={label}>
          <b>{label}</b> {value}
        </p>
      ))}
      <p>버전 {term.version}</p>
    </details>
  );
}

function PrivacySection({ go }) {
  const consents = useLoad(loadConsents, mockConsents);
  const suspensions = useLoad(loadSuspensions, suspensionRequests);
  // 처리 정지 카드가 뒤늦게 끼어들면 동의 토글을 잘못 누를 수 있어서, 첫 조회가 끝난 뒤에 동의를 보여줘요
  const [suspensionsChecked, setSuspensionsChecked] = useState(false);
  if (!suspensionsChecked && suspensions.status !== "loading") setSuspensionsChecked(true);
  const suspended = suspensions.data?.some((r) => r.suspended) ?? false;
  const suspendAction =
    suspensions.status === "loading"
      ? CHECKING_ACTION
      : suspensions.status === "error"
        ? CHECK_FAILED_ACTION
        : suspended && RESUME_ACTION;
  const actions = ACTIONS.map((a) => (a.key === "suspend" ? { ...a, ...suspendAction } : a));
  const consentsReady = consents.status === "ready" && suspensionsChecked;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(null); // 펼친 버튼의 key
  const [exportJob, setExportJob] = useState(null);
  const buttons = useRef({});
  // 닫기 버튼이 사라지므로, 펼칠 때 눌렀던 버튼으로 포커스를 돌려줘요
  const close = () => {
    buttons.current[open]?.focus();
    setOpen(null);
  };

  const setConsent = async (consent, on) => {
    if (USE_API && !on && WITHDRAW_WARNING[consent.id] && !window.confirm(WITHDRAW_WARNING[consent.id])) return;
    setError("");
    setSaving(true);
    try {
      const next = USE_API
        ? await saveConsent(consent, on)
        : { ...consent, on, desc: on ? "2026.12.19 동의" : "동의하지 않음" };
      consents.setData((prev) => prev.map((c) => (c.id === consent.id ? next : c)));
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title="개인정보 관리" crumb="개인정보 관리" desc="내 정보를 열람·내보내기·삭제하고 동의를 관리해요." />

      <div className="mp-stat-grid">
        {actions.map((a) => (
          <div key={a.key} className="mp-card mp-action-card">
            <IconBubble name={a.icon} tone={a.tone} size={38} />
            <p className="mp-action-title">{a.title}</p>
            <p className="mp-row-sub mp-grow">{a.desc}</p>
            <button
              type="button"
              className={`mp-btn mp-btn-block ${a.danger ? "mp-btn-danger-outline" : "mp-btn-outline"}`}
              ref={(el) => {
                buttons.current[a.key] = el;
              }}
              aria-expanded={open === a.key}
              onClick={() => setOpen(open === a.key ? null : a.key)}
            >
              {a.button}
            </button>
          </div>
        ))}
      </div>

      {open === "view" && <ViewPanel onClose={close} go={go} />}
      {open === "export" && <ExportPanel onClose={close} job={exportJob} setJob={setExportJob} />}
      {open === "delete" && <DeletePanel onClose={close} />}
      <SuspendPanel
        requests={suspensions}
        suspended={suspended}
        open={open === "suspend"}
        onClose={close}
        onToggle={() => setOpen(open === "suspend" ? null : "suspend")}
      />

      <ActionError message={error} />
      {!consentsReady && <LoadView {...consents} status={consents.status === "error" ? "error" : "loading"} />}
      {consentsReady && (
        <Card title="동의 관리">
          {/* 필수 약관에 다시 동의하기 전에는 서버가 선택 동의 변경도 거절해요 */}
          {consents.data.some((c) => c.required && c.outdated) && (
            <p className="mp-partial-error">
              필수 약관이 바뀌었어요. 다시 동의해야 선택 동의도 바꿀 수 있어요.{" "}
              <Link to="/signup/terms" state={{ from: "/mypage?tab=privacy" }} className="mp-link">
                약관 다시 동의하기
              </Link>
            </p>
          )}
          <ul className="mp-list">
            {consents.data.map((c) => (
              <li key={c.id} className="mp-list-row">
                <div className="mp-grow">
                  <p className="mp-row-title">
                    {c.title}
                    <span className={`mp-tag ${c.required ? "mp-tone-blue" : "mp-tone-gray"}`}>{c.type}</span>
                    {c.outdated && <span className="mp-tag mp-tone-orange">약관 변경됨</span>}
                  </p>
                  <p className="mp-row-sub">{c.desc}</p>
                  {c.term && <TermDetail term={c.term} />}
                  {c.outdated && !c.required && (
                    <button type="button" className="mp-link" disabled={saving} onClick={() => setConsent(c, true)}>
                      바뀐 약관에 다시 동의
                    </button>
                  )}
                </div>
                {c.required ? (
                  <button type="button" className="mp-link-muted" onClick={() => go("withdraw")}>
                    철회하려면 탈퇴
                  </button>
                ) : (
                  <Toggle checked={c.on} disabled={saving} onChange={(on) => setConsent(c, on)} label={c.title} />
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {/* TODO(API) 처리 기록을 주는 API가 아직 없어서 서버 연결 시에는 숨겨요 */}
      {!USE_API && (
        <Card title="최근 처리 기록">
          <table className="mp-table mp-table-simple">
            <thead>
              <tr>
                <th>일시</th>
                <th>내용</th>
                <th>처리자</th>
              </tr>
            </thead>
            <tbody>
              {privacyLogs.map((l) => (
                <tr key={l.at}>
                  <td className="mp-nowrap">{l.at}</td>
                  <td>{l.what}</td>
                  <td>{l.who}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </>
  );
}

export default PrivacySection;
