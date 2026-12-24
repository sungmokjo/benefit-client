// M07 개인정보 관리의 버튼 4개를 누르면 카드 아래에 펼쳐지는 내용 (PRF-02)
import { useCallback, useEffect, useRef, useState } from "react";
import { Card, LoadView, ActionError, PartialError } from "../components/ui.jsx";
import {
  USE_API,
  deletePrivacyItem,
  downloadExport,
  getExport,
  loadPrivacy,
  requestExport,
  requestSuspension,
  resumeProcessing,
  useLoad,
} from "../api.js";
import { privacyOverview } from "../mockData.js";

const POLL_MS = 2000;
const MAX_POLLS = 15; // 30초가 지나면 자동 확인을 멈추고 직접 확인하게 해요
const MAX_CONTENT = 1000;
const RESUME_WARNING =
  "맞춤 판정과 새 맞춤 정책 알림이 바로 다시 시작돼요. 다시 멈추려면 새로 요청하고 처리를 기다려야 해요. 처리 정지를 풀까요?";

// 위쪽 버튼으로 펼치면 제목으로 포커스를 옮겨서, 화면이 좁아도 내용이 바로 보이게 해요.
// onToggle을 주면 닫아도 사라지지 않고 제목과 tag만 남아요
function Panel({ title, tag, desc, open = true, onClose, onToggle, children }) {
  const ref = useRef(null);
  useEffect(() => {
    // 카드 안의 펼치기를 눌렀으면 포커스를 그 버튼에 그대로 둬요
    if (open && !ref.current.contains(document.activeElement)) ref.current.focus();
  }, [open]);
  const action = !onToggle ? "닫기" : open ? "접기" : "펼치기";
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-label={title}
      className={`mp-panel ${open ? "" : "mp-panel-collapsed"}`}
    >
      <Card
        title={
          <>
            {title}
            {!open && tag}
          </>
        }
        extra={
          <button
            type="button"
            className="mp-link-muted mp-nowrap"
            aria-label={`${title} ${action}`}
            aria-expanded={onToggle ? open : undefined}
            onClick={onToggle ?? onClose}
          >
            {action}
          </button>
        }
      >
        {open && desc && <p className="mp-row-sub">{desc}</p>}
        {open && children}
      </Card>
    </div>
  );
}

// 누른 버튼이 사라지는 동작 뒤에, 키보드 포커스를 결과 문구로 옮겨요
function useFocusMove() {
  const ref = useRef(null);
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count > 0) ref.current?.focus();
  }, [count]);
  const moveFocus = useCallback(() => setCount((n) => n + 1), []);
  return [ref, moveFocus];
}

// 내 정보 열람 (API-022). 서버는 값이 아니라 저장 여부와 목적·보관 기간을 줘요
export function ViewPanel({ onClose, go }) {
  const privacy = useLoad(loadPrivacy, privacyOverview);
  return (
    <Panel title="내 정보 열람" onClose={onClose}>
      {privacy.status !== "ready" ? (
        <LoadView {...privacy} />
      ) : (
        <>
          <ul className="mp-list">
            {privacy.data.items.map((item) => (
              <li key={item.itemKey} className="mp-list-row">
                <div className="mp-grow">
                  <p className="mp-row-title">
                    {item.label}
                    <span className={`mp-tag ${item.stored ? "mp-tone-blue" : "mp-tone-gray"}`}>
                      {item.stored ? "저장됨" : "저장 안 됨"}
                    </span>
                    {item.encrypted && <span className="mp-tag mp-tone-gray">암호화</span>}
                  </p>
                  <p className="mp-row-sub">
                    {item.purpose} · {item.retention}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <dl className="mp-kv">
            <div className="mp-kv-row">
              <dt>보관 중인 서류 검토</dt>
              <dd>{privacy.data.uploadedDocuments}건</dd>
            </div>
            <div className="mp-kv-row">
              <dt>제3자 제공</dt>
              <dd>{privacy.data.thirdPartyProvision}</dd>
            </div>
            <div className="mp-kv-row">
              <dt>AI 처리</dt>
              <dd>{privacy.data.aiProcessing.detail}</dd>
            </div>
          </dl>
          <button type="button" className="mp-link" onClick={() => go("situation")}>
            입력한 값은 내 상황 정보에서 보기
          </button>
        </>
      )}
    </Panel>
  );
}

// 내보내기 (API-023, API-024). job은 패널을 닫았다 열어도 남도록 바깥에서 들고 있어요
export function ExportPanel({ onClose, job, setJob }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [polls, setPolls] = useState(0);
  const [statusRef, moveFocus] = useFocusMove();
  const waiting = job?.status === "PROCESSING" && polls < MAX_POLLS;

  useEffect(() => {
    if (!waiting) return undefined;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const next = await getExport(job.exportId, controller.signal);
        if (controller.signal.aborted) return;
        setJob(next);
        setPolls((n) => n + 1);
      } catch (e) {
        if (controller.signal.aborted) return;
        setError(e.message);
        setPolls(MAX_POLLS);
      }
    }, POLL_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [waiting, polls, job?.exportId, setJob]);

  // 요청하는 동안 버튼을 disabled로 막으면 포커스가 사라져서, aria-disabled로 표시하고 여기서 막아요
  const run = async (task) => {
    if (busy) return;
    setError("");
    setBusy(true);
    try {
      await task();
    } catch (e) {
      setError(e.message);
      if (e.code === "EXPORT_EXPIRED") {
        setJob(null);
        moveFocus();
      }
    } finally {
      setBusy(false);
    }
  };

  const create = (format) =>
    run(async () => {
      if (!USE_API) throw new Error("예시 화면에서는 파일을 만들 수 없어요.");
      setJob(await requestExport(format));
      setPolls(0);
      moveFocus();
    });

  const download = () => run(() => downloadExport(job.exportId));

  return (
    <Panel title="내보내기" desc="파일에 소득 같은 민감한 정보가 들어 있어요. 여럿이 쓰는 기기에서는 받지 마세요." onClose={onClose}>
      <ActionError message={error} />
      <div ref={statusRef} tabIndex={-1} role="status" className="mp-panel-status">
        {waiting && <p className="mp-row-sub">파일을 만들고 있어요…</p>}
        {job?.status === "PROCESSING" && !waiting && <p className="mp-row-sub">아직 파일을 만들고 있어요. 잠시 후 확인해 주세요.</p>}
        {job?.status === "READY" && <p className="mp-row-sub">파일이 준비됐어요. {job.expiresAt}까지 받을 수 있어요.</p>}
        {job?.status === "FAILED" && <p className="mp-row-sub">파일을 만들지 못했어요. 다시 요청해 주세요.</p>}
      </div>
      <div className="mp-inline-actions">
        {job?.status === "READY" && (
          <button type="button" className="mp-btn mp-btn-primary" aria-disabled={busy} onClick={download}>
            내려받기
          </button>
        )}
        {job?.status === "PROCESSING" && !waiting && (
          <button
            type="button"
            className="mp-btn mp-btn-outline"
            onClick={() => {
              setError("");
              setPolls(0);
              moveFocus();
            }}
          >
            다시 확인
          </button>
        )}
        {job?.status !== "PROCESSING" && (
          <>
            <button type="button" className="mp-btn mp-btn-outline" aria-disabled={busy} onClick={() => create("CSV")}>
              CSV(엑셀) 파일 만들기
            </button>
            <button type="button" className="mp-btn mp-btn-outline" aria-disabled={busy} onClick={() => create("JSON")}>
              JSON 파일 만들기
            </button>
          </>
        )}
      </div>
    </Panel>
  );
}

// 항목별 삭제 (API-025). 이름·이메일 같은 필수 정보는 탈퇴로만 지울 수 있어요
export function DeletePanel({ onClose }) {
  const privacy = useLoad(loadPrivacy, privacyOverview);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [doneRef, moveFocus] = useFocusMove();

  const remove = async (item) => {
    if (busy) return;
    if (!window.confirm(`'${item.label}' 정보를 지울까요? 되돌릴 수 없고, 맞춤 정책 결과가 달라질 수 있어요.`)) return;
    setError("");
    setDone("");
    setBusy(true);
    try {
      const rejudging = USE_API ? await deletePrivacyItem(item.itemKey) : false;
      privacy.setData((prev) => ({
        ...prev,
        items: prev.items.map((i) => (i.itemKey === item.itemKey ? { ...i, stored: false } : i)),
      }));
      setDone(`'${item.label}' 정보를 지웠어요.${rejudging ? " 맞춤 정책을 다시 판정하고 있어요." : ""}`);
      moveFocus();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const items = privacy.data?.items.filter((i) => i.stored && i.deletable) ?? [];
  return (
    <Panel
      title="항목별 삭제"
      desc="지운 항목은 판정에서 '모름'으로 처리돼요. 이름·이메일 같은 필수 정보는 탈퇴해야 지워져요."
      onClose={onClose}
    >
      <ActionError message={error} />
      <p ref={doneRef} tabIndex={-1} className="mp-row-sub mp-panel-status" role="status">
        {done}
      </p>
      {privacy.status !== "ready" ? (
        <LoadView {...privacy} />
      ) : items.length === 0 ? (
        <p className="mp-empty">지울 수 있는 항목이 없어요.</p>
      ) : (
        <ul className="mp-list">
          {items.map((item) => (
            <li key={item.itemKey} className="mp-list-row">
              <div className="mp-grow">
                <p className="mp-row-title">{item.label}</p>
                <p className="mp-row-sub">{item.purpose}</p>
              </div>
              <button
                type="button"
                className="mp-btn mp-btn-danger-outline mp-btn-sm"
                aria-disabled={busy}
                aria-label={`${item.label} 삭제`}
                onClick={() => remove(item)}
              >
                삭제
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

const SUSPENSION_STATUS = {
  RECEIVED: { label: "접수", tone: "blue" },
  COMPLETED: { label: "처리 완료", tone: "green" },
  REJECTED: { label: "거절", tone: "gray" },
};

function SuspensionTag({ request }) {
  const { label, tone } = request.suspended
    ? { label: "정지 중", tone: "orange" }
    : request.resumedAt
      ? { label: "정지 풀림", tone: "gray" }
      : (SUSPENSION_STATUS[request.status] ?? { label: request.status, tone: "gray" });
  return <span className={`mp-tag mp-tone-${tone}`}>{label}</span>;
}

// 처리 정지 요청. 요청한 적이 있으면 접어도 제목과 최근 상태가 남고, 없으면 펼쳤을 때만 보여요
// 운영자가 확인해서 처리하고, 처리 중인 요청이 있으면 새로 보낼 수 없어요. 정지된 뒤에는 회원이 바로 풀 수 있어요
export function SuspendPanel({ requests, suspended, open, onClose, onToggle }) {
  const { refresh } = requests;
  const [content, setContent] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [doneRef, moveFocus] = useFocusMove();

  // 그사이 처리됐을 수 있어서 펼칠 때마다 다시 불러와요. 이미 본 안내는 접을 때 지워요
  useEffect(() => {
    if (!open) return undefined;
    refresh();
    return () => {
      setError("");
      setDone("");
    };
  }, [open, refresh]);

  const submit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const text = content.trim();
    if (!text) {
      setError("정지를 원하는 처리와 이유를 적어 주세요.");
      return;
    }
    setError("");
    setBusy(true);
    try {
      const created = USE_API
        ? await requestSuspension(text)
        : { id: Date.now(), content: text, status: "RECEIVED", createdAt: "2026.12.19", dueAt: "2026.12.29" };
      requests.setData((prev) => [created, ...prev]);
      refresh(); // 보내기 전에 시작한 조회가 늦게 끝나 새 요청을 지우지 않게 해요
      setContent("");
      setDone("처리 정지 요청을 접수했어요.");
      moveFocus();
    } catch (e) {
      setError(e.message);
      if (e.code === "SUSPENSION_REQUEST_IN_PROGRESS") {
        refresh(); // 다른 탭에서 보낸 요청을 보여줘요
        moveFocus();
      }
    } finally {
      setBusy(false);
    }
  };

  const resume = async () => {
    if (busy || !window.confirm(RESUME_WARNING)) return;
    setError("");
    setBusy(true);
    try {
      const next = USE_API
        ? await resumeProcessing()
        : requests.data.map((r) => (r.suspended ? { ...r, suspended: false, resumedAt: "2026.12.19" } : r));
      requests.setData(() => next);
      refresh(); // 풀기 전에 시작한 조회가 늦게 끝나 다시 정지 중으로 보이지 않게 해요
      setDone("처리 정지를 풀었어요. 맞춤 판정과 새 맞춤 정책 알림을 다시 시작해요.");
      moveFocus();
    } catch (e) {
      setError(e.message);
      refresh(); // 응답만 못 받고 서버에서는 풀렸을 수 있어요
    } finally {
      setBusy(false);
    }
  };

  const waiting = requests.data?.some((r) => r.status === "RECEIVED");
  const latest = requests.data?.[0];
  if (!open && !latest) return null;

  return (
    <Panel
      title={suspended ? "처리 정지 풀기" : "처리 정지 요청"}
      tag={latest && <SuspensionTag request={requests.data.find((r) => r.suspended) ?? latest} />}
      desc={
        suspended
          ? "지금은 맞춤 판정과 새 맞춤 정책 알림이 멈춰 있어요. 풀면 바로 저장한 상황 정보로 다시 판정해요."
          : "요청한 즉시 멈추지는 않아요. 접수일부터 10일 안에 처리하고, 결과는 여기에서 볼 수 있어요."
      }
      open={open}
      onClose={onClose}
      onToggle={latest && onToggle}
    >
      <ActionError message={error} />
      <p ref={doneRef} tabIndex={-1} className="mp-row-sub mp-panel-status" role="status">
        {done}
      </p>
      {requests.status !== "ready" ? (
        <LoadView {...requests} />
      ) : (
        <>
          {requests.error && <PartialError message="최신 상태를 불러오지 못했어요." reload={refresh} />}
          {suspended ? (
            <>
              {waiting && (
                <p className="mp-row-sub">접수한 요청이 있어요. 지금 풀어도 그 요청이 처리되면 다시 멈출 수 있어요.</p>
              )}
              <div className="mp-inline-actions">
                <button type="button" className="mp-btn mp-btn-primary" aria-disabled={busy} onClick={resume}>
                  처리 정지 풀기
                </button>
              </div>
            </>
          ) : waiting ? (
            <p className="mp-row-sub">
              처리 중인 요청이 있어요. 결과가 나온 뒤 다시 요청할 수 있어요.
            </p>
          ) : (
            <form className="mp-form" onSubmit={submit}>
              <textarea
                className="mp-input mp-textarea"
                rows={4}
                maxLength={MAX_CONTENT}
                aria-label="정지를 원하는 처리와 이유"
                placeholder="예: 맞춤 정책 판정에 소득 정보를 쓰지 않았으면 해요 (1000자 이하)"
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
              <div className="mp-inline-actions">
                <button type="submit" className="mp-btn mp-btn-danger-outline" aria-disabled={busy}>
                  처리 정지 요청하기
                </button>
              </div>
            </form>
          )}
          <ul className="mp-list">
            {requests.data.map((r) => (
              <li key={r.id} className="mp-list-row">
                <div className="mp-grow">
                  <p className="mp-row-title">
                    {r.createdAt} 요청
                    <SuspensionTag request={r} />
                  </p>
                  <p className="mp-row-sub mp-pre">{r.content}</p>
                  {r.status === "RECEIVED" && <p className="mp-row-sub">처리 기한 {r.dueAt}</p>}
                  {r.result && <p className="mp-row-sub mp-pre">결과: {r.result}</p>}
                  {r.resumedAt && <p className="mp-row-sub">정지를 푼 날 {r.resumedAt}</p>}
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Panel>
  );
}
