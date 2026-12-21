import { useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../../components/common/Icon.jsx';
import ErrorView from './ErrorView.jsx';

// Figma "E02 404 — 정책 없음·종료"
// 정책 상세(/benefits/:id)에서 정책을 못 찾거나 종료됐을 때 이 컴포넌트를 그대로 보여 주면 됩니다.
//   if (!policy) return <PolicyGonePage />;
// 추천 정책은 시안 예시이고, 추천 API가 생기면 suggestions prop으로 넘겨 주세요.

const defaultSuggestions = [
  {
    id: 'seoul-youth-rent', dday: 26, category: '주거', org: '서울특별시', title: '서울시 청년월세 지원',
    conditions: ['만 19~39세', '서울 거주', '무주택 월세'],
  },
  {
    id: 'work-scholarship-1', dday: 19, category: '장학금', org: '한국장학재단', title: '2027년 1학기 근로장학금',
    conditions: ['대학 재학', '직전 학기 성적'],
  },
];

function SuggestCard({ policy }) {
  const [saved, setSaved] = useState(false);
  return (
    <li className="er-card">
      <div className="er-card-top">
        <span className="er-badge er-badge-ok">신청 가능성 높음</span>
        <span className="er-badge er-badge-info">D-{policy.dday}</span>
        <span className="er-badge">{policy.category}</span>
      </div>
      <button type="button" className="er-save" aria-pressed={saved} onClick={() => setSaved(v => !v)}
        aria-label={saved ? `${policy.title} 관심 정책에서 빼기` : `${policy.title} 관심 정책에 저장`}>
        <Icon name="bookmark" size={18} />
      </button>
      <small>{policy.org}</small>
      <Link to={`/benefits/${policy.id}`}>{policy.title}</Link>
      <ul className="er-conds" aria-label="충족한 조건">
        {policy.conditions.map(c => <li key={c}><Icon name="check" size={13} strokeWidth={2.4} />{c}</li>)}
      </ul>
    </li>
  );
}

export default function PolicyGonePage({ suggestions = defaultSuggestions }) {
  return (
    <ErrorView icon="fileX" code="오류 코드 404" title="찾는 정책이 없거나 종료됐어요" links={false}
      lines={['정책이 종료됐거나 원천 기관에서 내용이 내려갔어요.', "관심 정책에 저장돼 있었다면 목록에서 '종료'로 표시돼요."]}
      actions={(
        <>
          <Link to="/mypage" className="er-btn"><Icon name="bookmark" size={16} />관심 정책 보기</Link>
          <Link to="/benefits" className="er-btn er-btn-primary">맞춤 혜택 보기</Link>
        </>
      )}>
      {suggestions.length > 0 && (
        <section className="er-suggest" aria-labelledby="er-suggest-title">
          <h2 id="er-suggest-title">대신 이런 정책은 어때요?</h2>
          <ul className="er-cards">
            {suggestions.map(p => <SuggestCard key={p.id} policy={p} />)}
          </ul>
        </section>
      )}
    </ErrorView>
  );
}
