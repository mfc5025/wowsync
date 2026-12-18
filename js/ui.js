// 화면 공통 도구: 요소 생성, 대화상자, 작업 진행 표시, 알림
window.UI = (() => {
  function el(tag, attrs = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === "class") node.className = v;
      else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
      else if (v === true) node.setAttribute(k, "");
      else node.setAttribute(k, v);
    }
    for (const c of children.flat()) {
      if (c === null || c === undefined || c === false) continue;
      node.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return node;
  }

  // buttons: [{ label, value, primary, danger }] → 누른 버튼의 value 반환 (닫기 = null)
  // validate(value) 가 문자열을 반환하면 오류로 표시하고 창을 닫지 않음
  function dialog({ title, body, buttons, validate }) {
    return new Promise((resolve) => {
      const err = el("div", { class: "dialog-error", role: "alert" });
      const close = (v) => { overlay.remove(); resolve(v); };
      const footer = el("div", { class: "dialog-buttons" }, buttons.map((b) =>
        el("button", {
          type: "button",
          class: "btn" + (b.primary ? " primary" : "") + (b.danger ? " danger" : ""),
          onclick: () => {
            const msg = validate && b.value !== null ? validate(b.value) : "";
            if (msg) { err.textContent = msg; return; }
            close(b.value);
          },
        }, b.label)));
      const box = el("div", { class: "dialog", role: "dialog", "aria-modal": "true" },
        el("h3", {}, title), el("div", { class: "dialog-body" }, body), err, footer);
      const overlay = el("div", { class: "overlay" }, box);
      overlay.addEventListener("keydown", (e) => { if (e.key === "Escape") close(null); });
      document.body.append(overlay);
      const first = box.querySelector("input, select, .btn.primary") || box.querySelector("button");
      if (first) first.focus();
    });
  }

  async function confirm(title, message, okLabel = I18n.t("ok"), danger = false) {
    const v = await dialog({
      title,
      body: el("p", { class: "pre" }, message),
      buttons: [{ label: I18n.t("cancel"), value: null }, { label: okLabel, value: true, primary: !danger, danger }],
    });
    return v === true;
  }

  function alert(title, message) {
    return dialog({ title, body: el("p", { class: "pre" }, message), buttons: [{ label: I18n.t("ok"), value: true, primary: true }] });
  }

  // 작업 진행 표시 (진행 중에는 다른 버튼을 누를 수 없음)
  const busy = {
    node: null,
    start(text) {
      this.stop();
      this.text = el("div", { class: "busy-text", "aria-live": "polite" }, text);
      this.bar = el("div", { class: "progress-bar" });
      this.node = el("div", { class: "overlay busy" },
        el("div", { class: "dialog" }, this.text, el("div", { class: "progress" }, this.bar)));
      document.body.append(this.node);
    },
    update(text, ratio) {
      if (!this.node) return;
      if (text) this.text.textContent = text;
      if (typeof ratio === "number") {
        this.bar.classList.remove("indeterminate");
        this.bar.style.width = Math.max(0, Math.min(100, ratio * 100)).toFixed(0) + "%";
      } else {
        this.bar.classList.add("indeterminate");
        this.bar.style.width = "";
      }
    },
    stop() { if (this.node) { this.node.remove(); this.node = null; } },
  };

  function toast(message, isError = false) {
    const t = el("div", { class: "toast" + (isError ? " error" : ""), role: "status" }, message);
    let box = document.querySelector(".toasts");
    if (!box) { box = el("div", { class: "toasts" }); document.body.append(box); }
    box.append(t);
    setTimeout(() => t.remove(), isError ? 6000 : 3500);
  }

  function formatSize(bytes) {
    const n = Number(bytes) || 0;
    if (n >= 1073741824) return (n / 1073741824).toFixed(2) + "GB";
    if (n >= 1048576) return (n / 1048576).toFixed(1) + "MB";
    return Math.max(1, Math.round(n / 1024)) + "KB";
  }

  function formatTime(iso) {
    const d = new Date(iso);
    const p = (x) => String(x).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  }

  return { el, dialog, confirm, alert, busy, toast, formatSize, formatTime };
})();
