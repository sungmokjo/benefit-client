import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';

// Figma "E04 503 — 서비스 점검"
// 서버가 503을 주면 ApiErrorView가 이 화면을 보여 줍니다.
// 점검 일정을 주는 API가 아직 없어서, period를 넘겼을 때만 점검 시간 상자가 보여요.

export default function MaintenancePage({
  endText = '점검이 끝나면 바로 이용할 수 있어요. 잠시 후 다시 시도해 주세요.',
  period,
  note = '점검 중에는 로그인, 판정, 알림 발송이 멈춰요. 예약된 알림은 점검 후 순서대로 보내요.',
  onRetry,
}) {
  return (
    <ErrorView icon="wrench" code="오류 코드 503" title="서비스 점검 중이에요" lines={[endText]} links={false}
      actions={(
        <>
          <Link to="/notices" className="er-btn"><Icon name="megaphone" size={16} />공지사항 보기</Link>
          {onRetry && (
            <button type="button" className="er-btn er-btn-primary" onClick={onRetry}><Icon name="refresh" size={16} />다시 시도</button>
          )}
        </>
      )}>
      <div className="er-box">
        {period && (
          <>
            <p className="er-box-label"><Icon name="clock" size={15} />점검 시간</p>
            <p className="er-box-main">{period}</p>
          </>
        )}
        <p className="er-box-note">{note}</p>
      </div>
    </ErrorView>
  );
}
