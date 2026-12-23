import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import SiteLayout, { SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import { Alert, Icon, Mark, PageHead, StatusBadge } from '../benefits/ui/BenefitsUi.jsx';
import { statusLabel } from '../benefits/ui/statusLabel.js';
import ApiCompare from './ApiCompare.jsx';
import { rows, savedPolicies, initialCompareIds, MAX_COMPARE } from './compareData.js';
import './ComparePage.css';

// src/api/client.js가 주소를 읽는 방식과 같아야 합니다.
const hasApi = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '') !== '';

// 셀: 판정이 있으면 앞에 ✓(충족) 또는 ?(확인 필요)를 붙여요.
function Cell({ value }) {
  const [text, judge] = value;
  return (
    <td>
      <span className="cp-cell">
        {judge && <Mark result={judge === 'ok' ? 'pass' : 'check'} />}
        {text}
        {judge && <span className="bx-hidden">{judge === 'ok' ? ' (충족)' : ' (확인 필요)'}</span>}
      </span>
    </td>
  );
}

// API 주소가 없는 배포에서는 예시 화면을 보여 줍니다.
export default function ComparePage() {
  return hasApi ? <ApiCompare /> : <ExampleCompare />;
}

function ExampleCompare() {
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
      <div className="sl-wrap bx-page cp">
        <PageHead crumbs={[['혜택 비교']]} title="혜택 비교" lead={`관심 정책을 최대 ${MAX_COMPARE}개까지 나란히 비교해요`}
          actions={(
            <button type="button" className="sl-btn bx-btn-lg" onClick={() => setPicker(true)} disabled={!canAdd}>
              <Icon name="bookmark" size={18} /> 관심 정책에서 추가
            </button>
          )} />

        {selected.length === 0 ? (
          <div className="cp-empty">
            <b>비교할 정책이 없어요</b>
            <p>관심 정책에서 2개 이상 골라 지원 내용과 조건을 나란히 비교해 보세요.</p>
            <button type="button" className="sl-btn bx-btn sl-btn-primary" onClick={() => setPicker(true)}>관심 정책에서 추가</button>
          </div>
        ) : (
          <div className="cp-scroll bx-card">
            <table className="cp-table">
              <thead>
                <tr>
                  <th scope="col" className="cp-label">비교 항목</th>
                  {selected.map(p => (
                    <th key={p.id} scope="col">
                      <div className="cp-head">
                        <StatusBadge status={p.status}>{p.status in statusLabel ? undefined : '판정 정보 없음'}</StatusBadge>
                        <button type="button" className="cp-remove" aria-label={`${p.title} 비교에서 빼기`}
                          onClick={() => setIds(list => list.filter(id => id !== p.id))}><Icon name="x" size={18} /></button>
                      </div>
                      <Link to={`/benefits/${p.id}?compare=${ids.join(',')}`} className="cp-name">{p.title}</Link>
                      <small>{p.agency}</small>
                    </th>
                  ))}
                  {canAdd && (
                    <th scope="col" className="cp-add-col">
                      <button type="button" className="cp-add" onClick={() => setPicker(true)}>
                        <i><Icon name="plus" size={22} strokeWidth={1.8} /></i>정책 추가<small>최대 {MAX_COMPARE}개</small>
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
          {hasDuplicateWarning ? (
            <Alert tone="warn" title="함께 받을 수 없을 수 있는 조합이 있어요">
              중복 수혜에 &lsquo;?&rsquo;가 표시된 정책은 각 공고에서 함께 받을 수 있는지 꼭 확인해 주세요.
            </Alert>
          ) : (
            <Alert tone="warn" title="중복 수혜 제한이 등록되지 않은 조합이에요">
              등록된 제한 정보가 없다고 함께 받을 수 있다는 뜻은 아니에요. 각 공고에서 확인해 주세요.
            </Alert>
          )}
          <Alert title="내 상황 기준 비교">&lsquo;?&rsquo;는 정보가 부족해 판단하지 못한 조건이에요. 보완 질문에 답하면 다시 계산해요.</Alert>
        </div>

        <SatisfactionSurvey />
      </div>

      {picker && (
        <div className="cp-overlay" onClick={() => setPicker(false)}>
          <section className="cp-dialog" role="dialog" aria-modal="true" aria-labelledby="cp-dialog-title" onClick={e => e.stopPropagation()}>
            <div className="cp-dialog-head">
              <h2 id="cp-dialog-title">관심 정책에서 추가</h2>
              <button type="button" className="cp-remove" aria-label="닫기" onClick={() => setPicker(false)}><Icon name="x" size={18} /></button>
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
