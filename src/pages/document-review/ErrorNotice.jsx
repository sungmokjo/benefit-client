import { Link } from 'react-router-dom';

// 지워지지 않는 인라인 오류 안내. errors: [{ message, code }]
export default function ErrorNotice({ errors, children }) {
  if (errors.length === 0) return null;
  return (
    <div className="dr-alert" role="alert">
      {errors.map(({ message, code }, i) => (
        <p key={i}>
          {message}
          {code === 'CONSENT_REQUIRED' && <> <Link to="/signup/terms">약관 동의하러 가기</Link></>}
        </p>
      ))}
      {children}
    </div>
  );
}
