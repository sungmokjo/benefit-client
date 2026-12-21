import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';
import useGoBack from './useGoBack.js';

// Figma "E01 404 — 페이지 없음". 없는 주소로 들어오면 error.routes.js의 path "*"가 이 화면을 보여 줍니다.

export default function NotFoundPage() {
  const goBack = useGoBack();
  return (
    <ErrorView icon="pageOff" code="오류 코드 404" title="페이지를 찾을 수 없어요"
      lines={['주소가 잘못됐거나, 페이지가 옮겨졌을 수 있어요.', '입력한 주소를 다시 확인해 주세요.']}
      actions={(
        <>
          <button type="button" className="er-btn" onClick={goBack}><Icon name="arrowLeft" size={16} />이전 페이지</button>
          <Link to="/" className="er-btn er-btn-primary"><Icon name="home" size={16} />홈으로 가기</Link>
        </>
      )} />
  );
}
