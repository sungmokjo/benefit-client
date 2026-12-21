import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { rows, savedPolicies, initialCompareIds, MAX_COMPARE } from './compareData.js';
import './ComparePage.css';

const icons = {
  close: <path d="m6 6 12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
};

function Icon({ name, size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
  );
}

// 판정 상태 키는 API 명세의 MatchStatus 값이에요(PARTIAL·INELIGIBLE 이름은 명세 확인 전 임시).
const statusInfo = {
  LIKELY: ['신청 가능성 높음', 'ok'],
  NEEDS_INFO: ['추가 정보 확인 필요', 'warn'],
  UPCOMING: ['모집 예정', 'info'],
  PARTIAL: ['일부 조건 미충족', 'mute'],
  INELIGIBLE: ['해당하지 않음', 'mute'],
};
// 모르는 판정 값이 와도 화면이 멈추지 않게 기본값을 써요.
const unknownStatus = ['판정 정보 없음', 'mute'];

function Cell({ value }) {
  const [text, judge] = value;
  return (
    <td>
      {text}
      {judge && <em className={`cp-judge cp-judge-${judge}`}>{judge === 'ok' ? '충족' : '확인 필요'}</em>}
    </td>
  );
}

export default function ComparePage() {
  // 비교 목록은 주소(/compare?ids=a,b)에 담아요. 정책 상세의 "비교 담기"가 이 주소로 보내 줘요.
  const [searchParams, setSearchParams] = useSearchParams();
  const idsParam = searchParams.get('ids');
  const ids = idsParam === null
    ? initialCompareIds
    : [...new Set(idsParam.split(',').filter(id => savedPolicies.some(p => p.id === id)))].slice(0, MAX_COMPARE);
  const setIds = update => setSearchParams({ ids: update(ids).join(',') }, { replace: true });
  const [picker, setPicker] = useState(false);

  const selected = ids.map(id => savedPolicies.find(p => p.id === id)).filter(Boolean);
  const candidates = savedPolicies.filter(p => !ids.includes(p.id));
  const canAdd = ids.length < MAX_COMPARE;
  const hasDuplicateWarning = selected.some(p => p.duplicate?.[1] === 'check');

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
          <button type="button" className="sl-btn" onClick={() => setPicker(true)} disabled={!canAdd}>
            <Icon name="plus" size={14} /> 관심 정책에서 추가
          </button>
        </div>

        {selected.length === 0 ? (
          <div className="cp-empty">
            <b>비교할 정책이 없어요</b>
            <p>관심 정책에서 2개 이상 골라 지원 내용과 조건을 나란히 비교해 보세요.</p>
            <button type="button" className="sl-btn sl-btn-primary" onClick={() => setPicker(true)}>관심 정책에서 추가</button>
          </div>
        ) : (
          <div className="cp-scroll">
            <table className="cp-table">
              <thead>
                <tr>
                  <th scope="col" className="cp-label">비교 항목</th>
                  {selected.map(p => {
                    const [statusText, statusTone] = statusInfo[p.status] ?? unknownStatus;
                    return (
                      <th key={p.id} scope="col">
                        <div className="cp-head">
                          <span className={`sl-label sl-label-${statusTone}`}>{statusText}</span>
                          <button type="button" className="cp-remove" aria-label={`${p.title} 비교에서 빼기`}
                            onClick={() => setIds(list => list.filter(id => id !== p.id))}><Icon name="close" size={14} /></button>
                        </div>
                        <Link to={`/benefits/${p.id}?compare=${ids.join(',')}`} className="cp-name">{p.title}</Link>
                        <small>{p.agency}</small>
                      </th>
                    );
                  })}
                  {canAdd && (
                    <th scope="col" className="cp-add-col">
                      <button type="button" className="cp-add" onClick={() => setPicker(true)}>
                        <Icon name="plus" size={16} />정책 추가<small>최대 {MAX_COMPARE}개</small>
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
          <h2>비교 결과 안내</h2>
          <ul>
            <li className={hasDuplicateWarning ? 'cp-notes-alert' : ''}>
              {hasDuplicateWarning
                ? '함께 받을 수 없을 수 있는 조합이 있어요. 중복 수혜에 "확인 필요"가 표시된 정책은 각 공고에서 함께 받을 수 있는지 꼭 확인해 주세요.'
                : '중복 수혜 제한이 등록되지 않은 조합이에요. 등록된 제한 정보가 없다고 함께 받을 수 있다는 뜻은 아니니, 각 공고에서 확인해 주세요.'}
            </li>
            <li>내 상황을 기준으로 비교했어요. "확인 필요"는 정보가 부족해 판단하지 못한 조건이에요. 보완 질문에 답하면 다시 계산해요.</li>
          </ul>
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
                    <button type="button" className="sl-btn" onClick={() => add(p.id)}>담기</button>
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
