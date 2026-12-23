import useApi from '../../api/useApi.js';
import { Tag } from '../benefits/ui/BenefitsUi.jsx';
import {
  readContent, readEffectiveDate, readListedTermsVersion, readVersion, readVersionList, termsPath, termsVersionPath,
} from './legalDocument.js';

// 현재 시행 중인 이용약관. 버전 없이 부르는 것이 400·404로 거절되면, 공개 약관 목록의 버전을 붙여 다시 불러요.
function useCurrentTerms() {
  const direct = useApi(termsPath);
  const needsVersion = [400, 404].includes(direct.error?.status);
  const list = useApi(needsVersion ? '/terms' : null);
  const listedVersion = needsVersion ? readListedTermsVersion(list.data) : null;
  const byVersion = useApi(listedVersion ? termsVersionPath(listedVersion) : null);

  function reload() {
    direct.reload();
    list.reload();
    byVersion.reload();
  }

  if (!needsVersion) return { data: direct.data, error: direct.error, loading: direct.loading, listedVersion, reload };
  if (listedVersion) {
    return { data: byVersion.data, error: byVersion.error, loading: byVersion.loading, listedVersion, reload };
  }
  return { data: undefined, error: list.loading ? undefined : direct.error, loading: list.loading, listedVersion, reload };
}

// 서버에서 받는 이용약관. 실패해도 화면에 저장된 예시 문구·시행일·버전으로 대신하지 않아요.
export default function ServerTermsArticle({ label, selected, onSelect }) {
  const current = useCurrentTerms();
  const versions = useApi(`${termsPath}/versions`);
  const isCurrent = selected === 'current';
  const other = useApi(isCurrent ? null : termsVersionPath(selected));

  const currentVersion = readVersion(current.data?.version) ?? current.listedVersion;
  const options = readVersionList(versions.data)
    .filter(item => item.version !== currentVersion || item.version === selected);

  const selectedItem = options.find(item => item.version === selected);
  const shown = isCurrent ? current : other;
  // 서버가 요청한 것과 다른 버전을 돌려주면, 고른 버전의 본문인 것처럼 보여 주지 않아요.
  const receivedVersion = readVersion(shown.data?.version);
  const mismatched = !isCurrent && !!receivedVersion && receivedVersion !== selected;
  const content = mismatched ? null : readContent(shown.data);
  const shownVersion = isCurrent ? currentVersion : selected;
  const effective = readEffectiveDate(shown.data) ?? selectedItem?.effective;
  const meta = [effective && `시행일 ${effective}`, shownVersion && `버전 ${shownVersion}`].filter(Boolean).join(' · ');

  return (
    <article className="tm-doc">
      <header className="tm-doc-head">
        <div>
          <h2>{label}</h2>
          {!shown.loading && content && meta && <p>{meta}</p>}
        </div>
        {options.length > 0 && (
          <select value={selected} onChange={e => onSelect(e.target.value)} aria-label="다른 버전 보기">
            <option value="current">{isCurrent ? '다른 버전 보기' : '현재 버전으로 돌아가기'}</option>
            {options.map(item => (
              <option key={item.version} value={item.version}>
                버전 {item.version}{item.effective ? ` (${item.effective})` : ''}{item.upcoming ? ' · 시행 예정' : ''}
              </option>
            ))}
          </select>
        )}
      </header>

      {versions.error && (
        <div className="tm-box tm-versions-error" role="status">
          <p>
            다른 버전 목록을 불러오지 못했어요.{' '}
            <button type="button" onClick={versions.reload}>목록 다시 불러오기</button>
          </p>
        </div>
      )}

      {!isCurrent && (
        <div className="tm-box">
          <b>선택한 버전 {selectedItem?.upcoming && <Tag tone="line">시행 예정</Tag>}</b>
          <p>
            버전 {selected} 보기를 선택했어요. {!selectedItem?.upcoming && !currentVersion && '현재 시행본인지 확인하지 못했어요. '}
            {(selectedItem?.upcoming || (currentVersion && currentVersion !== selected)) && '지금 시행 중인 버전이 아니에요. '}
            <button type="button" onClick={() => onSelect('current')}>현재 버전 보기</button>
          </p>
        </div>
      )}

      {shown.loading && <p className="tm-status" role="status">약관을 불러오고 있어요…</p>}
      {!shown.loading && !content && (
        <div className="tm-box" role="alert">
          <b>약관을 불러오지 못했어요</b>
          <p>
            {shown.error?.message ?? '서버에서 약관 본문을 받지 못했어요.'}{' '}
            <button type="button" onClick={shown.reload}>다시 시도</button>
          </p>
        </div>
      )}
      {!shown.loading && content && <p className="tm-content">{content}</p>}
    </article>
  );
}
