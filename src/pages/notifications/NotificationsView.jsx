import { Link } from 'react-router-dom';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import './NotificationsPage.css';

// 예시 화면과 API 화면이 같이 쓰는 틀. onReadAll이 없으면 버튼을 그리지 않아요.
export default function NotificationsView({ onReadAll, isReadAllDisabled, toast, children }) {
  return (
    <SiteLayout>
      <div className="sl-wrap nf">
        <Breadcrumb items={[['알림함']]} />
        <div className="nf-title-row">
          <div>
            <h1>알림함</h1>
            <p className="nf-sub">일정, 새 맞춤 정책, 정책 변경, 문의 답변 소식을 모았어요</p>
          </div>
          {onReadAll && (
            <button type="button" className="sl-btn" onClick={onReadAll} disabled={isReadAllDisabled}>모두 읽음 처리</button>
          )}
        </div>

        <div className="nf-body">
          <section className="nf-main">{children}</section>

          <aside className="nf-side">
            <h2>알림 설정</h2>
            <Link className="sl-btn nf-more" to="/mypage?tab=notifications">알림 설정 자세히</Link>
          </aside>
        </div>

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
