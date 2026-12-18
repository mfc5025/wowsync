// WoWSync 웹페이지 설정 (배포 전에 아래 값을 바꿔야 합니다)
window.WOWSYNC_CONFIG = {
  // Google Cloud에서 만든 OAuth 클라이언트 ID
  GOOGLE_CLIENT_ID: "305270583377-a0odgsjovm5ev4oomhglic9ra9tpkbrr.apps.googleusercontent.com",

  // 로컬 도우미 주소 (도우미 config.py의 PORT와 같아야 함)
  HELPER_URL: "http://127.0.0.1:48620",

  // 도우미 exe 다운로드 주소 (GitHub 릴리스에 올린 뒤 주소를 넣으세요)
  // GitHub Pages 주소(https://아이디.github.io/저장소/)에서 자동으로
  // 같은 저장소의 최신 릴리스 파일 주소를 만듭니다. (직접 바꿀 필요 없음)
  HELPER_DOWNLOAD_URL: (() => {
    const host = location.hostname;
    if (host.endsWith(".github.io")) {
      const owner = host.slice(0, -".github.io".length);
      const first = location.pathname.split("/").filter(Boolean)[0] || "";
      const repo = first && !first.includes(".") ? first : host;
      return `https://github.com/${owner}/${repo}/releases/latest/download/WSyncHelper.exe`;
    }
    return "WSyncHelper.exe";
  })(),

  // 구글 드라이브에 만들어질 앱 전용 폴더 이름
  DRIVE_ROOT_FOLDER_NAME: "WoWSync",

  // 개발 버전 여부 (true면 '테스트용 폴더' 기능 표시)
  DEV_MODE: false,
};
