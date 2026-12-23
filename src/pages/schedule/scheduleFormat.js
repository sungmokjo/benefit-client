// 날짜는 'YYYY-MM-DD' 문자열로 다루고, 계산할 때도 UTC로 바꾸지 않아요.
export const weekdays = ['일', '월', '화', '수', '목', '금', '토'];
const DAY = 24 * 60 * 60 * 1000;

export function toKey(date) {
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${m}-${d}`;
}

export function parseKey(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function shortDate(key) {
  const date = parseKey(key);
  return `${date.getMonth() + 1}.${date.getDate()}(${weekdays[date.getDay()]})`;
}

// 달력에 보이는 6주(42칸)의 날짜를 만듭니다. 일요일부터 시작합니다.
export function buildMonth(year, month) {
  const first = new Date(year, month, 1);
  const start = new Date(year, month, 1 - first.getDay());
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

export function addDays(key, days) {
  const date = parseKey(key);
  return toKey(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days));
}

function diffDays(key, todayKey) {
  return Math.round((parseKey(key) - parseKey(todayKey)) / DAY);
}

export function dDay(key, todayKey) {
  const diff = diffDays(key, todayKey);
  return diff === 0 ? 'D-DAY' : diff > 0 ? `D-${diff}` : `D+${-diff}`;
}

export function urgency(key, todayKey) {
  const diff = diffDays(key, todayKey);
  return diff >= 0 && diff <= 7 ? 'urgent' : 'normal';
}

// 보는 사람의 시간대와 관계없이 한국 날짜를 '오늘'로 씁니다.
const koreaFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit',
});

export function koreaTodayKey() {
  const { year, month, day } = Object.fromEntries(koreaFormat.formatToParts(Date.now()).map(p => [p.type, p.value]));
  return `${year}-${month}-${day}`;
}

export const typeNames = { deadline: '마감', start: '시작', alert: '결과 발표', other: '일정' };
export const legendTypes = ['deadline', 'start', 'alert'];

const kindByType = {
  APPLY_START: 'start',
  APPLY_END: 'deadline',
  EXTRA_DEADLINE: 'deadline',
  RESULT_ANNOUNCEMENT: 'alert',
};

// 날짜순, 같은 날은 시각순. 시각이 없는 일정은 뒤로 보냅니다.
function compareEvents(a, b) {
  return a.date.localeCompare(b.date) || (a.time ?? '99:99').localeCompare(b.time ?? '99:99');
}

// API 응답의 events를 화면에서 쓰는 모양으로 바꿉니다. 날짜가 없는 항목은 놓을 곳이 없어 뺍니다.
export function toViewEvents(events) {
  return (events ?? [])
    .filter(event => /^\d{4}-\d{2}-\d{2}$/.test(event?.date ?? ''))
    .map((event, index) => {
      const { date, time, type, label, policyId, policyName } = event;
      const kind = Object.hasOwn(kindByType, type) ? kindByType[type] : 'other';
      // 서버는 날짜만 있는 일정을 자정으로 저장해서, 00:00은 시각이 없는 것으로 봐요.
      const clock = typeof time === 'string' ? time.slice(0, 5) : '';
      return {
        key: `${policyId}|${type}|${date}|${time}|${index}`,
        date,
        time: clock && clock !== '00:00' ? clock : null,
        kind,
        // 달력 칸은 두 줄에서 잘리므로 종류를 앞에 둡니다.
        chip: [typeNames[kind], policyName].filter(Boolean).join(' · '),
        title: [policyName, label || typeNames[kind]].filter(Boolean).join(' '),
        policyId,
      };
    })
    .sort(compareEvents);
}
