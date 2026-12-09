# 류도현의 개발 포트폴리오

외부 라이브러리 없이 HTML, CSS, JavaScript로 만든 반응형 포트폴리오입니다. GitHub 공개 저장소를 불러오고, 사용자 이벤트에 따라 상태와 화면이 바뀌도록 구현했습니다. 보너스 과제는 포함하지 않았습니다.

## 사용 기술

- HTML5: 시맨틱 태그, 앵커 링크, 접근성을 고려한 폼
- CSS3: 변수, Flexbox, Grid, 모바일 퍼스트 미디어 쿼리
- JavaScript ES6+: DOM, 이벤트, 상태 렌더링, fetch, async/await, Intersection Observer
- GitHub REST API: `https://api.github.com/users/yak7297/repos?sort=updated&per_page=100`

## 저장소 및 배포

- 저장소: https://github.com/yak7297/bp1-1
- GitHub Pages 배포 주소: https://yak7297.github.io/bp1-1/
- 현재 상태: GitHub `main` 업로드, Pages 빌드 성공, 공개 사이트 HTTP 200 및 배포 브라우저 기능 검증 완료.

## 실행 방법

1. 저장소 폴더를 VS Code로 엽니다.
2. 확장 프로그램 `Live Server` (`ritwickdey.LiveServer`)를 설치합니다. `.vscode/extensions.json`에 추천 확장을 등록했습니다.
3. `index.html`을 오른쪽 클릭하고 **Open with Live Server**를 선택합니다.
4. `http://127.0.0.1:5500`에 접속합니다. 파일을 저장하면 Live Server가 자동 반영합니다.

대안으로 Python 서버를 사용할 수 있습니다. 프로젝트 폴더에서 실행합니다.

```sh
python3 -m http.server 5500
```

별도 빌드나 npm 설치는 필요하지 않습니다. API 확인에는 인터넷 연결이 필요합니다.

## 주요 기능

| 필수 요구사항 | 구현 위치 및 동작 |
| --- | --- |
| Hero, About, Skills, Projects, Contact, Footer | `index.html`의 각 시맨틱 섹션 |
| 시맨틱 구조 | `header`, `nav`, `main`, `section`, `article`, `footer` |
| 이미지 및 폼 접근성 | 의미 있는 `alt`, `label`의 `for`와 입력 요소 `id` 매칭, 오류 `aria-describedby` 연결 |
| 외부 CSS/JS 연결 | `css/style.css`, `defer`로 연결한 `js/main.js` |
| CSS 변수와 다크 테마 | `:root`, `[data-theme="dark"]`의 색상·폰트·간격 변수 |
| Flexbox / Grid | 네비게이션 Flexbox, 프로젝트 `repeat(auto-fit, minmax(min(100%, 280px), 1fr))` |
| 모바일 퍼스트 | 기본 모바일 스타일 + 768px / 1024px 브레이크포인트 |
| 카드와 버튼 효과 | hover, transition, box-shadow |
| 모바일 메뉴 | `classList.toggle('active', state.menuOpen)`, `aria-expanded`; 다시 클릭·링크 클릭·Escape로 닫힘 |
| 부드러운 이동 | 내부 링크 클릭 시 `preventDefault`, `scrollIntoView` |
| 스크롤 탑 | 스크롤 **300px 이상**에서 버튼 표시 |
| 네비게이션 배경 | 스크롤 **60px 이상**에서 배경 및 그림자 변경 |
| 테마 유지 | localStorage 키 `dohyeon-portfolio-theme`, 새로고침 시 복원 |
| 스크롤 애니메이션 | Intersection Observer **threshold: 0.2**, 한 번 표시된 요소 관찰 해제 |
| 문의 폼 | 이름·이메일·메시지의 필수값과 이메일 형식 검증, 필드 옆 오류, 첫 오류에 포커스 |
| 제출 처리 | `preventDefault`, 성공 안내. 실제 이메일 전송 없음 |
| API 연동 | fetch + async/await + try/catch/finally, 요청 제한 시간 15초 |
| 로딩 / 성공 / 실패 / 빈 목록 | `renderProjects`에서 상태별 표시, 오류 시 재시도 버튼 |
| GitHub 요청 한도 | HTTP 403 / 429를 오류 상태로 처리하고 재시도 안내 |
| ES6+ | 화살표 함수, 템플릿 리터럴, 구조분해, map, forEach |

`prefers-reduced-motion`은 동작 효과를 줄이기 위한 접근성 처리입니다. 보너스인 시스템 다크 모드 감지는 구현하지 않았습니다. 보너스의 언어 필터, 타이핑 효과, 실제 폼 전송도 제외했습니다.

## 폴더 구조

```text
portfolio/
├── index.html
├── css/style.css
├── js/main.js
├── images/
│   ├── profile.png
│   └── favicon.svg
├── screenshots/
│   ├── desktop.jpg
│   ├── mobile.jpg
│   └── dark.jpg
├── tests/verify.mjs
├── .vscode/
│   ├── settings.json
│   └── extensions.json
├── .nojekyll
└── README.md
```

## 스크린샷

2026-12-09 GitHub Pages의 실제 배포 사이트에서 데스크톱·모바일·다크 모드 화면을 촬영했습니다.

### 데스크톱

![데스크톱 포트폴리오 화면](screenshots/desktop.jpg)

### 모바일

![모바일 포트폴리오 화면](screenshots/mobile.jpg)

### 다크 모드

![다크 모드 포트폴리오 화면](screenshots/dark.jpg)

## 설계 설명

### 시맨틱 태그를 사용하는 이유

구조의 의미를 브라우저와 보조 기술에 전달하기 위해 사용했습니다. `header/nav`는 사이트 탐색, `main`은 본문, `section`은 제목이 있는 독립 구역, `article`은 개별 기술·프로젝트 카드, `footer`는 저작권과 외부 링크를 담당합니다.

### Flexbox와 Grid를 선택한 기준

Flexbox는 로고·메뉴·버튼처럼 한 방향으로 배치하고 정렬할 때 사용했습니다. Grid는 프로젝트 카드처럼 행과 열을 함께 다루고 화면 너비에 따라 열 수를 바꿔야 할 때 사용했습니다.

### 이벤트 → 상태 변경 → 화면 업데이트

`querySelector`로 선택한 요소에 `addEventListener`를 연결하고 `state`를 변경한 다음 렌더링 함수를 호출합니다. HTML에 `onclick`이나 인라인 `style`을 넣지 않았고 `var`도 사용하지 않았습니다.

1. **테마:** 버튼 click → `state.theme` 변경 및 localStorage 저장 → `renderTheme()`이 `data-theme`와 버튼 문구 변경
2. **API:** `loadProjects()` → `state.projects`를 loading/success/error로 변경 → `renderProjects()`가 로딩 문구·카드·오류/재시도·빈 목록 표시
3. **폼:** input/submit → `state.form.values/errors/submitted` 변경 → `renderForm()`이 필드 옆 오류·성공 안내와 `aria-invalid` 변경
4. **메뉴:** click → `state.menuOpen` 변경 → `renderMenu()`가 active 클래스와 펼침 상태 변경

`textContent`는 안전한 텍스트 안내에, `innerHTML`은 카드 목록과 재시도 UI를 생성할 때 사용합니다. 외부 API의 문자열을 템플릿에 넣기 전 `escapeHTML()`로 이스케이프하고, 저장소 URL은 고정 GitHub 도메인과 인코딩한 저장소 이름으로 만듭니다.

### ES6+와 비동기 처리

화살표 함수는 이벤트 처리와 배열 콜백을 간결하게 표현합니다. 구조분해는 프로젝트 객체의 `name`, `description`, `language`, `stargazers_count`를 꺼내는 데 사용합니다. `map`으로 API 배열을 카드 HTML 배열로 바꾸고 `join`으로 합칩니다. `forEach`는 메뉴 이벤트와 폼 오류를 순회할 때 사용합니다. `filter`는 선택 요구사항이므로 사용하지 않았습니다.

`fetch`는 Promise를 반환하므로 `await`로 응답과 JSON 파싱을 기다립니다. 요청 직전에 로딩 상태를 그린 뒤, 성공하면 카드 또는 빈 상태를 그리고, 네트워크 오류나 HTTP 실패는 `catch`에서 오류 상태로 바꿉니다. 재시도 버튼은 같은 요청 함수를 다시 호출합니다. 인증 없는 GitHub API는 시간당 60회 한도가 있으므로 반복 새로고침을 피해야 합니다.

## 검증 기록

2026-12-09 로컬 테스트 및 실제 GitHub Pages 사이트에서 확인했습니다. 외부 평가는 수행하지 않았습니다.

- JavaScript 구문 검사 통과: `node --check js/main.js`
- Node 모의 DOM/API 테스트 **12개 통과**: `node tests/verify.mjs`
- 모의 테스트: 로딩, 성공, HTML 이스케이프, 빈 응답, HTTP 403/429/500, 재시도 후 복구, 네트워크 실패, 잘못된 데이터 형식, 테마 저장/복원, 메뉴 토글, 빈 값/공백 및 이메일 검증
- 실제 로컬 브라우저: GitHub 저장소 12개 표시, 다크 모드 새로고침 유지, 모바일 메뉴 열기/닫기, 필수값/이메일 오류 및 정상 제출 성공 안내 확인
- 모바일/태블릿/데스크톱 뷰포트 설정 390 / 768 / 1440px로 확인, 모바일 및 태블릿에서 가로 넘침 없음
- API 오류·빈 응답은 모의 테스트 결과이며 GitHub 서버에서 실제 장애나 레이트 리밋을 발생시킨 결과는 아닙니다.
- 실제 배포 사이트: GitHub API 저장소 12개 렌더링, 테마 새로고침 유지, 모바일 메뉴 열기/링크 이동 후 닫기, 스크롤 시 헤더 변화 및 맨 위 버튼, 폼 빈 값/이메일 오류/정상 입력 성공 안내 확인
- GitHub Pages: `main` 브랜치 `/ (root)` 배포, 빌드 `built`, 공개 사이트 HTTP 200 확인
- 브라우저 검증은 Codex 내장 브라우저에서 진행했습니다. Chrome에서의 최종 확인과 VS Code Live Server 실제 실행은 별도 확인이 필요합니다.

## GitHub Pages 배포 방법

1. 이 폴더 안의 파일과 하위 폴더를 `yak7297/bp1-1`의 `main` 브랜치 루트에 업로드합니다.
2. 저장소 **Settings → Pages → Build and deployment**에서 **Deploy from a branch**를 선택합니다.
3. 브랜치는 `main`, 폴더는 `/ (root)`로 설정하고 저장합니다.
4. Pages 빌드 완료 후 표시되는 실제 URL로 접속합니다. 빌드 완료 전에는 배포 완료로 간주하지 않습니다.
5. 배포 사이트에서 테마 유지·모바일 메뉴·프로젝트·폼 오류·성공 안내를 다시 확인합니다.
