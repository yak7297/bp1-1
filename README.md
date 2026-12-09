# 유도현의 개발 포트폴리오

외부 라이브러리 없이 HTML, CSS, JavaScript로 만든 반응형 포트폴리오입니다. GitHub 공개 저장소를 불러오고, 사용자 이벤트에 따라 상태와 화면이 바뀌도록 구현했습니다.

## 사용 기술

- HTML5: 시맨틱 태그, 앵커 링크, 접근성을 고려한 폼
- CSS3: 변수, Flexbox, Grid, 모바일 퍼스트 미디어 쿼리
- JavaScript ES6+: DOM, 이벤트, 상태 렌더링, fetch, async/await, Intersection Observer
- GitHub REST API: `https://api.github.com/users/yak7297/repos?sort=updated&per_page=100`

## 저장소 및 배포

- [GitHub 저장소](https://github.com/yak7297/bp1-1)
- [포트폴리오 사이트](https://yak7297.github.io/bp1-1/)

GitHub Pages를 사용해 `main` 브랜치의 루트 디렉터리에서 배포했습니다.

## 로컬 실행

별도 빌드나 npm 설치 없이 실행할 수 있습니다.

```sh
git clone https://github.com/yak7297/bp1-1.git
cd bp1-1
python3 -m http.server 5500
```

브라우저에서 `http://localhost:5500`으로 접속합니다. GitHub 프로젝트 목록을 가져오려면 인터넷 연결이 필요합니다.

VS Code에서는 Live Server로 `index.html`을 열어 실행할 수 있습니다. `.vscode`에 추천 확장과 포트 5500 설정을 포함했습니다.

## 주요 기능

| 기능 | 구현 내용 |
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
| ES6+ | 화살표 함수, 템플릿 리터럴, 구조분해, filter, map, forEach |
| 이벤트 위임 | 프로젝트 상태 컨테이너에서 동적 재시도 버튼의 클릭 처리 |
| 프로젝트 전처리 | filter로 비공개·보관 저장소를 제외한 뒤 map으로 카드 생성 |

`prefers-reduced-motion` 설정을 사용하는 환경에서는 부드러운 스크롤과 화면 전환 애니메이션을 줄입니다. 문의 폼은 입력 유효성 검사와 성공 안내를 구현했으며, 실제 이메일은 전송하지 않습니다.

## 폴더 구조

```text
bp1-1/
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

### 이벤트 위임 (event delegation)

재시도 버튼은 API 오류가 발생할 때 `renderProjects()`가 `innerHTML`로 생성합니다. 버튼마다 이벤트를 다시 연결하는 대신, 계속 유지되는 부모 컨테이너 `#project-status`에 클릭 리스너를 한 번 등록했습니다. 자식에서 발생한 클릭 이벤트가 부모로 전달되는 버블링을 이용하는 **이벤트 위임**입니다.

```js
statusRegion.addEventListener("click", (event) => {
  const retryButton = event.target instanceof Element ? event.target.closest("#retry-projects") : null;
  if (!retryButton || !statusRegion.contains(retryButton) || state.projects.status !== "error") return;
  return loadProjects();
});
```

`closest()`로 실제 재시도 버튼인지 확인하므로 버튼 안에 자식 요소가 있어도 처리할 수 있습니다. 일반 오류 문구 클릭은 무시하고, 버튼이 다시 만들어져도 부모의 리스너로 동작합니다. 렌더링할 때마다 이벤트를 다시 등록할 필요가 없고, 리스너의 중복 등록도 방지합니다. 재시도 클릭 → 로딩 상태 변경 → API 요청 → 성공·오류 화면 렌더링으로 이어집니다.

### 배열 전처리: filter → map

API 응답을 화면에 표시하기 전에 **공개 상태이며 보관 처리되지 않은 저장소**만 남깁니다. `private`은 비공개 여부, `archived`는 보관 여부이므로 둘 다 `false`인 항목이 표시 대상입니다.

```js
const visibleProjects = data.filter(({ private: isPrivate, archived }) => !isPrivate && !archived);
state.projects = { status: "success", items: visibleProjects, error: "" };
```

`filter()`는 조건에 맞는 항목으로 새 배열을 만들며 원본 데이터와 최근 업데이트 순서를 유지합니다. 이후 `renderProjects()`에서 `items.map(...)`으로 카드 HTML을 생성합니다. 예를 들어 공개·활성 저장소 A, 비공개 저장소 B, 보관 저장소 C를 받으면 A만 카드로 표시합니다. 조건을 통과한 항목이 없으면 “표시할 프로젝트가 없습니다.”를 표시합니다.

### ES6+와 비동기 처리

화살표 함수는 이벤트 처리와 배열 콜백을 간결하게 표현합니다. 구조분해는 프로젝트 객체의 `name`, `description`, `language`, `stargazers_count`를 꺼내는 데 사용합니다. `map`으로 API 배열을 카드 HTML 배열로 바꾸고 `join`으로 합칩니다. `forEach`는 메뉴 이벤트와 폼 오류를 순회할 때 사용합니다.

`fetch`는 Promise를 반환하므로 `await`로 응답과 JSON 파싱을 기다립니다. 요청 직전에 로딩 상태를 그린 뒤, 성공하면 카드 또는 빈 상태를 그리고, 네트워크 오류나 HTTP 실패는 `catch`에서 오류 상태로 바꿉니다. 재시도 버튼은 같은 요청 함수를 다시 호출합니다. 인증 없는 GitHub API는 시간당 60회 한도가 있으므로 반복 새로고침을 피해야 합니다.

## 테스트 및 동작 확인

JavaScript 구문 검사와 모의 DOM/API 테스트 16개를 통과했습니다.

```sh
node --check js/main.js
node tests/verify.mjs
```

| 확인 대상 | 확인 내용 |
| --- | --- |
| API 상태 처리 | 로딩, 성공, 빈 응답, HTTP 403·429·500 오류와 재시도 후 복구 |
| 예외 처리 | 네트워크 실패, 잘못된 응답 형식, 외부 데이터 HTML 이스케이프 |
| 이벤트 위임 | 버튼 자식 클릭, 반복 오류 후 재시도, 단일 리스너 유지, 일반 문구·외부 버튼 클릭 무시 |
| 배열 전처리 | 비공개·보관 저장소 제외, 순서 및 원본 유지, 필터 결과가 빈 배열인 경우 |
| 상태 관리 | 테마 저장 및 복원, 메뉴 열기와 닫기 |
| 폼 검증 | 빈 값과 공백만 있는 입력 차단, 이메일 형식 검사, 정상 입력 성공 안내 |

API 오류와 빈 응답은 모의 데이터로 검사했습니다. 실제 배포 사이트에서는 공개 저장소 목록 표시, 테마의 새로고침 후 유지, 모바일 메뉴, 스크롤에 따른 헤더 변화와 맨 위 버튼, 폼 오류 및 성공 안내를 확인했습니다. 390px·768px·1440px 뷰포트에서 반응형 화면을 확인했고, 모바일과 태블릿에서 가로 넘침이 없었습니다.
