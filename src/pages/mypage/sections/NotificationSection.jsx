// M06 알림 설정 (NTF-02 신청 일정 알림, NTF-03 신규 맞춤 정책 알림)
import { useState } from "react";
import { PageHeader, Card, Toggle } from "../components/ui.jsx";
import { notifyTypes } from "../mockData.js";

function ToggleRow({ item, onChange }) {
  return (
    <li className="mp-list-row">
      <div className="mp-grow">
        <p className="mp-row-title">{item.title}</p>
        <p className="mp-row-sub">{item.desc}</p>
      </div>
      <Toggle checked={item.on} disabled={item.disabled} onChange={onChange} label={item.title} />
    </li>
  );
}

// TODO(API) 필드: benefit-server docs/api-fields-idawon.md + 백엔드 최종 답변 (웹 서비스라 알림은 웹 알림함에만 쌓임, 앱 푸시·이메일 없음)
// TODO(API) 조회: API-052 GET /api/v1/me/notification-settings
//   { deadlineAlerts: { enabled, offsets: [7,3,1] }, documentReminder, newPolicyDigest: INSTANT|DAILY|WEEKLY|OFF,
//     categories: { applicationSchedule, extraDeadline, newMatch, policyChanged, inquiryAnswered }, notificationConsent }
//   → categories[key]를 "알림 종류" 토글(notifyTypes의 id와 같은 키)에 그대로 연결
// TODO(API) 저장 버튼: API-053 PUT /api/v1/me/notification-settings
//   통째로 저장, categories는 5개 모두 보내야 함. 끈 분류는 알림함에도 안 쌓임
//   알림 수신 동의(notificationConsent) 없이 하나라도 켜고 저장하면 403 NOTIFICATION_CONSENT_REQUIRED
//   → error.message를 보여 주고 개인정보 관리(?tab=privacy)의 '맞춤 정책·일정 알림 수신' 동의로 안내
function NotificationSection() {
  const [types, setTypes] = useState(notifyTypes);
  const [saved, setSaved] = useState(false);

  const flip = (id, on) => {
    setTypes((prev) => prev.map((x) => (x.id === id ? { ...x, on } : x)));
    setSaved(false);
  };

  return (
    <>
      <PageHeader title="알림 설정" crumb="알림 설정" desc="알림함에 어떤 알림을 받을지 정해요." />

      <Card title="알림 종류">
        <ul className="mp-list">
          {types.map((t) => (
            <ToggleRow key={t.id} item={t} onChange={(on) => flip(t.id, on)} />
          ))}
        </ul>
      </Card>

      <div className="mp-actions-end">
        {saved && <span className="mp-text-green">저장했어요</span>}
        <button type="button" className="mp-btn mp-btn-primary mp-btn-lg" onClick={() => setSaved(true)}>
          저장
        </button>
      </div>
    </>
  );
}

export default NotificationSection;
