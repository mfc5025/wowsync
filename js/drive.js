// 구글 드라이브 처리 (drive.file 권한: 이 앱이 만든 파일만 접근)
// 구조: WoWSync(앱 폴더) / 프로필 폴더 / 버전폴더명.zip  (예: _forever_.zip)
window.Drive = (() => {
  const API = "https://www.googleapis.com/drive/v3";
  const UPLOAD = "https://www.googleapis.com/upload/drive/v3";
  const FOLDER = "application/vnd.google-apps.folder";
  let getToken = null;

  function init(tokenProvider) { getToken = tokenProvider; }

  const esc = (s) => String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'");

  async function errorText(res) {
    try {
      const j = await res.json();
      return (j.error && j.error.message) || I18n.t("err_drive", { status: res.status });
    } catch (_) {
      return I18n.t("err_drive", { status: res.status });
    }
  }

  async function api(method, url, body) {
    const token = await getToken();
    const headers = { Authorization: "Bearer " + token };
    if (body) headers["Content-Type"] = "application/json; charset=UTF-8";
    const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined });
    if (!res.ok) throw new Error(await errorText(res));
    return res.status === 204 ? null : res.json();
  }

  async function list(q, fields) {
    const out = [];
    let pageToken = "";
    do {
      const params = new URLSearchParams({
        q, fields: `nextPageToken, files(${fields})`, pageSize: "1000", spaces: "drive",
      });
      if (pageToken) params.set("pageToken", pageToken);
      const data = await api("GET", `${API}/files?${params}`);
      out.push(...data.files);
      pageToken = data.nextPageToken || "";
    } while (pageToken);
    return out;
  }

  async function ensureRoot() {
    const found = await list(
      "appProperties has { key='wowsync' and value='root' } and trashed=false", "id, name");
    if (found.length) return found[0].id;
    const created = await api("POST", `${API}/files?fields=id`, {
      name: window.WOWSYNC_CONFIG.DRIVE_ROOT_FOLDER_NAME,
      mimeType: FOLDER,
      appProperties: { wowsync: "root" },
    });
    return created.id;
  }

  async function listProfiles(rootId) {
    const files = await list(
      `'${esc(rootId)}' in parents and mimeType='${FOLDER}' and trashed=false`, "id, name, createdTime");
    return files.sort((a, b) => a.createdTime.localeCompare(b.createdTime));
  }

  function createProfile(rootId, name) {
    return api("POST", `${API}/files?fields=id,name,createdTime`, {
      name, mimeType: FOLDER, parents: [rootId], appProperties: { wowsync: "profile" },
    });
  }

  function deleteProfile(id) {
    return api("DELETE", `${API}/files/${encodeURIComponent(id)}`);
  }

  // 버전별 업로드 파일 하나 삭제
  function deleteFile(id) {
    return api("DELETE", `${API}/files/${encodeURIComponent(id)}`);
  }

  // 프로필 안의 버전별 업로드 파일 → { 버전키: 파일정보 } (같은 버전이 여러 개면 최신 것)
  async function listVersionFiles(profileId) {
    const files = await list(
      `'${esc(profileId)}' in parents and mimeType!='${FOLDER}' and trashed=false`,
      "id, name, size, modifiedTime, appProperties");
    const map = {};
    for (const f of files) {
      const key = ((f.appProperties && f.appProperties.version) || f.name.replace(/\.zip$/i, "")).toLowerCase();
      if (!map[key] || map[key].modifiedTime < f.modifiedTime) map[key] = f;
    }
    return map;
  }

  // 업로드 (existingId가 있으면 그 파일 내용을 교체 = 덮어쓰기)
  async function uploadZip({ profileId, versionKey, existingId, blob, onProgress }) {
    const token = await getToken();
    const meta = {
      name: versionKey + ".zip",
      mimeType: "application/zip",
      appProperties: { wowsync: "version", version: versionKey },
    };
    let url, method;
    if (existingId) {
      url = `${UPLOAD}/files/${encodeURIComponent(existingId)}?uploadType=resumable`;
      method = "PATCH";
    } else {
      url = `${UPLOAD}/files?uploadType=resumable`;
      method = "POST";
      meta.parents = [profileId];
    }
    const start = await fetch(url, {
      method,
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json; charset=UTF-8" },
      body: JSON.stringify(meta),
    });
    if (!start.ok) throw new Error(await errorText(start));
    const sessionUrl = start.headers.get("Location");
    if (!sessionUrl) throw new Error(I18n.t("err_drive_upload_start"));

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", sessionUrl);
      xhr.upload.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve(JSON.parse(xhr.responseText || "{}"));
        else reject(new Error(I18n.t("err_drive_upload", { status: xhr.status })));
      };
      xhr.onerror = () => reject(new Error(I18n.t("err_drive_upload_net")));
      xhr.send(blob);
    });
  }

  async function downloadFile(id, onProgress) {
    const token = await getToken();
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("GET", `${API}/files/${encodeURIComponent(id)}?alt=media`);
      xhr.setRequestHeader("Authorization", "Bearer " + token);
      xhr.responseType = "blob";
      xhr.onprogress = (e) => { if (e.lengthComputable && onProgress) onProgress(e.loaded / e.total); };
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) resolve(xhr.response);
        else reject(new Error(I18n.t("err_drive_download", { status: xhr.status })));
      };
      xhr.onerror = () => reject(new Error(I18n.t("err_drive_download_net")));
      xhr.send();
    });
  }

  return { init, ensureRoot, listProfiles, createProfile, deleteProfile, deleteFile, listVersionFiles, uploadZip, downloadFile };
})();
