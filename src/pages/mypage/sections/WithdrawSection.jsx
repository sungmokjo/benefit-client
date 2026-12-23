// M09 회원 탈퇴 (PRF-02: 탈퇴 시 지체 없이 파기)
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { startReauth } from "../../../auth/oauth.js";
import { forgetMember, useUser } from "../../../auth/session.js";
import Icon from "../components/Icon.jsx";
import { PageHeader, Card, ActionError } from "../components/ui.jsx";
import { USE_API, reauthenticate, withdraw } from "../api.js";
import { deletedItems, leaveReasons } from "../mockData.js";

// 순서: 탈퇴하기 → 가입한 소셜로 본인 확인 → 이 화면으로 돌아와 마지막 확인 → 탈퇴
const PROVIDER_NAME = { kakao: "카카오", naver: "네이버" };

function WithdrawSection({ go }) {
  const navigate = useNavigate();
  const user = useUser();
  const reauth = useLocation().state?.reauth; // 본인 확인을 마치고 돌아왔을 때만 있어요
  const [reason, setReason] = useState(reauth?.data?.reason ?? null); // 선택 항목이라 처음엔 아무것도 고르지 않아요 (값: reason code)
  const [etc, setEtc] = useState(reauth?.data?.etc ?? "");
  const [agree, setAgree] = useState(false);
  const [token, setToken] = useState(""); // 본인 확인 토큰. 있으면 마지막 확인 단계예요
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!reauth) return undefined;
    let ignore = false;
    const verify = reauth.error ? Promise.reject(new Error(reauth.error)) : reauthenticate(reauth);
    verify
      .then(
        (next) => !ignore && setToken(next),
        (e) => !ignore && setError(e.message),
      )
      // 한 번 쓴 인가 코드는 지워서, 새로고침해도 다시 보내지 않게 해요
      .then(() => !ignore && navigate("/mypage?tab=withdraw", { replace: true, state: null }));
    return () => {
      ignore = true;
    };
  }, [reauth, navigate]);

  const startVerify = () => {
    setError("");
    if (!USE_API) {
      setError("예시 화면에서는 탈퇴할 수 없어요.");
    } else if (!PROVIDER_NAME[user?.provider]) {
      setError("가입한 소셜 계정을 확인하지 못했어요. 다시 로그인한 뒤 시도해 주세요.");
    } else if (!startReauth(user.provider, "/mypage?tab=withdraw", { reason, etc })) {
      setError(`${PROVIDER_NAME[user.provider]} 로그인을 아직 준비하고 있어요.`);
    }
  };

  const leave = async () => {
    setError("");
    setBusy(true);
    try {
      await withdraw(token, { reason, etc });
    } catch (e) {
      setError(e.message);
      if (e.code === "REAUTH_REQUIRED") setToken(""); // 5분이 지났으면 본인 확인부터 다시 해요
      setBusy(false);
      return;
    }
    window.alert("탈퇴를 마쳤어요. 그동안 혜택바로를 이용해 주셔서 감사해요.");
    navigate("/", { replace: true });
    forgetMember(user.userId);
  };

  return (
    <>
      <PageHeader title="회원 탈퇴" crumb="회원 탈퇴" />

      <div className="mp-notice mp-tone-red mp-notice-wide">
        <Icon name="alertCircle" size={18} />
        <div>
          <p className="mp-notice-title">탈퇴하면 되돌릴 수 없어요</p>
          <p className="mp-notice-desc">
            내 상황 정보, 판정 결과, 관심 정책, 신청 기록, 서류 검토 파일이 지체 없이 파기돼요. 파기 기록만 법령에 따라
            보관해요.
          </p>
        </div>
      </div>

      <Card title="파기되는 정보">
        <ul className="mp-x-list">
          {deletedItems.map((item) => (
            <li key={item}>
              <Icon name="x" size={15} strokeWidth={2.2} />
              {item}
            </li>
          ))}
        </ul>
      </Card>

      <Card title="떠나시는 이유를 알려주세요 (선택)">
        <div className="mp-radio-list" role="radiogroup">
          {leaveReasons.map((r) => (
            <label key={r.code} className="mp-radio">
              <input type="radio" name="leave-reason" checked={reason === r.code} onChange={() => setReason(r.code)} />
              <span>{r.label}</span>
            </label>
          ))}
          {reason === "OTHER" && (
            <textarea
              className="mp-input mp-textarea"
              rows={3}
              maxLength={200}
              placeholder="불편했던 점을 자유롭게 적어 주세요 (200자 이하)"
              value={etc}
              onChange={(e) => setEtc(e.target.value)}
            />
          )}
        </div>
      </Card>

      <ActionError message={error} />
      <Card>
        {reauth && !reauth.error ? (
          <p className="mp-row-sub" role="status">
            본인 확인 중이에요…
          </p>
        ) : token ? (
          <div className="mp-form">
            <p className="mp-row-title" role="status">
              본인 확인을 마쳤어요. 아래 버튼을 누르면 바로 탈퇴돼요.
            </p>
            <div className="mp-inline-actions">
              <button type="button" className="mp-btn mp-btn-outline mp-btn-lg" disabled={busy} onClick={() => go("home")}>
                취소
              </button>
              <button type="button" className="mp-btn mp-btn-danger mp-btn-lg" disabled={busy} onClick={leave}>
                {busy ? "탈퇴하는 중…" : "정말 탈퇴하기"}
              </button>
            </div>
          </div>
        ) : (
          <div className="mp-form">
            <label className="mp-check-label">
              <input type="checkbox" className="mp-checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              안내를 모두 확인했고, 탈퇴에 동의합니다.
            </label>
            <p className="mp-row-sub">탈퇴하기를 누르면 본인 확인을 위해 가입한 소셜 계정으로 한 번 더 로그인해요.</p>
            <div className="mp-inline-actions">
              <button type="button" className="mp-btn mp-btn-outline mp-btn-lg" onClick={() => go("home")}>
                취소
              </button>
              <button type="button" className="mp-btn mp-btn-danger mp-btn-lg" disabled={!agree} onClick={startVerify}>
                탈퇴하기
              </button>
            </div>
          </div>
        )}
      </Card>
    </>
  );
}

export default WithdrawSection;
