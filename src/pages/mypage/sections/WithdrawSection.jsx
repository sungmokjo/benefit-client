// M09 회원 탈퇴 (PRF-02: 탈퇴 시 지체 없이 파기)
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader, Card } from "../components/ui.jsx";
import { deletedItems, leaveReasons } from "../mockData.js";

// TODO(API) 탈퇴하기 버튼 (필드: benefit-server docs/api-fields-idawon.md)
//   ① 가입한 소셜(카카오·네이버) 로그인 창 → 인가 코드 받기
//   ② API-009 POST /api/v1/auth/reauthenticate { authorizationCode, redirectUri, state(네이버만) } → { reauthToken, expiresIn: 300 }
//      다른 소셜 계정으로 로그인하면 REAUTH_FAILED(401)
//   ③ API-026 DELETE /api/v1/me  헤더 X-Reauth-Token: {reauthToken}(5분 유효) → 204, 성공 시 토큰 지우고 메인으로 이동
//      본문(선택): { reason, reasonDetail } — reason은 leaveReasons의 code, reasonDetail은 기타 입력(200자 이하)
//      이유를 고르지 않았으면 본문 없이 보내도 탈퇴돼요
function WithdrawSection({ go }) {
  const [reason, setReason] = useState(null); // 선택 항목이라 처음엔 아무것도 고르지 않아요 (값: reason code)
  const [etc, setEtc] = useState("");
  const [agree, setAgree] = useState(false);

  const canLeave = agree;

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

      <Card>
        <div className="mp-form">
          <label className="mp-check-label">
            <input type="checkbox" className="mp-checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            안내를 모두 확인했고, 탈퇴에 동의합니다.
          </label>
          <div className="mp-inline-actions">
            <button type="button" className="mp-btn mp-btn-outline mp-btn-lg" onClick={() => go("home")}>
              취소
            </button>
            <button type="button" className="mp-btn mp-btn-danger mp-btn-lg" disabled={!canLeave}>
              탈퇴하기
            </button>
          </div>
        </div>
      </Card>
    </>
  );
}

export default WithdrawSection;
