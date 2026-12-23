import AccountChangedPage from './AccountChangedPage.jsx';
import ForbiddenPage from './ForbiddenPage.jsx';
import MaintenancePage from './MaintenancePage.jsx';
import NetworkErrorPage from './NetworkErrorPage.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import ServerErrorPage from './ServerErrorPage.jsx';
import UnauthorizedPage from './UnauthorizedPage.jsx';

// 서버에서 내용을 불러오지 못해 보여 줄 게 없을 때, 오류에 맞는 화면(E01~E07)을 골라 보여 줍니다.
//   if (error) return <ApiErrorView error={error} onRetry={reload} />;
export default function ApiErrorView({ error, onRetry }) {
  if (error.status === 0 && !navigator.onLine) return <NetworkErrorPage onRetry={onRetry} />;
  if (error.status === 401) return <UnauthorizedPage />;
  // 서버의 다른 409와 섞이지 않게 code로 구분해요.
  if (error.status === 409 && error.code === 'ACCOUNT_CHANGED') return <AccountChangedPage />;
  if (error.status === 403) return <ForbiddenPage />;
  if (error.status === 404) return <NotFoundPage />;
  if (error.status === 503) return <MaintenancePage onRetry={onRetry} />;
  return <ServerErrorPage key={error.traceId} errorId={error.traceId} onRetry={onRetry} />;
}
