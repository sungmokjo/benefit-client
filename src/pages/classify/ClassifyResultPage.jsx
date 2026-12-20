import { Link } from 'react-router-dom';
import FlowLayout from '../../components/layout/FlowLayout.jsx';
import { classifyResult } from './classifyData.js';
import './ClassifyResultPage.css';

// Figma "U10 분류 결과 요약" (02 사용자 — 약관·상황 입력·분류 결과)
// 상황 입력을 마치면 오는 화면. 정책을 세 묶음으로 나눠 보여줘요.

export default function ClassifyResultPage() {
  const { userName, checkedCount, tags, groups } = classifyResult;

  return (
    <FlowLayout>
      <div className="sl-wrap cr">
        <h1>정책 {checkedCount.toLocaleString('ko-KR')}개를 확인했어요</h1>
        <p className="cr-sub">입력한 상황과 정책 조건을 하나씩 맞춰 봤어요. 결과는 참고용이고, 최종 지원 여부는 담당 기관 심사로 결정돼요.</p>
        <p className="cr-tags">
          {userName}님은
          {tags.map(tag => <span key={tag} className="cr-tag">{tag}</span>)}
          으로 분류됐어요
        </p>

        <ul className="cr-groups">
          {groups.map(g => (
            <li key={g.key}>
              <div>
                <h2>
                  {g.title}
                  <span className={`cr-count cr-${g.tone}`}>{g.count}개</span>
                </h2>
                <p>{g.desc}</p>
              </div>
              <Link to={g.to} className={`sl-btn${g.primary ? ' sl-btn-primary' : ''}`}>{g.action}</Link>
            </li>
          ))}
        </ul>

        <div className="cr-foot">
          <Link to="/benefits" className="sl-btn sl-btn-primary cr-go">맞춤 혜택 보러 가기</Link>
          <span>나중에 마이페이지에서 다시 볼 수 있어요</span>
        </div>
      </div>
    </FlowLayout>
  );
}
