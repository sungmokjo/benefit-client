// M06 알림 설정 (NTF-02 신청 일정 알림, NTF-03 신규 맞춤 정책 알림)
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Card, Toggle, LoadView } from "../components/ui.jsx";
import { USE_API, loadNotificationSettings, saveNotificationSettings, useLoad } from "../api.js";
import { notifyTypes } from "../mockData.js";

const MOCK_SETTINGS = { categories: Object.fromEntries(notifyTypes.map((t) => [t.id, t.on])) };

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

// 알림은 웹 알림함에만 쌓여요(앱 푸시·이메일 없음). 끈 분류는 알림함에도 안 쌓여요.
// 알림 수신 동의 없이 하나라도 켜고 저장하면 서버가 403 NOTIFICATION_CONSENT_REQUIRED를 줘요.
function NotificationSection() {
  const settings = useLoad(loadNotificationSettings, MOCK_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const header = <PageHeader title="알림 설정" crumb="알림 설정" />;
  if (settings.status !== "ready") {
    return (
      <>
        {header}
        <LoadView {...settings} />
      </>
    );
  }

  const { categories } = settings.data;
  const flip = (id, on) => {
    settings.setData((prev) => ({ ...prev, categories: { ...prev.categories, [id]: on } }));
    setSaved(false);
  };

  const save = async () => {
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      if (USE_API) await saveNotificationSettings(settings.data);
      setSaved(true);
    } catch (e) {
      setError(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {header}

      <Card title="알림 종류">
        <ul className="mp-list">
          {notifyTypes.map((t) => (
            <ToggleRow
              key={t.id}
              item={{ ...t, on: categories[t.id], disabled: saving }}
              onChange={(on) => flip(t.id, on)}
            />
          ))}
        </ul>
      </Card>

      <div className="mp-actions-end">
        {error && (
          <p className="mp-action-error" role="alert">
            {error.message}{" "}
            {error.code === "NOTIFICATION_CONSENT_REQUIRED" && (
              <Link to="/mypage?tab=privacy" className="mp-link">
                동의하러 가기
              </Link>
            )}
          </p>
        )}
        {saved && (
          <span className="mp-text-green" role="status">
            저장했어요
          </span>
        )}
        <button type="button" className="mp-btn mp-btn-primary mp-btn-lg" onClick={save} disabled={saving}>
          저장
        </button>
      </div>
    </>
  );
}

export default NotificationSection;
