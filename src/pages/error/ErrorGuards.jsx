import { Component, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import { ApiError } from '../../api/client.js';
import ApiErrorView from './ApiErrorView.jsx';
import ServerErrorPage from './ServerErrorPage.jsx';
import Icon from '../../components/common/Icon.jsx';
import './ErrorPage.css';

// 오류 상황을 알려 주는 장치들입니다. App.jsx에서 씁니다.

// 1) 화면을 그리다 오류가 나면 흰 화면 대신 E03(500) 화면을 보여 줍니다.
//    다른 주소로 이동하면 다시 정상 화면을 그려 봅니다.
class Boundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // 오류 수집 도구(Sentry 등)를 붙이면 여기서 보냅니다.
    console.error(error, info?.componentStack);
  }

  componentDidUpdate(prevProps) {
    if (this.state.error && prevProps.resetKey !== this.props.resetKey) this.reset();
  }

  reset() {
    this.setState({ error: null });
  }

  render() {
    const { error } = this.state;
    if (error instanceof ApiError) return <ApiErrorView error={error} onRetry={this.reset} />;
    if (error) return <ServerErrorPage onRetry={this.reset} />;
    return this.props.children;
  }
}

export function ErrorBoundary({ children }) {
  const location = useLocation();
  return <Boundary resetKey={location.pathname}>{children}</Boundary>;
}

// 2) 인터넷이 끊기면 화면 위쪽에 띠로 알려 주고, 다시 연결되면 사라집니다.
//    보던 화면은 그대로 두기 때문에 입력하던 내용이 지워지지 않아요.
function subscribeOnline(onChange) {
  window.addEventListener('online', onChange);
  window.addEventListener('offline', onChange);
  return () => {
    window.removeEventListener('online', onChange);
    window.removeEventListener('offline', onChange);
  };
}

export function NetworkBanner() {
  const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine, () => true);
  return (
    <div role="status">
      {!online && (
        <p className="er-offline">
          <Icon name="wifiOff" size={16} />
          <span><b>인터넷 연결이 끊겼어요.</b> 입력하던 내용은 그대로 있으니 이 화면을 닫지 마세요.</span>
        </p>
      )}
    </div>
  );
}
