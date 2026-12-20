// M09 회원 탈퇴 (PRF-02: 탈퇴 시 지체 없이 파기)
import { useState } from "react";
import Icon from "../components/Icon.jsx";
import { PageHeader, Card } from "../components/ui.jsx";
import { deletedItems, leaveReasons } from "../mockData.js";

// TODO(API) 탈퇴하기 버튼: ① API-009 POST /api/v1/auth/reauthenticate (비밀번호 재인증 → reauthToken, 5분 유효)
//   ② API-026 DELETE /api/v1/me  헤더 X-Reauth-Token: {reauthToken}  → 성공 시 토큰 지우고 메인으로 이동
function WithdrawSection({ go }) {
  const [reason, setReason] = useState(leaveReasons[0]);
  const [etc, setEtc] = useState("");
  const [password, setPassword] = useState("");
  const [agree, setAgree] = useState(false);

  const canLeave = password.length > 0 && agree;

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
            <label key={r} className="mp-radio">
              <input type="radio" name="leave-reason" checked={reason === r} onChange={() => setReason(r)} />
              <span>{r}</span>
            </label>
          ))}
          {reason === "기타" && (
            <textarea
              className="mp-input mp-textarea"
              rows={3}
              placeholder="불편했던 점을 자유롭게 적어 주세요"
              value={etc}
              onChange={(e) => setEtc(e.target.value)}
            />
          )}
        </div>
      </Card>

      <Card>
        <div className="mp-form">
          <label className="mp-field">
            <span className="mp-field-label">비밀번호 확인</span>
            <span className="mp-input-wrap">
              <Icon name="lock" size={16} />
              <input
                type="password"
                className="mp-input-bare"
                placeholder="비밀번호를 입력하세요"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
              />
            </span>
          </label>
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
