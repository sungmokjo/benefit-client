// M07 개인정보 관리 (PRF-02 열람·내보내기·삭제, ONB-02 동의 관리)
import { useState } from "react";
import { PageHeader, Card, Toggle, IconBubble, LoadView, ActionError } from "../components/ui.jsx";
import { USE_API, loadConsents, saveConsent, useLoad } from "../api.js";
import { consents as mockConsents, privacyLogs } from "../mockData.js";

// TODO(API) 열람하기: API-022 GET /api/v1/me/privacy
// TODO(API) 파일 요청: API-023 POST /api/v1/me/privacy/exports (202 + exportId) → API-024 GET /api/v1/me/privacy/exports/{exportId} 로 상태 확인·다운로드
// TODO(API) 항목별 삭제: API-025 DELETE /api/v1/me/profile/items/{itemKey}
// TODO(API) 처리 정지 요청: POST /api/v1/me/privacy/suspension-requests { content }(1000자 이하)
//   내 요청 목록: GET /api/v1/me/privacy/suspension-requests
//     항목 { requestId, content, status: RECEIVED(접수)|COMPLETED(처리 완료)|REJECTED(거절), result, createdAt, dueAt(접수 후 10일), processedAt }
//   처리 중인 요청이 있는데 또 보내면 409 SUSPENSION_REQUEST_IN_PROGRESS → error.message 표시
const ACTIONS = [
  { icon: "eye", tone: "gray", title: "내 정보 열람", desc: "저장된 개인정보와 판정 기록을 한 화면에서 확인해요", button: "열람하기" },
  { icon: "download", tone: "gray", title: "내보내기", desc: "내 정보를 JSON·CSV 파일로 내려받아요", button: "파일 요청" },
  { icon: "eraser", tone: "gray", title: "항목별 삭제", desc: "소득·재산 같은 항목만 골라 지워요", button: "삭제할 항목 선택" },
  { icon: "ban", tone: "gray", title: "처리 정지 요청", desc: "판정에 내 정보를 쓰지 않도록 멈춰요", button: "요청하기", danger: true },
];

function PrivacySection({ go }) {
  const consents = useLoad(loadConsents, mockConsents);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const setConsent = async (consent, on) => {
    // 민감정보 동의를 철회하면 서버가 입력해 둔 항목을 바로 파기해서 되돌릴 수 없어요
    if (
      USE_API &&
      consent.id === "SENSITIVE" &&
      !on &&
      !window.confirm("동의를 철회하면 입력한 장애 등 민감정보가 바로 삭제되고 되돌릴 수 없어요. 철회할까요?")
    ) {
      return;
    }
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
        {ACTIONS.map((a) => (
          <div key={a.title} className="mp-card mp-action-card">
            <IconBubble name={a.icon} tone={a.tone} size={38} />
            <p className="mp-action-title">{a.title}</p>
            <p className="mp-row-sub mp-grow">{a.desc}</p>
            <button type="button" className={`mp-btn mp-btn-block ${a.danger ? "mp-btn-danger-outline" : "mp-btn-outline"}`}>
              {a.button}
            </button>
          </div>
        ))}
      </div>

      <ActionError message={error} />
      {consents.status !== "ready" && <LoadView {...consents} />}
      {consents.status === "ready" && (
        <Card title="동의 관리">
          <ul className="mp-list">
            {consents.data.map((c) => (
              <li key={c.id} className="mp-list-row">
                <div className="mp-grow">
                  <p className="mp-row-title">
                    {c.title}
                    <span className={`mp-tag ${c.required ? "mp-tone-blue" : "mp-tone-gray"}`}>{c.type}</span>
                  </p>
                  <p className="mp-row-sub">{c.desc}</p>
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
