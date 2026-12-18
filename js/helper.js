// 로컬 도우미(127.0.0.1)와 통신
window.Helper = (() => {
  const base = () => window.WOWSYNC_CONFIG.HELPER_URL;

  async function request(path, options = {}) {
    let res;
    try {
      // 도우미가 오류 문구를 웹페이지 언어로 보내도록 현재 언어를 함께 전달
      const headers = { ...(options.headers || {}), "X-WoWSync-Lang": I18n.lang };
      res = await fetch(base() + path, { cache: "no-store", ...options, headers });
    } catch (e) {
      throw new Error(I18n.t("err_helper_connect"));
    }
    if (!res.ok) {
      let msg = "";
      try { msg = (await res.json()).error; } catch (_) { /* 무시 */ }
      throw new Error(msg || I18n.t("err_helper", { status: res.status }));
    }
    return res;
  }

  async function ping() {
    try {
      const res = await fetch(base() + "/ping", { cache: "no-store" });
      return res.ok ? await res.json() : null;
    } catch (_) {
      return null;
    }
  }

  async function detect() {
    return (await request("/detect")).json();
  }

  async function pack(path) {
    const res = await request("/pack?path=" + encodeURIComponent(path));
    const blob = await res.blob();
    return { blob, fileCount: Number(res.headers.get("X-File-Count")) || 0 };
  }

  async function restore(path, blob) {
    const res = await request("/restore?path=" + encodeURIComponent(path), {
      method: "POST",
      headers: { "Content-Type": "application/zip" },
      body: blob,
    });
    return res.json();
  }

  async function browse() {
    return (await request("/browse", { method: "POST" })).json();
  }

  async function testCreate(where) {
    return (await request("/test/create?where=" + encodeURIComponent(where), { method: "POST" })).json();
  }

  async function testRemove() {
    return (await request("/test/remove", { method: "POST" })).json();
  }

  return { ping, detect, pack, restore, browse, testCreate, testRemove };
})();
