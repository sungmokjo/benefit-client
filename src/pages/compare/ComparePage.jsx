import { useState } from 'react';
import { Link } from 'react-router-dom';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { rows, savedPolicies, initialCompareIds, MAX_COMPARE } from './compareData.js';
import './ComparePage.css';

const icons = {
  heart: <path d="M20.8 8.5c0 4.5-8.8 11-8.8 11s-8.8-6.5-8.8-11a4.8 4.8 0 0 1 8.8-2.7 4.8 4.8 0 0 1 8.8 2.7Z" />,
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m6 12 4 4 8-8" />,
  question: <path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5v.7M12 17h.01" />,
  warn: <><path d="M12 3 2 20h20L12 3Z" /><path d="M12 10v4m0 3h.01" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5m0-8h.01" /></>,
};

function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  );
}

const statusInfo = {
  eligible: '신청 가능성 높음',
  check: '추가 정보 확인 필요',
};

function Cell({ value }) {
  const [text, judge] = value;
  return (
    <td>
      {judge && (
        <span className={`cp-mark cp-mark-${judge}`} aria-label={judge === 'ok' ? '충족' : '확인 필요'}>
          <Icon name={judge === 'ok' ? 'check' : 'question'} size={11} />
        </span>
      )}
      {text}
    </td>
  );
}

export default function ComparePage() {
  const [ids, setIds] = useState(initialCompareIds);
  const [picker, setPicker] = useState(false);

  const selected = ids.map(id => savedPolicies.find(p => p.id === id));
  const candidates = savedPolicies.filter(p => !ids.includes(p.id));
  const canAdd = ids.length < MAX_COMPARE;
  const hasDuplicateWarning = selected.some(p => p.duplicate[1] === 'check');

  function add(id) {
    setIds(list => (list.length < MAX_COMPARE ? [...list, id] : list));
    setPicker(false);
  }

  return (
    <SiteLayout>
      <div className="sl-wrap cp">
        <Breadcrumb items={[['혜택 비교']]} />
        <div className="cp-title-row">
          <div>
            <h1>혜택 비교</h1>
            <p>관심 정책을 최대 {MAX_COMPARE}개까지 나란히 비교해요</p>
          </div>
          <button type="button" className="cp-btn" onClick={() => setPicker(true)} disabled={!canAdd}>
            <Icon name="heart" size={15} /> 관심 정책에서 추가
          </button>
        </div>

        {selected.length === 0 ? (
          <div className="cp-card cp-empty">
            <b>비교할 정책이 없어요</b>
            <p>관심 정책에서 2개 이상 골라 지원 내용과 조건을 나란히 비교해 보세요.</p>
            <button type="button" className="cp-btn cp-btn-primary" onClick={() => setPicker(true)}>관심 정책에서 추가</button>
          </div>
        ) : (
          <div className="cp-card cp-scroll">
            <table className="cp-table">
              <thead>
                <tr>
                  <th scope="col" className="cp-label">비교 항목</th>
                  {selected.map(p => {
                    return (
                      <th key={p.id} scope="col">
                        <div className="cp-head">
                          <span className={`cp-badge cp-badge-${p.status}`}>{statusInfo[p.status]}</span>
                          <button type="button" className="cp-remove" aria-label={`${p.title} 비교에서 빼기`}
                            onClick={() => setIds(list => list.filter(id => id !== p.id))}><Icon name="close" size={14} /></button>
                        </div>
                        <Link to={`/benefits/${p.id}`} className="cp-name">{p.title}</Link>
                        <small>{p.agency}</small>
                      </th>
                    );
                  })}
                  {canAdd && (
                    <th scope="col" className="cp-add-col">
                      <button type="button" className="cp-add" onClick={() => setPicker(true)}>
                        <span><Icon name="plus" size={16} /></span>정책 추가<small>최대 {MAX_COMPARE}개</small>
                      </button>
                    </th>
                  )}
                  {Array.from({ length: MAX_COMPARE - selected.length - 1 }, (_, i) => <th key={`blank-${i}`} aria-hidden="true" />)}
                </tr>
              </thead>
              <tbody>
                {rows.map(([key, label]) => (
                  <tr key={key}>
                    <th scope="row" className="cp-label">{label}</th>
                    {selected.map(p => <Cell key={p.id} value={p[key]} />)}
                    {Array.from({ length: MAX_COMPARE - selected.length }, (_, i) => (
                      <td key={`blank-${i}`} className={i === 0 ? 'cp-add-col' : ''} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="cp-notes">
          <div className={`cp-note ${hasDuplicateWarning ? 'cp-note-red' : 'cp-note-warn'}`}>
            <Icon name="warn" size={17} />
            <div>
              <b>{hasDuplicateWarning ? '함께 받을 수 없을 수 있는 조합이 있어요' : '중복 수혜 제한이 등록되지 않은 조합이에요'}</b>
              <p>{hasDuplicateWarning
                ? "'?' 표시된 중복 수혜 항목은 각 공고에서 함께 받을 수 있는지 꼭 확인해 주세요."
                : '등록된 제한 정보가 없다고 함께 받을 수 있다는 뜻은 아니에요. 각 공고에서 확인해 주세요.'}</p>
            </div>
          </div>
          <div className="cp-note cp-note-info">
            <Icon name="info" size={17} />
            <div>
              <b>내 상황 기준 비교</b>
              <p>'?'는 정보가 부족해 판단하지 못한 조건이에요. 보완 질문에 답하면 다시 계산해요.</p>
            </div>
          </div>
        </div>

        <SatisfactionSurvey />
      </div>

      {picker && (
        <div className="cp-overlay" onClick={() => setPicker(false)}>
          <section className="cp-dialog" role="dialog" aria-modal="true" aria-labelledby="cp-dialog-title" onClick={e => e.stopPropagation()}>
            <div className="cp-dialog-head">
              <h2 id="cp-dialog-title">관심 정책에서 추가</h2>
              <button type="button" className="cp-remove" aria-label="닫기" onClick={() => setPicker(false)}><Icon name="close" size={16} /></button>
            </div>
            <p className="cp-dialog-sub">{MAX_COMPARE - ids.length}개 더 담을 수 있어요</p>
            {candidates.length === 0 ? (
              <p className="cp-dialog-empty">담을 수 있는 관심 정책이 없어요.</p>
            ) : (
              <ul className="cp-pick">
                {candidates.map(p => (
                  <li key={p.id}>
                    <div><b>{p.title}</b><small>{p.agency} · {p.support[0]}</small></div>
                    <button type="button" className="cp-btn" onClick={() => add(p.id)}>담기</button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </SiteLayout>
  );
}
