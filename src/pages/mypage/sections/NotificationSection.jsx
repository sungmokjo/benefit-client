// M06 알림 설정 (NTF-02 신청 일정 알림, NTF-03 신규 맞춤 정책 알림)
import { useState } from "react";
import { PageHeader, Card, Toggle } from "../components/ui.jsx";
import { notifyChannels, notifyTypes } from "../mockData.js";

// "21:00" → "밤 9시", "18:00" → "저녁 6시", "08:30" → "아침 8시 30분"
function toKoreanTime(value) {
  const [h, m] = value.split(":").map(Number);
  const period = h < 6 ? "새벽" : h < 12 ? "아침" : h < 18 ? "오후" : h < 21 ? "저녁" : "밤";
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${hour}시${m ? ` ${m}분` : ""}`;
}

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

// TODO(API) 필드: benefit-server docs/api-fields-idawon.md 4장 + 최종 API 정리 (명세서보다 이게 정확)
// TODO(API) 조회: API-052 GET /api/v1/me/notification-settings
//   { channels: { push }, quietHours: { enabled, start, end }, deadlineAlerts: { enabled, offsets: [7,3,1] },
//     documentReminder, newPolicyDigest: INSTANT|DAILY|WEEKLY|OFF, notificationConsent,
//     categories: { applicationSchedule, extraDeadline, newMatch, policyChanged, inquiryAnswered } }
//   → categories[key]를 "알림 종류" 토글(notifyTypes의 id와 같은 키)에 그대로 연결
// TODO(API) 저장 버튼: API-053 PUT /api/v1/me/notification-settings
//   통째로 저장, categories는 5개 모두 보내야 함. 끈 분류는 알림함에도 안 쌓임. 시작=끝 시각이면 400
//   받는 방법은 앱 푸시만(channels.push). 이메일 채널 없음, 카카오 알림톡은 MVP 이후라 비활성 유지
function NotificationSection() {
  const [channels, setChannels] = useState(notifyChannels);
  const [types, setTypes] = useState(notifyTypes);
  const [quiet, setQuiet] = useState({ on: true, from: "21:00", to: "08:00" });
  const [saved, setSaved] = useState(false);

  const flip = (setter) => (id, on) => {
    setter((prev) => prev.map((x) => (x.id === id ? { ...x, on } : x)));
    setSaved(false);
  };

  // 방해 금지 시간을 바꾸면 '저장했어요' 표시를 지워요
  const changeQuiet = (patch) => {
    setQuiet((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  };

  return (
    <>
      <PageHeader title="알림 설정" crumb="알림 설정" desc="어떤 알림을 어디로 받을지 정해요." />

      <Card title="받는 방법">
        <ul className="mp-list">
          {channels.map((c) => (
            <ToggleRow key={c.id} item={c} onChange={(on) => flip(setChannels)(c.id, on)} />
          ))}
        </ul>
      </Card>

      <Card title="알림 종류">
        <ul className="mp-list">
          {types.map((t) => (
            <ToggleRow key={t.id} item={t} onChange={(on) => flip(setTypes)(t.id, on)} />
          ))}
        </ul>
      </Card>

      <Card>
        <div className="mp-list-row mp-list-row-flat">
          <div className="mp-grow">
            <h2 className="mp-card-title">방해 금지 시간</h2>
            <p className="mp-row-sub mp-mt-6">
              {toKoreanTime(quiet.from)} ~ {toKoreanTime(quiet.to)}에는 보내지 않아요
            </p>
          </div>
          <Toggle checked={quiet.on} onChange={(on) => changeQuiet({ on })} label="방해 금지 시간" />
        </div>
        <div className="mp-time-row">
          <input
            type="time"
            className="mp-input mp-input-time"
            value={quiet.from}
            disabled={!quiet.on}
            onChange={(e) => changeQuiet({ from: e.target.value })}
            aria-label="시작 시간"
          />
          <span>~</span>
          <input
            type="time"
            className="mp-input mp-input-time"
            value={quiet.to}
            disabled={!quiet.on}
            onChange={(e) => changeQuiet({ to: e.target.value })}
            aria-label="종료 시간"
          />
        </div>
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
