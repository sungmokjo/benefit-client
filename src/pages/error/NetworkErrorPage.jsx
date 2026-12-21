import { useState } from 'react';
import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';

// Figma "E07 네트워크 연결 끊김"
// 쓰던 화면이 있을 때는 입력한 내용이 사라지지 않게 화면을 바꾸지 않고 NetworkBanner로만 알려요.
// 이 화면은 처음부터 내용을 불러오지 못해 보여 줄 게 없을 때 쓰면 돼요.

export default function NetworkErrorPage({ onRetry }) {
  const [checking, setChecking] = useState(false);

  function retry() {
    if (navigator.onLine) {
      if (onRetry) onRetry();
      else window.location.reload();
      return;
    }
    setChecking(true);
    setTimeout(() => setChecking(false), 1200);
  }

  return (
    <ErrorView icon="wifiOff" code="연결 끊김" title="인터넷 연결이 끊겼어요" links={false}
      lines={[checking ? '아직 연결되지 않았어요. 잠시 후 다시 시도해 주세요.' : '연결을 확인한 뒤 다시 시도해 주세요.']}
      actions={(
        <button type="button" className="er-btn er-btn-primary" onClick={retry} disabled={checking}>
          <Icon name="refresh" size={16} />{checking ? '확인하는 중…' : '다시 시도'}
        </button>
      )}>
      <div className="er-box">
        <ul className="er-checks">
          <li><Icon name="check" size={15} strokeWidth={2.4} />와이파이나 모바일 데이터가 켜져 있는지 확인해 주세요</li>
          <li><Icon name="check" size={15} strokeWidth={2.4} />다른 사이트도 열리지 않는지 확인해 주세요</li>
        </ul>
      </div>
    </ErrorView>
  );
}
