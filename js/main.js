"use strict";

const GITHUB_USER = "yak7297";
const THEME_KEY = "dohyeon-portfolio-theme";
const state = {
  theme: "light",
  menuOpen: false,
  projects: { status: "idle", items: [], error: "" },
  form: { values: { name: "", email: "", message: "" }, errors: {}, submitted: false }
};
const $ = (selector) => document.querySelector(selector);
const themeButton = $("#theme-toggle");
const menuButton = $("#menu-toggle");
const menu = $("#nav-menu");
const statusRegion = $("#project-status");
const grid = $("#project-grid");
const form = $("#contact-form");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// 이벤트 → 테마 상태 → HTML 속성과 버튼 렌더링
const renderTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  const dark = state.theme === "dark";
  themeButton.textContent = dark ? "라이트 모드" : "다크 모드";
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.setAttribute("aria-label", dark ? "라이트 모드로 전환" : "다크 모드로 전환");
};
try {
  const saved = localStorage.getItem(THEME_KEY);
  state.theme = saved === "dark" ? "dark" : "light";
} catch {
  // 저장소를 차단한 브라우저에서도 테마 전환은 동작한다.
}
renderTheme();
themeButton.addEventListener("click", () => {
  state.theme = state.theme === "light" ? "dark" : "light";
  try { localStorage.setItem(THEME_KEY, state.theme); } catch { /* 세션 내 테마 유지 */ }
  renderTheme();
});

const renderMenu = () => {
  menu.classList.toggle("active", state.menuOpen);
  menuButton.setAttribute("aria-expanded", String(state.menuOpen));
  menuButton.textContent = state.menuOpen ? "닫기" : "메뉴";
};
menuButton.addEventListener("click", () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && state.menuOpen) {
    state.menuOpen = false;
    renderMenu();
    menuButton.focus();
  }
});
window.matchMedia("(min-width: 768px)").addEventListener("change", () => {
  state.menuOpen = false;
  renderMenu();
});
document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = $(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    state.menuOpen = false;
    renderMenu();
    target.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
    history.replaceState(null, "", link.getAttribute("href"));
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
  });
});
const renderScroll = () => {
  $("#header").classList.toggle("scrolled", window.scrollY >= 60);
  $("#scroll-top").hidden = window.scrollY < 300;
};
window.addEventListener("scroll", renderScroll, { passive: true });
renderScroll();
$("#scroll-top").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reducedMotion.matches ? "instant" : "smooth" });
  $(".logo").focus({ preventScroll: true });
});
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(({ isIntersecting, target }) => {
      if (isIntersecting) {
        target.classList.add("visible");
        target.classList.remove("pending");
        observer.unobserve(target);
      }
    });
  }, { threshold: 0.2 });
  document.querySelectorAll(".reveal").forEach((element) => {
    element.classList.add("pending");
    observer.observe(element);
  });
}

// GitHub 응답은 외부 데이터이므로 HTML에 넣기 전에 이스케이프한다.
const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const renderProjects = () => {
  const { status, items, error } = state.projects;
  grid.setAttribute("aria-busy", String(status === "loading"));
  grid.innerHTML = "";
  statusRegion.classList.toggle("loading", status === "loading");
  if (status === "loading") { statusRegion.textContent = "프로젝트 로딩 중..."; return; }
  if (status === "error") {
    statusRegion.innerHTML = `<p>프로젝트를 불러올 수 없습니다.</p><p>${escapeHTML(error)}</p><button type="button" class="button secondary" id="retry-projects">다시 시도</button>`;
    return;
  }
  if (items.length === 0) { statusRegion.textContent = "표시할 프로젝트가 없습니다."; return; }
  statusRegion.textContent = "";
  grid.innerHTML = items.map(({ name, description, language, stargazers_count }) => `
    <article class="project-card">
      <h3><a href="https://github.com/${GITHUB_USER}/${encodeURIComponent(name)}" target="_blank" rel="noopener noreferrer">${escapeHTML(name)}</a></h3>
      <p>${escapeHTML(description || "GitHub에서 프로젝트 코드와 개발 기록을 확인해 보세요.")}</p>
      <div class="project-meta"><span>${escapeHTML(language || "언어 정보 없음")}</span><span>별 ${Number(stargazers_count) || 0}개</span><span>GitHub 저장소</span></div>
    </article>`).join("");
};
const loadProjects = async () => {
  state.projects = { status: "loading", items: [], error: "" };
  renderProjects();
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`, {
      headers: { Accept: "application/vnd.github+json" }, signal: controller.signal
    });
    if (!response.ok) {
      throw new Error(response.status === 403 || response.status === 429
        ? "GitHub API 요청 한도에 도달했습니다. 잠시 후 다시 시도해 주세요."
        : `GitHub 응답 오류 (${response.status}). 잠시 후 다시 시도해 주세요.`);
    }
    const data = await response.json();
    if (!Array.isArray(data)) throw new Error("저장소 목록의 형식이 올바르지 않습니다.");
    // 공개 상태이고 보관 처리되지 않은 저장소만 화면에 표시한다.
    const visibleProjects = data.filter(({ private: isPrivate, archived }) => !isPrivate && !archived);
    state.projects = { status: "success", items: visibleProjects, error: "" };
  } catch (error) {
    state.projects = { status: "error", items: [], error: error.name === "AbortError"
      ? "요청 시간이 초과되었습니다. 연결을 확인하고 다시 시도해 주세요."
      : error instanceof TypeError ? "네트워크 연결을 확인한 뒤 다시 시도해 주세요." : error.message };
  } finally {
    window.clearTimeout(timeout);
    renderProjects();
  }
};

// 이벤트 위임: 동적으로 다시 만들어지는 재시도 버튼 대신 고정 부모에 한 번 연결한다.
statusRegion.addEventListener("click", (event) => {
  const retryButton = event.target instanceof Element ? event.target.closest("#retry-projects") : null;
  if (!retryButton || !statusRegion.contains(retryButton) || state.projects.status !== "error") return;
  return loadProjects();
});

// 입력/제출 이벤트 → 값과 오류 상태 → 필드별 오류와 성공 안내
const validateField = (name, value) => {
  if (!value.trim()) return ({ name: "이름을 입력해 주세요.", email: "이메일을 입력해 주세요.", message: "메시지를 입력해 주세요." })[name];
  if (name === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return "올바른 이메일 형식을 입력해 주세요.";
  return "";
};
const renderForm = () => {
  Object.keys(state.form.values).forEach((name) => {
    const error = state.form.errors[name] || "";
    $(`#${name}-error`).textContent = error;
    $(`#${name}`).setAttribute("aria-invalid", String(Boolean(error)));
  });
  $("#form-status").textContent = state.form.submitted ? "입력 확인이 완료되었습니다. 데모 폼으로, 메시지는 실제 전송되지 않았습니다." : "";
};
Object.keys(state.form.values).forEach((name) => {
  $(`#${name}`).addEventListener("input", (event) => {
    state.form.values[name] = event.target.value;
    state.form.errors[name] = validateField(name, event.target.value);
    state.form.submitted = false;
    renderForm();
  });
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const names = Object.keys(state.form.values);
  names.forEach((name) => {
    state.form.values[name] = $(`#${name}`).value;
    state.form.errors[name] = validateField(name, state.form.values[name]);
  });
  const firstInvalid = names.find((name) => state.form.errors[name]);
  state.form.submitted = !firstInvalid;
  renderForm();
  if (firstInvalid) $(`#${firstInvalid}`).focus();
});
$("#year").textContent = new Date().getFullYear();
loadProjects();
