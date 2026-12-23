import { useEffect, useRef, useState } from 'react';
import { api } from '../../api/memberApi.js';
import useApi from '../../api/useApi.js';
import ErrorNotice from './ErrorNotice.jsx';

// 동의가 필요한 항목 하나만 현재 약관으로 보여 주고, 직접 체크해야 저장해요.
// focusRequest: 0보다 크면, 값이 바뀔 때마다 이 카드로 포커스를 옮겨요.
export default function ConsentStep({ type, lead, focusRequest = 0, onAgreed }) {
  const cardRef = useRef(null);
  const terms = useApi('/terms');
  const [isChecked, setIsChecked] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [failure, setFailure] = useState(null);
  const term = terms.data?.items?.find(item => item.type === type);

  useEffect(() => {
    if (focusRequest) cardRef.current?.focus();
  }, [focusRequest]);

  async function agree() {
    setIsSaving(true);
    setFailure(null);
    try {
      const { data } = await api.put('/me/consents', { consents: [{ type, version: term.version, agreed: true }] });
      if (!data?.consents?.some(consent => consent.type === type && consent.agreed)) {
        throw new Error('동의가 저장되지 않았어요. 다시 시도해 주세요.');
      }
      onAgreed(type);
    } catch (error) {
      // 보낸 약관 버전이 지난 것이면 400이에요. 최신 약관을 다시 보여 주고 새로 동의받아요.
      if (error.status === 400) {
        setIsChecked(false);
        setFailure({ message: '약관이 바뀌었을 수 있어 다시 불러왔어요. 내용을 확인하고 동의해 주세요.' });
        terms.reload();
      } else {
        setFailure(error);
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section ref={cardRef} tabIndex={-1} className="dr-box" aria-labelledby={`dr-consent-${type}`}>
      <h2 id={`dr-consent-${type}`}>{term?.title ?? '동의 확인'}</h2>
      <p>{lead}</p>
      {terms.loading && <p role="status">약관을 불러오고 있어요.</p>}
      {!terms.loading && !term && (
        <ErrorNotice errors={[terms.error ?? { message: '동의할 약관을 확인하지 못했어요.' }]}>
          <button type="button" className="sl-btn" onClick={terms.reload}>약관 다시 불러오기</button>
        </ErrorNotice>
      )}
      {term && (
        <>
          <dl>
            {[
              ['내용', term.summary],
              ['수집 항목', term.items?.join(', ')],
              ['목적', term.purpose],
              ['보유 기간', term.retention],
              ['버전', term.version],
            ].filter(([, value]) => value).map(([head, value]) => (
              <div key={head}><dt>{head}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <label className="dr-check">
            <input type="checkbox" checked={isChecked} onChange={e => setIsChecked(e.target.checked)} />
            <span>위 내용을 확인했고 동의해요.</span>
          </label>
          <ErrorNotice errors={failure ? [failure] : []} />
          <button type="button" className="sl-btn sl-btn-primary" disabled={!isChecked || isSaving} onClick={agree}>
            {isSaving ? '저장하는 중…' : '동의 저장'}
          </button>
        </>
      )}
    </section>
  );
}
