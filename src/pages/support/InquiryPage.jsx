import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import SiteLayout, { Breadcrumb, PageTools, SatisfactionSurvey } from '../../components/layout/SiteLayout.jsx';
import './InquiryPage.css';

// Figma U23 1:1 문의 작성
const types = [
  ['result', '판정 결과'],
  ['policy', '정책 정보 오류'],
  ['account', '회원·계정'],
  ['privacy', '개인정보'],
  ['etc', '기타'],
];
const TITLE_MAX = 50;
const BODY_MAX = 1000; // Figma에 글자 수 제한이 없어서 임시로 정했어요.
const FILE_MAX = 3;
const USER_EMAIL = 'jiwon.lee@example.com'; // 로그인 사용자 목업

export default function InquiryPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initialType = types.some(([key]) => key === params.get('type')) ? params.get('type') : 'result';
  const [type, setType] = useState(initialType);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [files, setFiles] = useState([]);
  const [byEmail, setByEmail] = useState(true);
  const [errors, setErrors] = useState({});
  const [done, setDone] = useState(false);
  const [toast, setToast] = useState('');
  const fileInput = useRef(null);
  const titleInput = useRef(null);
  const bodyInput = useRef(null);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(''), 2400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function addFiles(event) {
    const picked = Array.from(event.target.files ?? []);
    event.target.value = '';
    const allowed = picked.filter(f => f.type.startsWith('image/') || f.type === 'application/pdf');
    const next = [...files, ...allowed].slice(0, FILE_MAX);
    setFiles(next);
    if (allowed.length < picked.length) setToast('이미지와 PDF 파일만 올릴 수 있어요');
    else if (files.length + allowed.length > FILE_MAX) setToast(`파일은 ${FILE_MAX}개까지 올릴 수 있어요`);
  }

  function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = '제목을 입력해 주세요.';
    if (!body.trim()) nextErrors.body = '내용을 입력해 주세요.';
    setErrors(nextErrors);
    if (nextErrors.title) { titleInput.current?.focus(); return; }
    if (nextErrors.body) { bodyInput.current?.focus(); return; }
    setDone(true); // 문의 등록 API가 생기면 여기서 보냅니다.
    window.scrollTo(0, 0);
  }

  const typeLabel = types.find(([key]) => key === type)[1];

  return (
    <SiteLayout>
      <div className="sl-wrap iq">
        <Breadcrumb items={[['고객지원', '/support'], ['1:1 문의']]} />
        <div className="iq-title-row">
          <div>
            <h1>1:1 문의하기</h1>
            <p className="iq-sub">답변은 평일 기준 2일 안에 드려요. 정책 정보 오류는 정책 상세에서 신고해 주세요.</p>
          </div>
          <PageTools onShare={setToast} />
        </div>

        {done ? (
          <section className="iq-form iq-done" aria-live="polite">
            <h2>문의를 등록했어요</h2>
            <p>답변은 평일 기준 2일 안에 알림함{byEmail ? `과 이메일(${USER_EMAIL})` : ''}로 알려드려요.</p>
            <dl>
              <div><dt>문의 유형</dt><dd>{typeLabel}</dd></div>
              <div><dt>제목</dt><dd>{title}</dd></div>
              <div><dt>첨부 파일</dt><dd>{files.length ? `${files.length}개` : '없음'}</dd></div>
            </dl>
            <div className="iq-actions">
              <Link className="sl-btn sl-btn-primary" to="/support">고객센터로 가기</Link>
            </div>
          </section>
        ) : (
          <form className="iq-form" onSubmit={submit} noValidate>
            <fieldset className="iq-field iq-types">
              <legend>문의 유형 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></legend>
              <div className="iq-type-row">
                {types.map(([key, label]) => (
                  <label key={key} className={type === key ? 'is-active' : ''}>
                    <input type="radio" name="iq-type" value={key} checked={type === key} onChange={() => setType(key)} />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="iq-field">
              <label htmlFor="iq-title">제목 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></label>
              <input id="iq-title" ref={titleInput} value={title} maxLength={TITLE_MAX}
                onChange={e => { setTitle(e.target.value); setErrors(p => ({ ...p, title: undefined })); }}
                placeholder="예) 학자금 지원구간을 모를 때 판정이 어떻게 되나요?"
                aria-invalid={!!errors.title} aria-describedby="iq-title-help" />
              <small id="iq-title-help" className={errors.title ? 'iq-error' : ''}>
                {errors.title ?? `${title.length} / ${TITLE_MAX}자`}
              </small>
            </div>

            <div className="iq-field">
              <label htmlFor="iq-body">내용 <em aria-hidden="true">*</em><span className="iq-hidden">(필수)</span></label>
              <textarea id="iq-body" ref={bodyInput} value={body} maxLength={BODY_MAX} rows={8}
                onChange={e => { setBody(e.target.value); setErrors(p => ({ ...p, body: undefined })); }}
                placeholder={'예) 국가장학금 판정 결과가 ‘추가 정보 확인 필요’로 나와요.\n지원구간을 아직 통지받지 못했는데 신청은 해도 되나요?'}
                aria-invalid={!!errors.body} aria-describedby="iq-body-help" />
              <small id="iq-body-help" className={errors.body ? 'iq-error' : ''}>
                {errors.body ?? `${body.length} / ${BODY_MAX}자`}
              </small>
            </div>

            <div className="iq-field">
              <span className="iq-label" id="iq-file-label">첨부 파일</span>
              <div className="iq-file-row">
                <button type="button" className="sl-btn" onClick={() => fileInput.current?.click()} disabled={files.length >= FILE_MAX}
                  aria-describedby="iq-file-help">파일 선택</button>
                <small id="iq-file-help">이미지·PDF {FILE_MAX}개까지, 개인정보가 보이지 않게 가려 주세요.</small>
                <input ref={fileInput} type="file" accept="image/*,application/pdf" multiple hidden onChange={addFiles} aria-labelledby="iq-file-label" />
              </div>
              {files.length > 0 && (
                <ul className="iq-files">
                  {files.map((f, i) => (
                    <li key={`${f.name}-${i}`}>
                      <span>{f.name}</span>
                      <small>{Math.max(1, Math.round(f.size / 1024)).toLocaleString()}KB</small>
                      <button type="button" onClick={() => setFiles(prev => prev.filter((_, j) => j !== i))} aria-label={`${f.name} 삭제`}>삭제</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <label className="iq-check">
              <input type="checkbox" checked={byEmail} onChange={e => setByEmail(e.target.checked)} />
              답변을 이메일({USER_EMAIL})로도 받을게요
            </label>

            <div className="iq-actions">
              <button type="button" className="sl-btn" onClick={() => navigate('/support')}>취소</button>
              <button type="submit" className="sl-btn sl-btn-primary">문의 등록</button>
            </div>
          </form>
        )}

        <SatisfactionSurvey />
      </div>
      {toast && <div className="sl-toast" role="status">{toast}</div>}
    </SiteLayout>
  );
}
