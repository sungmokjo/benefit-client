import { Component, useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import ServerErrorPage from './ServerErrorPage.jsx';
import NetworkErrorPage from './NetworkErrorPage.jsx';

// 화면 전체를 감싸서 오류 상황을 대신 보여 주는 장치들입니다. App.jsx에서 씁니다.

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
    if (this.state.error) return <ServerErrorPage onRetry={this.reset} />;
    return this.props.children;
  }
}

export function ErrorBoundary({ children }) {
  const location = useLocation();
  return <Boundary resetKey={location.pathname}>{children}</Boundary>;
}

// 2) 인터넷이 끊기면 E07 화면을 보여 주고, 다시 연결되면 보던 화면으로 돌아갑니다.
export function NetworkGate({ children }) {
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  if (!online) return <NetworkErrorPage onRetry={() => setOnline(navigator.onLine)} />;
  return children;
}
