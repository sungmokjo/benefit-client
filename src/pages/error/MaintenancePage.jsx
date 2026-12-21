import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';

// Figma "E04 503 — 서비스 점검"
// 점검 일정은 시안 예시예요. 서버가 점검 정보를 주면 props로 넘겨 주세요.

export default function MaintenancePage({
  endText = '12월 20일(일) 06시에 점검이 끝나면 바로 이용할 수 있어요.',
  period = '2026.12.20(일) 02:00 ~ 06:00 (4시간)',
  note = '점검 중에는 로그인, 판정, 알림 발송이 멈춰요. 예약된 알림은 점검 후 순서대로 보내요.',
}) {
  return (
    <ErrorView icon="wrench" code="오류 코드 503" title="서비스 점검 중이에요" lines={[endText]} links={false}
      actions={<Link to="/notices" className="er-btn"><Icon name="megaphone" size={16} />공지사항 보기</Link>}>
      <div className="er-box">
        <p className="er-box-label"><Icon name="clock" size={15} />점검 시간</p>
        <p className="er-box-main">{period}</p>
        <p className="er-box-note">{note}</p>
      </div>
    </ErrorView>
  );
}
