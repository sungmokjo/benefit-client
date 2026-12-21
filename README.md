# 혜택바로 (Frontend)

청년이 받을 수 있는 정책·혜택을 찾아 주고, 신청 일정과 서류까지 챙겨 주는 웹 서비스 **혜택바로**의 프론트엔드 저장소입니다.

| 구분 | 사용 기술 |
|---|---|
| 빌드 도구 | Vite 8 |
| UI | React 19 |
| 라우팅 | React Router 7 (`react-router-dom`) |
| 스타일 | Tailwind CSS 4 + daisyUI 5 |
| 코드 검사 | ESLint |

이 문서는 프론트엔드가 처음인 팀원도 바로 작업을 시작할 수 있도록 정리한 안내서입니다.

---

## 1. 시작하기

```bash
# 1) 저장소 받기
git clone https://github.com/sungmokjo/benefit-client.git
cd benefit-client

# 2) 패키지 설치 (react-router-dom, Tailwind, daisyUI 모두 같이 설치됩니다)
npm install

# 3) 개발 서버 실행
npm run dev
```

터미널에 뜨는 주소(예: `http://localhost:5173`)를 브라우저에서 열면 화면을 확인할 수 있습니다.
코드를 수정하고 저장하면 브라우저가 자동으로 새로고침됩니다.

| 명령어 | 하는 일 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 배포용 빌드 (PR 올리기 전에 한 번 돌려 보세요) |
| `npm run lint` | 코드 규칙 검사 |
| `npm run preview` | 빌드 결과를 로컬에서 미리 보기 |

---

## 2. 폴더 구조

```
src/
├── pages/                  # 화면은 전부 여기에, 담당 기능별 폴더로 나눕니다
│   ├── auth/               # 로그인, 회원가입
│   ├── mypage/             # 마이페이지
│   ├── main/               # 메인
│   └── ...                 # 새 화면은 새 폴더를 만들어 추가
├── App.jsx                 # 라우트를 모아서 연결 (건드릴 일 거의 없음)
├── App.css                 # App.jsx 전용 스타일
├── main.jsx                # React 앱의 시작점 (건드릴 일 거의 없음)
└── index.css               # Tailwind·daisyUI 불러오기 + 전역 스타일
```

**규칙: 본인이 맡은 폴더 안의 파일만 수정하세요.**
`App.jsx`, `index.css`처럼 여러 사람이 같이 쓰는 파일이나 다른 사람 폴더를 고쳐야 할 때는 미리 이야기하고, 따로 PR로 올립니다.

---

## 3. 새 페이지 추가하기

라우트는 `App.jsx`에 직접 적지 않습니다. 페이지 폴더 안에 `이름.routes.js` 파일을 만들면 `App.jsx`가 자동으로 모아서 연결합니다. 그래서 여러 사람이 동시에 페이지를 추가해도 `App.jsx`에서 충돌이 나지 않습니다.

```js
// src/pages/schedule/schedule.routes.js
import SchedulePage from "./SchedulePage.jsx";

export default [
  { path: "/application-schedule", Component: SchedulePage },
];
```

| 항목 | 설명 |
|---|---|
| `path` | 브라우저 주소 |
| `Component` | 보여 줄 페이지 컴포넌트 |
| `navLabel` (선택) | 임시 상단 메뉴에 보일 이름 |
| `navTo` (선택) | 임시 메뉴를 눌렀을 때 갈 주소 (`path`에 `:id` 같은 값이 있을 때 사용) |

화면 상단의 텍스트 메뉴는 초기 스켈레톤 화면에서만 보이는 **임시 메뉴**입니다. 실제 화면은 디자인에 맞는 머리글을 씁니다.

---

## 4. 디자인 입히는 방법 (Tailwind + daisyUI)

`className`에 Tailwind 클래스나 daisyUI 컴포넌트 클래스를 넣어서 꾸밉니다.

```jsx
// Before
<button>가입하기</button>

// After (daisyUI 버튼 스타일 적용)
<button className="btn btn-primary">가입하기</button>
```

- Tailwind 클래스 찾기: https://tailwindcss.com/docs
- daisyUI 컴포넌트 목록: https://daisyui.com/components/
- 디자인 기준은 팀 Figma 시안입니다. PR 제목이나 설명에 Figma 화면 번호(예: U02, M01)를 적어 주세요.

### Tailwind 4 설정 주의

Tailwind 4부터는 설정을 `tailwind.config.js`가 아니라 `src/index.css`에서 합니다.
`index.css` 맨 위는 아래처럼 되어 있습니다.

```css
@import "tailwindcss";
@plugin "daisyui" {
  themes: light --default;
  exclude: alert;
}

@layer base {
  h1, h2, h3, h4 { font-weight: 700; }
}
```

| 설정 | 이유 |
|---|---|
| `themes: light --default` | 라이트 테마만 씁니다. PC가 다크 모드여도 배경이 검게 바뀌지 않습니다. |
| `exclude: alert` | daisyUI `alert` 컴포넌트는 쓰지 않습니다. `alert`라는 클래스 이름을 다른 용도로 쓰는 화면과 겹치기 때문입니다. |
| `h1`~`h4` 굵기 700 | 기본 스타일 초기화(preflight) 뒤에도 제목이 굵게 보이게 합니다. |

- 예전(v3) 문법인 `@tailwind base;`, `@tailwind components;`, `@tailwind utilities;`는 쓰지 마세요. 클래스가 하나도 적용되지 않습니다.
- `tailwind.config.js`는 Tailwind 4에서 자동으로 읽지 않습니다. 색상 같은 테마를 바꾸고 싶으면 `index.css`에 `@theme { ... }`로 적습니다.
- 인터넷 예제나 AI 답변이 v3 방식(`tailwind.config.js`의 `plugins: [require("daisyui")]` 등)이면 v4 방식으로 바꿔서 쓰세요.
- Tailwind는 기본 스타일 초기화(preflight)를 켭니다. 제목 크기, 기본 여백, 목록 점·번호, 버튼 테두리가 없는 상태에서 시작하니, 필요한 모양은 클래스로 직접 넣어 주세요. (예: 목록 점은 `list-disc pl-5`, 번호는 `list-decimal pl-5`)
- 위 설정을 바꾸면 모든 페이지에 영향이 가니, 팀에 먼저 이야기해 주세요.

**AI(클로드)에게 물어볼 때 팁**
- "src/pages/auth/LoginPage.jsx에서 로그인 버튼을 daisyUI로 바꿔줘"
- "Tailwind 4, daisyUI 5 기준으로 알려줘"

처럼 **파일 경로 + 원하는 요소 + 버전**을 콕 집어서 물어보면 훨씬 정확한 답을 받을 수 있습니다.

---

## 5. 작업 순서 (브랜치 · PR)

1. `develop` 브랜치를 최신으로 받습니다.
   ```bash
   git checkout develop
   git pull origin develop
   ```
2. 작업용 브랜치를 새로 만듭니다. (예: `feat/mypage`, `fix/tailwind-v4`)
   ```bash
   git checkout -b feat/기능이름
   ```
3. 본인 폴더에서 작업하고 `npm run dev`로 화면을 확인합니다.
4. 올리기 전에 `npm run lint`, `npm run build`가 통과하는지 확인합니다.
5. 커밋하고 푸시한 뒤, GitHub에서 **`develop`을 대상으로** PR을 올립니다. (`main`이 아닙니다)
6. 팀원 리뷰를 받고 머지합니다.

커밋 메시지는 앞에 종류를 붙입니다.

| 접두어 | 언제 |
|---|---|
| `feat:` | 새 화면·기능 |
| `fix:` | 버그 수정 |
| `style:` | 디자인만 수정 |
| `docs:` | 문서 수정 |
| `chore:` | 설정·기타 |

---

## 6. 자주 겪을 수 있는 문제

| 증상 | 원인 / 해결 |
|---|---|
| 화면이 하얗게 나옴 | 콘솔(F12) 에러 메시지 확인, 오타나 태그 안 닫힌 곳 확인 |
| `Cannot find module ...` | `npm install`을 다시 실행 |
| 저장해도 화면이 안 바뀜 | 터미널에서 `npm run dev`가 켜져 있는지 확인 |
| 새 페이지 주소로 가면 빈 화면 | `이름.routes.js` 파일 이름이 `.routes.js`로 끝나는지, `export default [...]` 배열로 내보냈는지 확인 |
| Tailwind/daisyUI 클래스가 적용 안 됨 | `src/index.css` 맨 위가 `@import "tailwindcss";`와 `@plugin "daisyui" { ... }`인지 확인 (v3 문법 `@tailwind ...` 쓰면 안 됨) |
| 목록 점·번호, 제목 크기가 사라짐 | Tailwind 기본 스타일 초기화 때문입니다. `list-disc`, `text-xl` 같은 클래스로 직접 넣어 주세요 |
| 화면이 검게 나옴 | `index.css`의 daisyUI 설정에 `themes: light --default;`가 있는지 확인 |
| 배포(Vercel)에서만 에러 | 파일 이름 대소문자 확인 (`Main.jsx`와 `main.jsx`는 배포 서버에서 다른 파일로 봅니다) |

---

궁금한 점은 꼭 물어보기
