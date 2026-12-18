// WoWSync 메인 화면 로직
(() => {
  const CFG = window.WOWSYNC_CONFIG;
  const { el, dialog, confirm, alert, busy, toast, formatSize, formatTime } = window.UI;
  const { t } = window.I18n;
  const $ = (id) => document.getElementById(id);

  // 버전 목록에 항상 표시하는 기본 5개 버전 (순서 그대로 표시)
  const BASE_VERSIONS = ["_retail_", "_classic_", "_classic_era_", "_anniversary_", "_forever_"];
  const GOOGLE_LOGOUT_URL = "https://accounts.google.com/Logout";

  // 구글 G 마크 (고정 문자열)
  const GOOGLE_G_SVG =
    '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">' +
    '<path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>' +
    '<path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>' +
    '<path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>' +
    '<path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>' +
    "</svg>";

  const state = {
    helper: null,          // 도우미 연결 정보 (null = 미연결)
    detected: null,        // { roots, versions }
    token: null, tokenExp: 0,
    user: null,            // { email, name }
    rootId: null,
    profiles: [],
    current: null,         // 선택한 프로필
    files: {},             // 선택한 프로필의 버전별 업로드 파일
  };

  const vLabel = (v) => I18n.versionLabel(v.key, v.label);

  // ================= 구글 로그인 =================
  let tokenClient = null;
  let waiting = [];

  function initAuth() {
    if (!(window.google && google.accounts && google.accounts.oauth2)) {
      setTimeout(initAuth, 200);
      return;
    }
    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CFG.GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/drive.file openid email profile",
      callback: (resp) => {
        const list = waiting; waiting = [];
        if (resp.error) { list.forEach((w) => w.reject(new Error(t("login_failed", { err: resp.error })))); return; }
        state.token = resp.access_token;
        state.tokenExp = Date.now() + (Number(resp.expires_in) - 60) * 1000;
        if (state.user) saveSession();
        list.forEach((w) => w.resolve(state.token));
      },
      error_callback: (err) => {
        const list = waiting; waiting = [];
        list.forEach((w) => w.reject(new Error(err.type === "popup_closed" ? t("login_popup_closed") : t("login_popup_blocked"))));
      },
    });
    render();
  }

  function requestToken(prompt) {
    return new Promise((resolve, reject) => {
      waiting.push({ resolve, reject });
      if (waiting.length === 1) tokenClient.requestAccessToken({ prompt });
    });
  }

  async function getToken() {
    if (state.token && Date.now() < state.tokenExp) return state.token;
    return requestToken(""); // 만료 시 재발급
  }
  Drive.init(getToken);

  // ----- 로그인 정보 보관 (현재 탭에만 저장, 탭을 닫으면 자동 삭제) -----
  const SESSION_KEY = "wowsync_session";

  function saveSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ token: state.token, tokenExp: state.tokenExp, user: state.user }));
    } catch (_) { /* 무시 */ }
  }

  function clearSession() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (_) { /* 무시 */ }
  }

  // 새로고침 시 저장된 로그인 정보로 다시 로그인 (만료됐으면 지우고 로그인 버튼 표시)
  async function restoreSession() {
    let saved = null;
    try { saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null"); } catch (_) { /* 무시 */ }
    if (!saved || !saved.token || !saved.user || Date.now() >= saved.tokenExp) {
      clearSession();
      return;
    }
    state.token = saved.token;
    state.tokenExp = saved.tokenExp;
    state.user = saved.user;
    render();
    try {
      await afterLogin();
    } catch (e) {
      // 토큰이 구글에서 거부된 경우 등: 로그인 전 상태로 되돌림
      clearSession();
      Object.assign(state, { token: null, tokenExp: 0, user: null, rootId: null, profiles: [], current: null, files: {} });
      busy.stop();
      render();
    }
  }

  // 로그인 직후 공통 처리: 프로필 목록 불러오기, 주소의 프로필 자동 선택
  async function afterLogin() {
    busy.start(t("loading_profiles"));
    state.rootId = await Drive.ensureRoot();
    await loadProfiles();
    busy.stop();
    const linked = profileIdFromHash();
    const p = linked && state.profiles.find((x) => x.id === linked);
    if (p) await selectProfile(p);
    else if (linked) toast(t("link_not_found"), true);
    render();
  }

  async function login() {
    try {
      await requestToken("select_account");
      const res = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
        headers: { Authorization: "Bearer " + state.token },
      });
      const info = res.ok ? await res.json() : {};
      state.user = { email: info.email || "", name: info.name || "" };
      saveSession();
      await afterLogin();
    } catch (e) {
      busy.stop();
      toast(e.message, true);
    }
  }

  // 접근 권한은 취소하지 않음 (다음 로그인 때 권한 허용 절차 반복 방지)
  function logout() {
    clearSession();
    Object.assign(state, { token: null, tokenExp: 0, user: null, rootId: null, profiles: [], current: null, files: {} });
    history.replaceState(null, "", location.pathname);
    render();
    dialog({
      title: t("logout_title"),
      body: el("p", { class: "pre" }, t("logout_msg")),
      buttons: [
        { label: t("close"), value: null },
        { label: t("google_logout"), value: "google", primary: true },
      ],
    }).then((v) => {
      if (v === "google") window.open(GOOGLE_LOGOUT_URL, "_blank", "noopener");
    });
  }

  // ================= 도우미 =================
  async function pollHelper() {
    const info = await Helper.ping();
    const wasOnline = !!state.helper;
    state.helper = info;
    if (info && !wasOnline) await detect(false);
    else if (!info && wasOnline) { state.detected = null; render(); }
    setTimeout(pollHelper, 3000);
  }

  async function detect(showToast = true) {
    try {
      state.detected = await Helper.detect();
      if (showToast) toast(t("detected_toast", { n: state.detected.versions.length }));
    } catch (e) {
      toast(e.message, true);
    }
    render();
  }

  async function browseFolder() {
    toast(t("browse_toast"));
    try {
      const r = await Helper.browse();
      if (r.ok) { toast(t("browse_added")); await detect(false); }
    } catch (e) {
      alert(t("browse"), e.message);
    }
  }

  async function testCreate(where) {
    try {
      busy.start(t("test_creating"));
      const r = await Helper.testCreate(where);
      busy.stop();
      toast(t("test_created", { root: r.root }));
      await detect(false);
    } catch (e) {
      busy.stop();
      alert(t(where === "custom" ? "test_create_custom" : "test_create_default"), e.message);
    }
  }

  async function testRemove() {
    if (!(await confirm(t("test_remove_title"), t("test_remove_msg"), t("delete"), true))) return;
    try {
      busy.start(t("test_removing"));
      const r = await Helper.testRemove();
      busy.stop();
      toast(r.removed.length ? t("test_removed", { list: r.removed.join(", ") }) : t("test_none"));
      await detect(false);
    } catch (e) {
      busy.stop();
      alert(t("test_remove_title"), e.message);
    }
  }

  // ================= 프로필 =================
  async function loadProfiles() {
    state.profiles = await Drive.listProfiles(state.rootId);
    if (state.current && !state.profiles.some((p) => p.id === state.current.id)) {
      state.current = null;
      state.files = {};
    }
  }

  function profileIdFromHash() {
    const m = location.hash.match(/^#p=([\w-]+)$/);
    return m ? m[1] : null;
  }

  async function selectProfile(p) {
    try {
      busy.start(t("loading_profile", { name: p.name }));
      state.current = p;
      state.files = await Drive.listVersionFiles(p.id);
      history.replaceState(null, "", "#p=" + p.id);
    } catch (e) {
      toast(e.message, true);
    } finally {
      busy.stop();
      render();
    }
  }

  function validateName(name) {
    const n = (name || "").trim();
    if (!n) return t("name_empty");
    if (n.length > 40) return t("name_long");
    if (state.profiles.some((p) => p.name.toLowerCase() === n.toLowerCase())) return t("name_dup");
    return "";
  }

  async function askNewProfileName() {
    const input = el("input", { type: "text", maxlength: "40", placeholder: t("profile_name_ph"), class: "text-input" });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") input.closest(".dialog").querySelector(".btn.primary").click();
    });
    const v = await dialog({
      title: t("new_profile_title"),
      body: el("label", { class: "field" }, t("profile_name"), input),
      buttons: [{ label: t("cancel"), value: null }, { label: t("create"), value: "ok", primary: true }],
      validate: () => validateName(input.value),
    });
    return v ? input.value.trim() : null;
  }

  async function newProfile() {
    const name = await askNewProfileName();
    if (!name) return;
    try {
      busy.start(t("creating_profile"));
      const p = await Drive.createProfile(state.rootId, name);
      await loadProfiles();
      busy.stop();
      await selectProfile(p);
      toast(t("profile_created", { name }));
    } catch (e) {
      busy.stop();
      toast(e.message, true);
    }
  }

  async function deleteProfile(p) {
    const ok = await confirm(t("delete_profile_title"), t("delete_profile_msg", { name: p.name }), t("delete"), true);
    if (!ok) return;
    try {
      busy.start(t("deleting_profile"));
      await Drive.deleteProfile(p.id);
      if (state.current && state.current.id === p.id) {
        state.current = null;
        state.files = {};
        history.replaceState(null, "", location.pathname);
      }
      await loadProfiles();
      toast(t("profile_deleted", { name: p.name }));
    } catch (e) {
      toast(e.message, true);
    } finally {
      busy.stop();
      render();
    }
  }

  // ================= 업로드 / 다운로드 =================
  async function askUploadTarget(v) {
    const cur = state.current;
    const others = state.profiles.filter((p) => p.id !== cur.id);
    const NEW = "__new__";
    const rOver = el("input", { type: "radio", name: "target", value: "current", checked: true });
    const rOther = el("input", { type: "radio", name: "target", value: "other" });
    const select = el("select", { class: "text-input", disabled: true },
      others.map((p) => el("option", { value: p.id }, p.name)),
      el("option", { value: NEW }, t("upload_new_option")));
    const nameInput = el("input", { type: "text", maxlength: "40", placeholder: t("upload_new_ph"), class: "text-input" });
    const nameWrap = el("div", { class: "indent", hidden: true }, nameInput);
    const sync = () => {
      select.disabled = !rOther.checked;
      nameWrap.hidden = !(rOther.checked && select.value === NEW);
    };
    [rOver, rOther, select].forEach((n) => n.addEventListener("change", sync));
    sync();

    const body = el("div", {},
      el("p", { class: "muted" }, `${vLabel(v)} (${v.path})`),
      el("label", { class: "radio" }, rOver, t("upload_overwrite", { name: cur.name })),
      el("label", { class: "radio" }, rOther, t("upload_other")),
      el("div", { class: "indent" }, select),
      nameWrap);

    const ok = await dialog({
      title: t("upload_target_title"), body,
      buttons: [{ label: t("cancel"), value: null }, { label: t("upload"), value: "ok", primary: true }],
      validate: () => (rOther.checked && select.value === NEW ? validateName(nameInput.value) : ""),
    });
    if (!ok) return null;
    if (rOver.checked) return { profile: cur, isNew: false };
    if (select.value === NEW) return { newName: nameInput.value.trim(), isNew: true };
    return { profile: others.find((p) => p.id === select.value), isNew: false };
  }

  async function upload(v) {
    const target = await askUploadTarget(v);
    if (!target) return;
    const label = vLabel(v);
    try {
      let profile = target.profile;
      let files = {};
      if (target.isNew) {
        busy.start(t("creating_new_profile"));
        profile = await Drive.createProfile(state.rootId, target.newName);
        await loadProfiles();
      } else {
        busy.start(t("checking_target"));
        files = profile.id === state.current.id ? state.files : await Drive.listVersionFiles(profile.id);
      }
      const existing = files[v.key];
      if (existing && profile.id !== state.current.id) {
        busy.stop();
        const ok = await confirm(t("overwrite_title"),
          t("overwrite_msg", { name: profile.name, label, time: formatTime(existing.modifiedTime), size: formatSize(existing.size) }),
          t("overwrite"));
        if (!ok) return;
        busy.start("");
      }
      busy.update(t("packing", { label }));
      const { blob, fileCount } = await Helper.pack(v.path);
      busy.update(t("uploading", { size: formatSize(blob.size), n: fileCount }), 0);
      await Drive.uploadZip({
        profileId: profile.id, versionKey: v.key, existingId: existing && existing.id, blob,
        onProgress: (r) => busy.update(t("uploading_pct", { pct: Math.round(r * 100), size: formatSize(blob.size) }), r),
      });
      busy.stop();
      toast(t("upload_done", { name: profile.name, label }));
      if (profile.id === state.current.id) await selectProfile(state.current);
      else render();
    } catch (e) {
      busy.stop();
      alert(t("upload_failed"), e.message);
    }
  }

  async function download(v) {
    const file = state.files[v.key];
    if (!file) return;
    const label = vLabel(v);
    const ok = await confirm(t("download_title"),
      t("download_msg", { label, name: state.current.name, time: formatTime(file.modifiedTime), path: v.path }),
      t("replace"), true);
    if (!ok) return;
    try {
      busy.start("");
      const r = await restoreOne(v, file);
      busy.stop();
      toast(t("download_done", { label, n: r.file_count }));
    } catch (e) {
      busy.stop();
      alert(t("download_failed"), e.message);
    }
  }

  // 클라우드(구글 드라이브)의 버전별 업로드 파일 삭제
  async function deleteUpload(v) {
    const file = state.files[v.key];
    if (!file) return;
    const label = vLabel(v);
    const ok = await confirm(t("delete_file_title"),
      t("delete_file_msg", { name: state.current.name, label, time: formatTime(file.modifiedTime), size: formatSize(file.size) }),
      t("delete"), true);
    if (!ok) return;
    try {
      busy.start(t("deleting_file", { label }));
      await Drive.deleteFile(file.id);
      busy.stop();
      toast(t("file_deleted", { label }));
      await selectProfile(state.current);
    } catch (e) {
      busy.stop();
      alert(t("delete_failed"), e.message);
    }
  }

  // 버전 하나를 내려받아 교체 (busy 표시가 열려 있어야 함). prefix: 전체 다운로드 진행 표시용
  async function restoreOne(v, file, prefix = "", blobCache = null) {
    const label = vLabel(v);
    const size = formatSize(file.size);
    let blob = blobCache && blobCache[file.id];
    if (!blob) {
      busy.update(t("downloading", { prefix, label, size }), 0);
      blob = await Drive.downloadFile(file.id, (r) =>
        busy.update(t("downloading_pct", { prefix, label, size, pct: Math.round(r * 100) }), r));
      if (blobCache) blobCache[file.id] = blob;
    }
    busy.update(t("restoring", { prefix, label }));
    return Helper.restore(v.path, blob);
  }

  // 업로드본이 있는 감지된 버전을 모두 차례로 교체
  async function downloadAll() {
    const versions = state.detected ? state.detected.versions : [];
    const targets = versions.filter((v) => state.files[v.key]);
    if (!targets.length) return;
    const list = targets.map((v) => `· ${vLabel(v)} (${formatTime(state.files[v.key].modifiedTime)})\n   ${v.path}`).join("\n");
    const ok = await confirm(t("download_all_title"),
      t("download_all_msg", { n: targets.length, name: state.current.name, list }), t("replace_all"), true);
    if (!ok) return;
    const done = [];
    const cache = {};
    busy.start("");
    for (let i = 0; i < targets.length; i++) {
      const v = targets[i];
      try {
        await restoreOne(v, state.files[v.key], `(${i + 1}/${targets.length}) `, cache);
        done.push(vLabel(v));
      } catch (e) {
        busy.stop();
        const rest = targets.slice(i + 1).map(vLabel);
        alert(t("download_all_stopped_title"),
          t("download_all_stopped", { label: vLabel(v), err: e.message, done: done.join(", ") || t("none") }) +
          (rest.length ? t("download_all_rest", { rest: rest.join(", ") }) : ""));
        return;
      }
    }
    busy.stop();
    toast(t("download_all_done", { list: done.join(", ") }));
  }

  // ================= 화면 그리기 =================
  function renderHelper() {
    const box = $("helperBox");
    box.replaceChildren();
    if (!state.helper) {
      box.className = "card warn";
      box.append(
        el("strong", {}, t("helper_off_title")),
        el("p", {}, t("helper_off_desc")),
        el("div", { class: "row" },
          el("a", { class: "btn primary", href: CFG.HELPER_DOWNLOAD_URL }, t("helper_download")),
          el("span", { class: "or-text" }, t("helper_or")),
          el("a", { class: "btn primary", href: "wowsync://start", onclick: () => toast(t("helper_run_toast")) }, t("helper_run"))),
        el("p", { class: "run-note" }, t("helper_run_note"), " ", el("span", { class: "run-note-hl" }, t("helper_run_note_hl"))),
        el("p", { class: "muted small" }, t("helper_security_note")));
      return;
    }
    box.className = "card";
    box.append(
      el("div", { class: "row between" },
        el("strong", {}, t("helper_on", { version: state.helper.version })),
        el("div", { class: "row" },
          el("button", { type: "button", class: "btn", onclick: () => detect(true) }, t("redetect")),
          el("button", { type: "button", class: "btn", onclick: browseFolder }, t("browse")))),
      state.detected ? renderVersionList(state.detected.versions) : el("p", { class: "muted" }, t("detecting")));

    if (CFG.DEV_MODE && state.helper.dev) {
      box.append(el("div", { class: "dev" },
        el("span", { class: "tag" }, t("tag_dev")),
        el("button", { type: "button", class: "btn", onclick: () => testCreate("default") }, t("test_create_default")),
        el("button", { type: "button", class: "btn", onclick: () => testCreate("custom") }, t("test_create_custom")),
        el("button", { type: "button", class: "btn danger", onclick: testRemove }, t("test_remove"))));
    }
  }

  // 기본 5개 버전은 항상 표시(설치됨/설치안됨), 그 외 버전은 감지된 경우에만 표시
  function renderVersionList(versions) {
    const installedRow = (v) => el("li", {},
      el("span", { class: "tag installed" }, t("tag_installed")), el("b", {}, vLabel(v)), " ",
      el("span", { class: "muted small" }, v.path),
      v.is_test ? el("span", { class: "tag" }, t("tag_test")) : null);
    const rows = [];
    for (const key of BASE_VERSIONS) {
      const found = versions.filter((v) => v.key === key);
      if (found.length) found.forEach((v) => rows.push(installedRow(v)));
      else rows.push(el("li", { class: "not-installed" },
        el("span", { class: "tag missing" }, t("tag_missing")), el("b", {}, I18n.versionLabel(key))));
    }
    versions.filter((v) => !BASE_VERSIONS.includes(v.key)).forEach((v) => rows.push(installedRow(v)));
    return el("ul", { class: "version-list" }, rows);
  }

  // 로그인 전: 도우미 영역 아래 구글 로그인 버튼
  function renderLogin() {
    const box = $("loginBox");
    box.replaceChildren();
    if (state.user) return;
    const btn = el("button", { type: "button", class: "btn-google", disabled: !tokenClient, onclick: login });
    const mark = el("span", { class: "g-mark" });
    mark.innerHTML = GOOGLE_G_SVG;
    btn.append(mark, el("span", {}, tokenClient ? t("login") : t("login_preparing")));
    box.append(btn);
  }

  // 로그인 후: 오른쪽 위에 이메일 + 로그아웃, 맨 아래 안내 문구 끝에도 로그아웃
  function renderAccount() {
    const box = $("accountBox");
    const foot = $("footerLogout");
    box.replaceChildren();
    foot.replaceChildren();
    if (!state.user) return;
    box.append(el("span", { class: "muted" }, state.user.email),
      el("button", { type: "button", class: "btn", onclick: logout }, t("logout")));
    foot.append(el("button", { type: "button", class: "btn", onclick: logout }, t("logout")));
  }

  function renderLang() {
    document.querySelectorAll("#langSwitch button").forEach((b) => {
      b.setAttribute("aria-pressed", String(b.dataset.lang === I18n.lang));
    });
  }

  function renderProfiles() {
    const sec = $("profileSection");
    sec.replaceChildren();
    if (!state.user) return;
    sec.append(el("h2", {}, t("profiles")), el("div", { class: "profile-list" },
      state.profiles.map((p) => el("div", {
        class: "profile" + (state.current && state.current.id === p.id ? " selected" : ""),
      },
        el("button", { type: "button", class: "profile-main", onclick: () => selectProfile(p) },
          el("span", { class: "profile-name" }, p.name),
          el("span", { class: "muted small" }, t("created", { time: formatTime(p.createdTime) }))),
        el("button", { type: "button", class: "profile-del", title: t("delete_profile_tip"),
          "aria-label": t("delete_profile_aria", { name: p.name }), onclick: () => deleteProfile(p) }, "✕"))),
      el("button", { type: "button", class: "profile new", onclick: newProfile }, t("new_profile"))));
  }

  function renderDetail() {
    const sec = $("detailSection");
    sec.replaceChildren();
    if (!(state.user && state.current)) return;
    const versions = state.detected ? state.detected.versions : [];
    sec.append(el("h2", {}, t("status_title", { name: state.current.name })));
    if (!state.helper) {
      sec.append(el("p", { class: "muted" }, t("status_need_helper")));
      return;
    }
    // 업로드본은 있지만 이 PC에서 감지되지 않은 버전 (업로드·다운로드 불가, 삭제만 가능)
    const detectedKeys = new Set(versions.map((v) => v.key));
    const orderOf = (k) => (BASE_VERSIONS.includes(k) ? BASE_VERSIONS.indexOf(k) : BASE_VERSIONS.length);
    const missing = Object.keys(state.files).filter((k) => !detectedKeys.has(k))
      .sort((a, b) => orderOf(a) - orderOf(b) || a.localeCompare(b))
      .map((k) => ({ key: k, label: k, path: null, missing: true }));
    const rowsData = versions.concat(missing);
    if (!rowsData.length) {
      sec.append(el("p", { class: "muted" }, t("status_no_versions")));
      return;
    }
    const anyFile = versions.some((v) => state.files[v.key]);
    // 이 PC에서 도우미 첫 실행이면 '작업' 머리글 오른쪽에 경고 표시
    const actionsHead = el("th", {}, t("col_actions"));
    if (state.helper.first_run) {
      actionsHead.append(el("span", { class: "warn-tip", tabindex: "0", role: "img", "aria-label": t("first_run_warn") },
        "⚠", el("span", { class: "warn-tip-text", role: "tooltip" }, t("first_run_warn"))));
    }
    sec.append(el("div", { class: "table-wrap" }, el("table", {},
      el("thead", {}, el("tr", {},
        el("th", {}, t("col_version")), el("th", {}, t("col_folder")), el("th", {}, t("col_status")), actionsHead)),
      el("tbody", {}, rowsData.map((v) => {
        const f = state.files[v.key];
        const off = v.missing;
        return el("tr", { class: off ? "not-on-pc" : null },
          el("td", {}, el("b", {}, vLabel(v)), v.is_test ? el("span", { class: "tag" }, t("tag_test")) : null),
          el("td", { class: "small path" }, off ? el("span", { class: "tag missing" }, t("not_on_pc")) : v.path),
          el("td", {}, f ? `${formatTime(f.modifiedTime)} · ${formatSize(f.size)}` : el("span", { class: "muted" }, t("no_upload"))),
          el("td", { class: "actions" },
            el("button", { type: "button", class: "btn primary", disabled: off, title: off ? t("not_on_pc_tip") : "",
              onclick: () => upload(v) }, t("upload")),
            el("button", { type: "button", class: "btn download", disabled: off || !f,
              title: off ? t("not_on_pc_tip") : (f ? "" : t("no_upload_tip")), onclick: () => download(v) }, t("download")),
            el("button", { type: "button", class: "btn danger", disabled: !f, title: f ? "" : t("no_upload_tip"),
              onclick: () => deleteUpload(v) }, t("delete"))));
      })),
      el("tfoot", {}, el("tr", {},
        el("td", { colspan: "3" }),
        el("td", { class: "actions-all" },
          el("button", { type: "button", class: "btn download", disabled: !anyFile, title: anyFile ? "" : t("no_upload_tip"), onclick: downloadAll },
            t("download_all"))))))));
  }

  // 단계 표시: 보이는 단계에 차례로 Step 번호를 붙이고, 지금 할 단계에 불을 켠다
  function renderSteps() {
    const visible = {
      stepHelper: true,
      stepLogin: !state.user,
      stepProfile: !!state.user,
      stepDetail: !!(state.user && state.current),
    };
    let current;
    if (!state.helper) current = "stepHelper";
    else if (!state.user) current = "stepLogin";
    else if (!state.current) current = "stepProfile";
    else current = "stepDetail";

    let n = 0;
    for (const [id, show] of Object.entries(visible)) {
      const step = $(id);
      step.hidden = !show;
      step.classList.toggle("current", show && id === current);
      if (show) step.querySelector(".step-label").textContent = t("step", { n: ++n });
    }
  }

  function render() {
    renderHelper();
    renderLogin();
    renderAccount();
    renderLang();
    renderProfiles();
    renderDetail();
    renderSteps();
  }

  // ================= 시작 =================
  document.querySelectorAll("#langSwitch button").forEach((b) => {
    b.addEventListener("click", () => I18n.setLang(b.dataset.lang));
  });
  I18n.onChange(render);
  I18n.applyStatic();
  render();
  initAuth();
  restoreSession();
  pollHelper();
})();
