import { api, pinAccount } from '../../api/memberApi.js';
import randomId from '../../api/randomId.js';
import { regions as localRegions } from './regionData.js';
import { serverWhy, steps as localSteps } from './situationData.js';

// 상황 입력 화면과 서버(API-013 ~ 018)를 이어 주는 함수들입니다.
// - 서버가 질문을 주는 단계는 그 질문을 쓰고, 아직 비어 있는 단계는 화면에 있던 질문을 그대로 보여 줘요.
// - 서버에 없는 질문의 답은 보낼 곳이 없어서 이 브라우저 탭에만 남아요.

// 서버 질문(key)과 짝이 되는 화면 질문. 값의 모양이 달라서 따로 바꿔 줘요.
const paired = { birthYearMonth: 'birth', regionCode: 'region' };
// 서버가 다른 단계에서 같은 걸 묻는 화면 질문. 두 번 묻지 않게 서버 질문만 남겨요. (화면은 1단계, 서버는 7단계)
const askedElsewhere = { marriage: 'maritalStatus' };

// 서버의 선택지에는 '모름'이 없지만 답으로는 받아요. 판정할 때는 답하지 않은 조건으로 봐요.
const unknownOption = { value: 'UNKNOWN', label: '모름' };

function toQuestion(q) {
  const base = { id: q.key, serverKey: q.key, title: q.label, why: q.helpText || serverWhy[q.key], optional: !q.required };
  // 서버가 정한 조건에 맞을 때만 보여 줘요. (예: 학년은 재학·휴학·졸업 예정일 때)
  if (q.showIf) base.skipIf = answers => !q.showIf.in.includes(answers[q.showIf.field]);
  if (q.options?.length) {
    const multiple = q.inputType === 'MULTI_SELECT';
    // 이미 '모름'이나 '응답 안 함'을 고를 수 있으면 더하지 않아요.
    const canSkip = q.options.some(o => ['UNKNOWN', 'DECLINED'].includes(o.value));
    const options = q.required || multiple || canSkip ? q.options : [...q.options, unknownOption];
    return { ...base, options, multiple, cols: Math.min(options.length, 3) };
  }
  return { ...base, type: 'input', inputType: q.inputType, canBeUnknown: !q.required };
}

function mergeStep(local, server) {
  const questions = server?.questions ?? [];
  const extra = questions.filter(q => !paired[q.key]).map(toQuestion);
  const hasPaired = local.questions.some(q => Object.values(paired).includes(q.id));
  if (hasPaired) return { ...local, questions: [...local.questions, ...extra] };
  return extra.length ? { ...local, questions: extra } : local;
}

// 서버 지역 코드에 있는 시·군·구를 화면 목록에 더해요. (예: 서버에만 있는 '수원시 장안구')
function mergeRegions(codes) {
  const merged = { ...localRegions };
  codes.forEach(sido => {
    const names = (sido.children ?? []).map(c => c.name);
    merged[sido.name] = [...new Set([...(merged[sido.name] ?? []), ...names])];
  });
  return merged;
}

function regionCodeOf(codes, answers) {
  const sido = codes.find(s => s.name === answers.sido);
  const children = sido?.children ?? [];
  const sigungu = children.find(c => c.name === answers.sigungu);
  if (sigungu) return sigungu.code;
  // 세종처럼 아래 단계가 없는 곳은 시·도 코드를 그대로 써요.
  return sido && !children.length && answers.sigungu === '전체' ? sido.code : null;
}

function answersFromProfile(profile, form) {
  const flat = Object.assign({}, ...Object.values(profile?.answers ?? {}));
  const answers = {};
  const birth = /^(\d{4})-(\d{2})/.exec(flat.birthYearMonth ?? '');
  if (birth) {
    answers.birthYear = birth[1];
    answers.birthMonth = String(Number(birth[2]));
  }
  form.regionCodes.forEach(sido => {
    if (sido.code === flat.regionCode) Object.assign(answers, { sido: sido.name, sigungu: '전체' });
    const child = sido.children?.find(c => c.code === flat.regionCode);
    if (child) Object.assign(answers, { sido: sido.name, sigungu: child.name });
  });
  form.steps.flatMap(s => s.questions).forEach(q => {
    const saved = flat[q.serverKey];
    // 보완 질문에서 답한 금액은 { mode: 'AMOUNT', amount }로 저장돼 있어서, 입력칸에 보이게 숫자만 꺼내요.
    if (q.serverKey && saved !== undefined && saved !== null) answers[q.id] = saved.mode === 'AMOUNT' ? saved.amount : saved;
  });
  return answers;
}

// 고른 지역이 서버 지역 코드에 아직 없으면 그 이름을 돌려줘요. 없으면 null이에요.
export function unsupportedRegion(answers, form) {
  if (!form.serverKeys.has('regionCode') || !answers.sigungu || regionCodeOf(form.regionCodes, answers)) return null;
  return `${answers.sido} ${answers.sigungu}`;
}

function buildForm(serverSteps, regionCodes) {
  const serverKeys = new Set(serverSteps.flatMap(s => s.questions ?? []).map(q => q.key));
  return {
    steps: localSteps.map(s => {
      const local = { ...s, questions: s.questions.filter(q => !serverKeys.has(askedElsewhere[q.id])) };
      return mergeStep(local, serverSteps.find(x => x.step === s.serverStep));
    }),
    serverKeys,
    regionCodes,
    regions: mergeRegions(regionCodes),
  };
}

// 질문 목록과 지역 코드, (로그인했으면) 전에 저장한 답을 함께 불러옵니다.
export async function loadForm(isMember) {
  try {
    const [questions, codes, profile] = await Promise.all([
      api.get('/onboarding/questions'),
      api.get('/codes/regions'),
      isMember ? api.get('/me/profile') : null,
    ]);
    const form = buildForm(questions.data.steps ?? [], codes.data ?? []);
    return { ...form, savedAnswers: answersFromProfile(profile?.data, form) };
  } catch (error) {
    // API 주소가 없는 배포에서만 화면에 있는 질문으로 보여 줘요. 다른 오류는 그대로 알려요.
    if (error.code === 'CONFIG_ERROR') return { ...buildForm([], []), savedAnswers: {} };
    throw error;
  }
}

// 한 단계의 답을 서버가 받는 모양으로 바꿉니다. { birthYearMonth: '2003-05', regionCode: '11110', ... }
function toServerAnswers(step, answers, form) {
  const out = {};
  const visible = step.questions.filter(q => !q.skipIf?.(answers));
  visible.forEach(q => {
    if (q.id === 'birth' && form.serverKeys.has('birthYearMonth') && answers.birthYear && answers.birthMonth) {
      out.birthYearMonth = `${answers.birthYear}-${answers.birthMonth.padStart(2, '0')}`;
    }
    if (q.id === 'region' && form.serverKeys.has('regionCode') && answers.sigungu) {
      // 서버에 아직 없는 지역은 빼고 저장해요. 화면에서 따로 안내합니다(unsupportedRegion).
      const code = regionCodeOf(form.regionCodes, answers);
      if (code) out.regionCode = code;
    }
    const value = answers[q.id];
    if (q.serverKey && value !== undefined && value !== '') {
      // 숫자가 아닌 답(보완 질문의 '모름' { mode: 'UNKNOWN' } 등)은 지워지지 않게 받은 그대로 보내요.
      const isNumber = ['NUMBER', 'AMOUNT'].includes(q.inputType) && Number.isFinite(Number(value));
      out[q.serverKey] = isNumber ? Number(value) : value;
    }
  });
  return out;
}

export async function saveStep(step, answers, form) {
  const body = toServerAnswers(step, answers, form);
  // 답을 모두 지웠을 때도 보내야 서버에 남은 예전 답이 지워져요. 한 번도 답하지 않은 단계는 보내지 않아요.
  const wasAnswered = step.questions.some(q => q.serverKey && answers[q.id] !== undefined);
  if (Object.keys(body).length || wasAnswered) await api.put(`/me/onboarding/steps/${step.serverStep}`, { answers: body });
}

// 단계를 저장했을 때 서버에 들어간 답의 이름들. 서버에 없는 질문과 아직 준비 중인 지역은 빠져요.
export function savedNames(step, answers, form) {
  return step.questions.flatMap(q => {
    if (q.serverKey) return [q.id];
    if (q.id === 'birth' && form.serverKeys.has('birthYearMonth') && answers.birthYear && answers.birthMonth) return ['birthYear', 'birthMonth'];
    if (q.id === 'region' && form.serverKeys.has('regionCode') && regionCodeOf(form.regionCodes, answers)) return ['sido', 'sigungu'];
    return [];
  });
}

// 모든 단계를 저장하고 판정을 요청합니다. 로그인 전에 입력한 답도 여기서 한꺼번에 보내요.
// onStepSaved: 한 단계를 저장할 때마다 불러요. 도중에 실패해도 저장된 단계를 알 수 있어요.
export async function completeOnboarding(answers, form, onStepSaved) {
  // 저장하는 도중 계정이 바뀌면 남은 단계와 판정 요청을 보내지 않아요.
  const ensureSameAccount = pinAccount();
  for (const step of form.steps) {
    ensureSameAccount();
    await saveStep(step, answers, form);
    onStepSaved(step);
  }
  ensureSameAccount();
  await api.post('/me/onboarding/complete', undefined, { 'Idempotency-Key': randomId() });
}
