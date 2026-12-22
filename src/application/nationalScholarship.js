import { useSyncExternalStore } from 'react';

// 국가장학금 신청 상태와 서류 체크를 브라우저(localStorage)에 임시로 저장합니다.
// 정책 상세·맞춤 혜택·마이페이지가 이 상태를 같이 써서, 한 곳에서 바꾸면 모두 바뀝니다.
// TODO(API) setStep → API-062 PATCH /me/applications/{applicationId}
//           toggleDoc → API-043 PUT /me/policies/{policyId}/documents/{documentId}

export const POLICY_ID = 'national-scholarship-1';

// 신청 단계: 마이페이지 APPLY_STEPS의 순서와 같아요 (0 준비 중 ~ 4 지급 완료)
const APPLIED = 1;
const SELECTED = 3;

// 마감 뒤에 꼭 내야 하는 서류. 성적증명서(n4)는 해당하는 사람만 내서 뺐어요.
const REQUIRED_DOCS = [
  ['n1', '가족관계증명서'],
  ['n2', '재학증명서'],
  ['n3', '가구원 정보제공 동의'],
];

const KEY = 'hb-national-scholarship';
const INITIAL = { step: 0, rejected: false, docs: { n1: true, n2: true, n3: false, n4: false } };
const listeners = new Set();

let state = load();

function load() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY));
    return { ...INITIAL, ...saved, docs: { ...INITIAL.docs, ...saved?.docs } };
  } catch {
    return INITIAL;
  }
}

function update(next) {
  state = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // 저장 공간을 못 쓰는 환경이면 화면 상태로만 유지해요.
  }
  listeners.forEach(fn => fn());
}

function subscribe(fn) {
  listeners.add(fn);
  // 다른 탭에서 바꿔도 화면이 같이 바뀌도록 합니다.
  const onStorage = event => {
    if (event.key !== KEY && event.key !== null) return;
    state = load();
    fn();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

export function useNationalScholarship() {
  return useSyncExternalStore(subscribe, () => state);
}

// value: 단계 번호(0~4) 또는 'rejected'(미선정). 미선정은 멈춘 단계를 그대로 둬요.
export function setStep(value) {
  update(value === 'rejected' ? { ...state, rejected: true } : { ...state, rejected: false, step: Number(value) });
}

export function toggleDoc(id) {
  update({ ...state, docs: { ...state.docs, [id]: !state.docs[id] } });
}

// 지금 어느 상황인지: before(신청 전) | docs(신청했지만 서류가 남음) | waiting(결과 대기) | finished(결과 나옴)
export function getProgress({ step, rejected, docs }) {
  const missing = REQUIRED_DOCS.filter(([id]) => !docs[id]).map(([, name]) => name);
  let phase = 'waiting';
  if (rejected || step >= SELECTED) phase = 'finished';
  else if (step < APPLIED) phase = 'before';
  else if (missing.length > 0) phase = 'docs';
  return { phase, missing, applied: phase !== 'before' };
}
