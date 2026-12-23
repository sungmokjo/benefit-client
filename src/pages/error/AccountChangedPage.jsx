import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';

// 화면을 여는 동안 로그인한 계정이 바뀐 경우(다른 탭에서 로그인 등)
export default function AccountChangedPage() {
  return (
    <ErrorView icon="refresh" code="오류 코드 409" title="로그인한 계정이 바뀌었어요"
      lines={['화면을 새로고침한 뒤 다시 시도해 주세요.']}
      actions={(
        <button type="button" className="er-btn er-btn-primary" onClick={() => window.location.reload()}>
          <Icon name="refresh" size={16} />새로고침
        </button>
      )} />
  );
}
