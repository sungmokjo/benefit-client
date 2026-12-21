# YACHA (Frontend)

토론 + 미니게임을 즐기는 웹 서비스의 프론트엔드 저장소입니다.
**Vite 8 + React 19 + Tailwind CSS 4 + daisyUI 5** 스택으로 만들어졌습니다.

이 문서는 프론트엔드가 처음인 팀원분들도 바로 작업을 시작할 수 있도록 정리한 안내서입니다.

---

## 1. 시작하기
```bash
# 1) 프로젝트 폴더로 이동
cd 프로젝트폴더

# 2) 필요한 패키지 설치
npm install
npm install react-router-dom

# 3) 개발 서버 실행
npm run dev
```

터미널에 뜨는 주소(예: `http://localhost:5173`)를 브라우저에서 열면 화면을 확인할 수 있습니다.
코드를 수정하고 저장하면 브라우저가 자동으로 새로고침됩니다.

---

## 2. 폴더 구조

```
src/
├── pages/
│   ├── auth/              # 회원가입, 로그인
│   │   ├── SignupPage.jsx
│   │   └── LoginPage.jsx
│   ├── mypage/            # 마이페이지
│   │   └── MyPage.jsx
│   ├── main/               # 메인 화면, 토론 대기방
│   │   ├── MainPage.jsx
│   │   └── WaitingRoomPage.jsx
│   ├── minigame/           # 미니게임
│   │   └── MinigamePage.jsx
│   ├── debate/             # 토론(채팅) 화면
│   │   └── DebaterRoomPage.jsx
│   └── admin/              # 관리자 페이지
│       └── AdminPage.jsx
├── App.jsx                 # 페이지 이동(라우팅) 및 상단 메뉴
├── App.css                 # App.jsx 전용 스타일
├── main.jsx                  # React 앱의 시작점 (건드릴 일 거의 없음)
└── index.css                 # Tailwind·daisyUI 불러오기 (건드릴 일 거의 없음)
```

**규칙: 본인이 맡은 폴더 안의 파일만 수정하세요.**
다른 사람 폴더를 고쳐야 할 일이 생기면 미리 이야기하고 진행합니다.

---

## 3. 페이지 ↔ 주소(URL) 연결

| 주소 | 페이지 (파일) | 담당 |
|---|---|---|
| `/` | 메인 화면 (`MainPage.jsx`) |
| `/register` | 회원가입 (`SignupPage.jsx`) |
| `/login` | 로그인 (`LoginPage.jsx`) |
| `/mypage` | 마이페이지 (`MyPage.jsx`) |
| `/waiting-room` | 토론 대기방 (`WaitingRoomPage.jsx`) |
| `/debate-room` | 토론(채팅) 화면 (`DebaterRoomPage.jsx`) |
| `/minigame` | 미니게임 (`MinigamePage.jsx`) |
| `/admin` | 관리자 페이지 (`AdminPage.jsx`) |

새 페이지가 필요하면 `App.jsx`에 `<Route>` 한 줄만 추가하면 됩니다.
화면 상단의 텍스트 링크(회원가입, 로그인 등)를 눌러서 페이지를 이동하며 확인할 수 있습니다.

---

## 4. 지금 코드 상태

지금 짜여있는 코드는 **디자인이 하나도 안 된 뼈대(스켈레톤) 상태**입니다.
일부러 이렇게 만들었습니다.

1. 각자 맡은 화면에 필요한 `input`, `button` 같은 요소가 어떤 게 있는지 한눈에 보이게 하려고
2. 디자인 시안을 보면서 본인 스타일대로 자유롭게 꾸밀 수 있게 하려고

각 페이지 파일을 열어보면 아래처럼 **주석**으로 어떤 기능인지 표시해뒀습니다.

```jsx
{/* 닉네임 입력 + 중복확인 */}
<div className="mb-2">
  <input type="text" placeholder="닉네임을 입력하세요" />
  <button>중복확인</button>
</div>
```

---

## 5. 디자인 입히는 방법 (Tailwind + daisyUI)

지금은 `p-4`, `mb-2` 같은 최소한의 여백 클래스만 있습니다.
아래처럼 클래스를 추가하면서 꾸미면 됩니다.

```jsx
// Before
<button>가입하기</button>

// After (daisyUI 버튼 스타일 적용)
<button className="btn btn-primary">가입하기</button>
```

daisyUI 컴포넌트 목록: https://daisyui.com/components/

**Tailwind 4 설정 주의**
Tailwind 4부터는 설정을 `tailwind.config.js`가 아니라 `src/index.css`에서 합니다.
`index.css` 맨 위가 아래 두 줄인지 확인하세요.

```css
@import "tailwindcss";
@plugin "daisyui";
```

- 예전(v3) 문법인 `@tailwind base;`, `@tailwind components;`, `@tailwind utilities;`는 쓰지 마세요. 클래스가 하나도 적용되지 않습니다.
- `tailwind.config.js`는 Tailwind 4에서 자동으로 읽지 않습니다. 색상 같은 테마를 바꾸고 싶으면 `index.css`에 `@theme { ... }`로 적습니다.
- 인터넷 예제나 AI 답변이 v3 방식(`tailwind.config.js`의 `plugins: [require("daisyui")]` 등)이면 v4 방식으로 바꿔서 쓰세요.

**AI(클로드)에게 물어볼 때 팁**
- "SignupPage.jsx에서 가입하기 버튼을 daisyUI로 예쁘게 바꿔줘"
- "MyPage.jsx 레이아웃을 카드 형태로 정리해줘"
처럼 **파일명 + 원하는 요소**를 콕 집어서 물어보면 훨씬 정확한 답을 받을 수 있습니다.

---

## 6. 작업 순서 (추천)

1. `npm run dev`로 서버 켜두고 본인 담당 페이지 주소로 이동
2. 코드에 있는 주석을 보면서 "여기에 이런 기능이 들어가는구나" 확인
3. 필요한 `input`/`button`을 추가하거나 문구 수정
4. Tailwind/daisyUI 클래스로 디자인 입히기
5. 실제 기능(서버 연결, 상태 관리 등)은 디자인이 어느 정도 끝난 뒤 진행

---

## 7. 자주 겪을 수 있는 문제

| 증상 | 원인 / 해결 |
|---|---|
| 화면이 하얗게 나옴 | 콘솔(F12) 에러 메시지 확인, 오타나 태그 안 닫힌 곳 확인 |
| `Cannot find module 'react-router-dom'` | `npm install react-router-dom` 실행했는지 확인 |
| 저장해도 화면이 안 바뀜 | 터미널에서 `npm run dev`가 켜져 있는지 확인 |
| Tailwind/daisyUI 클래스가 적용 안 됨 | `src/index.css` 맨 위가 `@import "tailwindcss";`, `@plugin "daisyui";`인지 확인 (v3 문법 `@tailwind ...` 쓰면 안 됨) |
| 페이지 이동이 안 됨 | `App.jsx`의 `<Route path="..." />` 주소와 `Link to="..."` 주소가 똑같은지 확인 |

---

궁금한 점은 꼭 물어보기
