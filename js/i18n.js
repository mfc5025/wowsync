// 화면 언어 (한국어 / English)
// 사용: I18n.t("키", { 이름: 값 })  → 문장 안의 {이름} 을 값으로 바꿈
window.I18n = (() => {
  const STORAGE_KEY = "wowsync_lang";

  const DICT = {
    ko: {
      // 공통
      page_title: "와우싱크 WoWSync - 와우 애드온 동기화·옮기기 | WoW AddOn Sync & Transfer",
      subtitle: "와우 애드온·개인 설정 관리, 와우싱크",
      footer: "PC방 등 공용 PC에서는 사용 후 반드시 '로그아웃'을 누르세요.",
      ok: "확인", cancel: "취소", close: "닫기", delete: "삭제",
      step: "Step {n}.",
      tag_test: "테스트", tag_dev: "개발용",
      tag_installed: "설치됨", tag_missing: "설치안됨",
      created: "{time} 생성",

      // 버전 이름
      ver__retail_: "리테일", ver__classic_: "클래식", ver__classic_era_: "클래식 시대",
      ver__anniversary_: "클래식 기념 서버", ver__forever_: "포에버",
      ver__ptr_: "리테일 PTR", ver__xptr_: "리테일 PTR 2", ver__beta_: "리테일 베타",
      ver__classic_ptr_: "클래식 PTR", ver__classic_beta_: "클래식 베타", ver__classic_era_ptr_: "클래식 시대 PTR",

      // 도우미
      helper_off_title: "로컬 도우미가 실행되지 않았습니다.",
      helper_off_desc: "업로드·다운로드를 하려면 도우미를 실행하세요. 실행되면 이 페이지가 자동으로 연결됩니다.",
      helper_run: "실행", helper_or: "또는", helper_download: "도우미 다운로드",
      helper_run_toast: "브라우저가 'WoWSync 도우미 열기'를 물으면 '열기'를 누르세요.",
      helper_run_note: "'실행'은 이 PC에서 도우미를 한 번 이상 직접 실행한 적이 있을 때만 동작합니다.",
      helper_run_note_hl: "반응이 없으면 '도우미 다운로드'로 내려받아 실행하세요.",
      helper_security_note: "실행 시 'Windows의 PC 보호' 창이 뜨면 '추가 정보 → 실행'을 누르세요. 브라우저가 '로컬 네트워크 접근'을 물으면 '허용'을 누르세요.",
      helper_on: "● 도우미 연결됨 (v{version})",
      redetect: "다시 감지", browse: "와우 폴더 직접 지정",
      detecting: "감지 중...",
      detected_toast: "와우 버전 {n}개를 감지했습니다.",
      browse_toast: "PC 화면에 열린 폴더 선택 창에서 와우 폴더를 선택하세요.",
      browse_added: "와우 폴더를 추가했습니다.",
      test_create_default: "테스트용 폴더 생성 (기본 위치)",
      test_create_custom: "테스트용 폴더 생성 (다른 위치)",
      test_remove: "테스트용 폴더 삭제",
      test_creating: "테스트 폴더를 만드는 중...",
      test_created: "테스트 폴더 생성 완료: {root}",
      test_remove_title: "테스트 폴더 삭제",
      test_remove_msg: "테스트용으로 만든 와우 폴더를 모두 삭제합니다.\n(실제 와우 폴더는 삭제하지 않습니다)",
      test_removing: "테스트 폴더를 삭제하는 중...",
      test_removed: "삭제 완료: {list}",
      test_none: "삭제할 테스트 폴더가 없습니다.",

      // 로그인
      login: "구글 로그인", login_preparing: "로그인 준비 중...", logout: "로그아웃",
      loading_profiles: "프로필 목록을 불러오는 중...",
      link_not_found: "링크의 프로필을 찾을 수 없습니다. (삭제되었거나 다른 계정의 프로필)",
      login_failed: "구글 로그인 실패: {err}",
      login_popup_closed: "로그인 창이 닫혔습니다.",
      login_popup_blocked: "구글 로그인 창을 열 수 없습니다. (팝업 차단 확인)",
      logout_title: "로그아웃했습니다",
      logout_msg: "이 웹페이지에서 로그아웃했습니다.\n하지만 브라우저의 구글 계정 로그인은 그대로 남아 있습니다.\n\nPC방 등 공용 PC라면 아래 '구글 계정 로그아웃'도 눌러 주세요.",
      google_logout: "구글 계정 로그아웃",

      // 프로필
      profiles: "프로필", new_profile: "+ 새 프로필", new_profile_title: "새 프로필",
      profile_name: "프로필 이름", profile_name_ph: "예: 메인 PC 설정", create: "만들기",
      name_empty: "프로필 이름을 입력하세요.",
      name_long: "프로필 이름은 40자 이내로 입력하세요.",
      name_dup: "같은 이름의 프로필이 이미 있습니다.",
      loading_profile: "'{name}' 프로필을 불러오는 중...",
      creating_profile: "프로필을 만드는 중...",
      profile_created: "'{name}' 프로필을 만들었습니다.",
      delete_profile_aria: "{name} 프로필 삭제", delete_profile_tip: "프로필 삭제",
      delete_profile_title: "프로필 삭제",
      delete_profile_msg: "'{name}' 프로필과 그 안의 모든 업로드 파일을 구글 드라이브에서 삭제합니다.\n삭제한 프로필은 복구할 수 없습니다.",
      deleting_profile: "프로필을 삭제하는 중...",
      profile_deleted: "'{name}' 프로필을 삭제했습니다.",

      // 업로드 현황
      status_title: "'{name}' 업로드 현황",
      status_need_helper: "도우미가 연결되면 이 PC에서 감지된 와우 버전별 현황이 표시됩니다.",
      status_no_versions: "이 PC에서 감지된 와우 버전이 없습니다.",
      col_version: "버전", col_folder: "이 PC의 폴더", col_status: "업로드 현황", col_actions: "작업",
      no_upload: "업로드 없음", no_upload_tip: "업로드된 파일이 없습니다",
      upload: "업로드", download: "다운로드", download_all: "전체 다운로드",
      not_on_pc: "이 PC에 설치되지 않음",
      not_on_pc_tip: "이 PC에서 감지되지 않은 버전입니다",
      first_run_warn: "이 PC에서 첫 실행입니다.\n업로드 시 원본 데이터 손실 주의",
      // 삭제
      delete_file_title: "업로드 파일 삭제",
      delete_file_msg: "'{name}' 프로필의 {label} 업로드본({time}, {size})을 구글 드라이브에서 삭제합니다.\n삭제한 업로드본은 복구할 수 없습니다.\n\nPC의 와우 폴더는 변경되지 않습니다.",
      deleting_file: "{label} 업로드본을 삭제하는 중...",
      file_deleted: "{label} 업로드본을 삭제했습니다.",
      delete_failed: "삭제 실패",

      // 업로드
      upload_target_title: "업로드 대상 선택",
      upload_overwrite: " 현재 프로필 '{name}'에 덮어쓰기",
      upload_other: " 다른 프로필에 올리기",
      upload_new_option: "+ 새 프로필 만들기",
      upload_new_ph: "새 프로필 이름",
      creating_new_profile: "새 프로필을 만드는 중...",
      checking_target: "업로드 대상을 확인하는 중...",
      overwrite_title: "덮어쓰기 확인",
      overwrite_msg: "'{name}' 프로필에 이미 {label} 업로드본이 있습니다.\n({time}, {size})\n덮어쓸까요?",
      overwrite: "덮어쓰기",
      packing: "{label} 폴더를 압축하는 중... (애드온이 많으면 시간이 걸립니다)",
      uploading: "구글 드라이브에 업로드 중... ({size}, 파일 {n}개)",
      uploading_pct: "구글 드라이브에 업로드 중... {pct}% ({size})",
      upload_done: "'{name}' 프로필에 {label} 업로드를 완료했습니다.",
      upload_failed: "업로드 실패",

      // 다운로드
      download_title: "다운로드 (폴더 교체)",
      download_msg: "{label} 폴더의 Interface, WTF, Fonts 폴더를 모두 삭제하고\n'{name}' 프로필의 업로드본({time})으로 교체합니다.\n\n대상: {path}\n\n와우를 종료한 상태에서 진행하세요.",
      replace: "교체",
      downloading: "{prefix}{label}: 구글 드라이브에서 내려받는 중... ({size})",
      downloading_pct: "{prefix}{label}: 구글 드라이브에서 내려받는 중... {pct}% ({size})",
      restoring: "{prefix}{label}: 기존 폴더를 삭제하고 새 파일을 배치하는 중...",
      download_done: "{label} 교체 완료 (파일 {n}개)",
      download_failed: "다운로드 실패",
      download_all_title: "전체 다운로드 (폴더 교체)",
      download_all_msg: "아래 {n}개 버전의 Interface, WTF, Fonts 폴더를 모두 삭제하고\n'{name}' 프로필의 업로드본으로 교체합니다.\n\n{list}\n\n와우를 종료한 상태에서 진행하세요.",
      replace_all: "전체 교체",
      download_all_stopped_title: "전체 다운로드 중단",
      download_all_stopped: "{label} 교체 중 오류가 발생해 중단했습니다.\n{err}\n\n완료: {done}",
      download_all_rest: "\n진행 안 함: {rest}",
      none: "없음",
      download_all_done: "전체 다운로드 완료: {list}",

      // 오류
      err_helper_connect: "로컬 도우미와 연결할 수 없습니다. 도우미가 실행 중인지 확인하세요.",
      err_helper: "도우미 오류 ({status})",
      err_drive: "구글 드라이브 오류 ({status})",
      err_drive_upload_start: "구글 드라이브 업로드를 시작하지 못했습니다.",
      err_drive_upload: "구글 드라이브 업로드 실패 ({status})",
      err_drive_upload_net: "구글 드라이브 업로드 중 네트워크 오류가 발생했습니다.",
      err_drive_download: "구글 드라이브 다운로드 실패 ({status})",
      err_drive_download_net: "구글 드라이브 다운로드 중 네트워크 오류가 발생했습니다.",
    },

    en: {
      page_title: "와우싱크 WoWSync - 와우 애드온 동기화·옮기기 | WoW AddOn Sync & Transfer",
      subtitle: "WoW AddOn & personal settings manager",
      footer: "On shared PCs (e.g. PC cafés), always click 'Sign out' when you are done.",
      ok: "OK", cancel: "Cancel", close: "Close", delete: "Delete",
      step: "Step {n}.",
      tag_test: "Test", tag_dev: "Dev",
      tag_installed: "Installed", tag_missing: "Not installed",
      created: "Created {time}",

      ver__retail_: "Retail", ver__classic_: "Classic", ver__classic_era_: "Classic Era",
      ver__anniversary_: "Classic Anniversary", ver__forever_: "Forever",
      ver__ptr_: "Retail PTR", ver__xptr_: "Retail PTR 2", ver__beta_: "Retail Beta",
      ver__classic_ptr_: "Classic PTR", ver__classic_beta_: "Classic Beta", ver__classic_era_ptr_: "Classic Era PTR",

      helper_off_title: "The local helper is not running.",
      helper_off_desc: "Run the helper to upload and download. This page connects automatically once it is running.",
      helper_run: "Run", helper_or: "or", helper_download: "Download helper",
      helper_run_toast: "If your browser asks to open 'WoWSync helper', click 'Open'.",
      helper_run_note: "'Run' only works if you have run the helper on this PC at least once.",
      helper_run_note_hl: "If nothing happens, use 'Download helper' and run it.",
      helper_security_note: "If 'Windows protected your PC' appears, click 'More info → Run anyway'. If your browser asks for 'local network access', click 'Allow'.",
      helper_on: "● Helper connected (v{version})",
      redetect: "Detect again", browse: "Choose WoW folder",
      detecting: "Detecting...",
      detected_toast: "Detected {n} WoW version(s).",
      browse_toast: "Select your WoW folder in the folder window that opened on your PC.",
      browse_added: "WoW folder added.",
      test_create_default: "Create test folder (default location)",
      test_create_custom: "Create test folder (other location)",
      test_remove: "Delete test folders",
      test_creating: "Creating test folder...",
      test_created: "Test folder created: {root}",
      test_remove_title: "Delete test folders",
      test_remove_msg: "All WoW folders created for testing will be deleted.\n(Real WoW folders are not touched.)",
      test_removing: "Deleting test folders...",
      test_removed: "Deleted: {list}",
      test_none: "There are no test folders to delete.",

      login: "Sign in with Google", login_preparing: "Preparing sign-in...", logout: "Sign out",
      loading_profiles: "Loading profiles...",
      link_not_found: "The linked profile could not be found. (Deleted or belongs to another account)",
      login_failed: "Google sign-in failed: {err}",
      login_popup_closed: "The sign-in window was closed.",
      login_popup_blocked: "Could not open the Google sign-in window. (Check your pop-up blocker)",
      logout_title: "Signed out",
      logout_msg: "You have signed out of this page.\nYour Google account is still signed in to this browser.\n\nOn a shared PC, also click 'Sign out of Google' below.",
      google_logout: "Sign out of Google",

      profiles: "Profiles", new_profile: "+ New profile", new_profile_title: "New profile",
      profile_name: "Profile name", profile_name_ph: "e.g. Main PC settings", create: "Create",
      name_empty: "Enter a profile name.",
      name_long: "Profile names can be up to 40 characters.",
      name_dup: "A profile with this name already exists.",
      loading_profile: "Loading profile '{name}'...",
      creating_profile: "Creating profile...",
      profile_created: "Profile '{name}' created.",
      delete_profile_aria: "Delete profile {name}", delete_profile_tip: "Delete profile",
      delete_profile_title: "Delete profile",
      delete_profile_msg: "Profile '{name}' and all of its uploads will be deleted from Google Drive.\nDeleted profiles cannot be recovered.",
      deleting_profile: "Deleting profile...",
      profile_deleted: "Profile '{name}' deleted.",

      status_title: "'{name}' upload status",
      status_need_helper: "Once the helper is connected, the status of each WoW version on this PC is shown here.",
      status_no_versions: "No WoW versions were detected on this PC.",
      col_version: "Version", col_folder: "Folder on this PC", col_status: "Upload status", col_actions: "Actions",
      no_upload: "No upload", no_upload_tip: "Nothing has been uploaded",
      upload: "Upload", download: "Download", download_all: "Download all",
      not_on_pc: "Not installed on this PC",
      not_on_pc_tip: "This version was not detected on this PC",
      first_run_warn: "First run on this PC.\nUploading may cause loss of your original data.",
      delete_file_title: "Delete upload",
      delete_file_msg: "The {label} upload ({time}, {size}) in profile '{name}' will be deleted from Google Drive.\nDeleted uploads cannot be recovered.\n\nThe WoW folders on this PC are not changed.",
      deleting_file: "Deleting {label} upload...",
      file_deleted: "{label} upload deleted.",
      delete_failed: "Delete failed",

      upload_target_title: "Choose upload target",
      upload_overwrite: " Overwrite current profile '{name}'",
      upload_other: " Upload to another profile",
      upload_new_option: "+ Create new profile",
      upload_new_ph: "New profile name",
      creating_new_profile: "Creating new profile...",
      checking_target: "Checking upload target...",
      overwrite_title: "Confirm overwrite",
      overwrite_msg: "Profile '{name}' already has a {label} upload.\n({time}, {size})\nOverwrite it?",
      overwrite: "Overwrite",
      packing: "Compressing {label} folders... (this may take a while with many addons)",
      uploading: "Uploading to Google Drive... ({size}, {n} files)",
      uploading_pct: "Uploading to Google Drive... {pct}% ({size})",
      upload_done: "{label} uploaded to profile '{name}'.",
      upload_failed: "Upload failed",

      download_title: "Download (replace folders)",
      download_msg: "The Interface, WTF and Fonts folders of {label} will be deleted\nand replaced with the upload from profile '{name}' ({time}).\n\nTarget: {path}\n\nClose WoW before continuing.",
      replace: "Replace",
      downloading: "{prefix}{label}: downloading from Google Drive... ({size})",
      downloading_pct: "{prefix}{label}: downloading from Google Drive... {pct}% ({size})",
      restoring: "{prefix}{label}: deleting old folders and placing new files...",
      download_done: "{label} replaced ({n} files)",
      download_failed: "Download failed",
      download_all_title: "Download all (replace folders)",
      download_all_msg: "The Interface, WTF and Fonts folders of the {n} version(s) below will be deleted\nand replaced with the uploads from profile '{name}'.\n\n{list}\n\nClose WoW before continuing.",
      replace_all: "Replace all",
      download_all_stopped_title: "Download all stopped",
      download_all_stopped: "Stopped because an error occurred while replacing {label}.\n{err}\n\nCompleted: {done}",
      download_all_rest: "\nNot processed: {rest}",
      none: "none",
      download_all_done: "Download all completed: {list}",

      err_helper_connect: "Cannot connect to the local helper. Check that the helper is running.",
      err_helper: "Helper error ({status})",
      err_drive: "Google Drive error ({status})",
      err_drive_upload_start: "Could not start the Google Drive upload.",
      err_drive_upload: "Google Drive upload failed ({status})",
      err_drive_upload_net: "A network error occurred while uploading to Google Drive.",
      err_drive_download: "Google Drive download failed ({status})",
      err_drive_download_net: "A network error occurred while downloading from Google Drive.",
    },
    "zh-Hant": {
      page_title: "와우싱크 WoWSync - 와우 애드온 동기화·옮기기 | WoW AddOn Sync & Transfer",
      subtitle: "魔獸世界插件與個人設定管理",
      footer: "在網咖等公用電腦上，使用完畢後請務必點擊「登出」。",
      ok: "確定", cancel: "取消", close: "關閉", delete: "刪除",
      step: "Step {n}.",
      tag_test: "測試", tag_dev: "開發用",
      tag_installed: "已安裝", tag_missing: "未安裝",
      created: "{time} 建立",

      ver__retail_: "正式版", ver__classic_: "經典版", ver__classic_era_: "經典時期",
      ver__anniversary_: "經典週年伺服器", ver__forever_: "Forever",
      ver__ptr_: "正式版 PTR", ver__xptr_: "正式版 PTR 2", ver__beta_: "正式版 Beta",
      ver__classic_ptr_: "經典版 PTR", ver__classic_beta_: "經典版 Beta", ver__classic_era_ptr_: "經典時期 PTR",

      helper_off_title: "本機小幫手尚未執行。",
      helper_off_desc: "若要上傳或下載，請執行小幫手。小幫手執行後，此頁面會自動連線。",
      helper_run: "執行", helper_or: "或", helper_download: "下載小幫手",
      helper_run_toast: "若瀏覽器詢問是否開啟「WoWSync 小幫手」，請點擊「開啟」。",
      helper_run_note: "「執行」僅在此電腦曾至少直接執行過一次小幫手時才有效。",
      helper_run_note_hl: "若沒有反應，請點擊「下載小幫手」下載後執行。",
      helper_security_note: "執行時若出現「Windows 已保護您的電腦」，請點擊「其他資訊 → 仍要執行」。若瀏覽器詢問「區域網路存取」，請點擊「允許」。",
      helper_on: "● 小幫手已連線 (v{version})",
      redetect: "重新偵測", browse: "手動指定魔獸資料夾",
      detecting: "偵測中...",
      detected_toast: "已偵測到 {n} 個魔獸版本。",
      browse_toast: "請在電腦上開啟的資料夾選擇視窗中，選擇魔獸資料夾。",
      browse_added: "已新增魔獸資料夾。",
      test_create_default: "建立測試資料夾（預設位置）",
      test_create_custom: "建立測試資料夾（其他位置）",
      test_remove: "刪除測試資料夾",
      test_creating: "正在建立測試資料夾...",
      test_created: "測試資料夾建立完成：{root}",
      test_remove_title: "刪除測試資料夾",
      test_remove_msg: "將刪除所有為測試而建立的魔獸資料夾。\n（不會刪除實際的魔獸資料夾）",
      test_removing: "正在刪除測試資料夾...",
      test_removed: "刪除完成：{list}",
      test_none: "沒有可刪除的測試資料夾。",

      login: "Google 登入", login_preparing: "正在準備登入...", logout: "登出",
      loading_profiles: "正在載入設定檔清單...",
      link_not_found: "找不到連結中的設定檔。（已刪除或屬於其他帳號）",
      login_failed: "Google 登入失敗：{err}",
      login_popup_closed: "登入視窗已關閉。",
      login_popup_blocked: "無法開啟 Google 登入視窗。（請檢查彈出式視窗封鎖設定）",
      logout_title: "已登出",
      logout_msg: "您已登出此網頁。\n但瀏覽器中的 Google 帳號仍保持登入狀態。\n\n若是網咖等公用電腦，請一併點擊下方的「登出 Google 帳號」。",
      google_logout: "登出 Google 帳號",

      profiles: "設定檔", new_profile: "+ 新增設定檔", new_profile_title: "新增設定檔",
      profile_name: "設定檔名稱", profile_name_ph: "例如：主電腦設定", create: "建立",
      name_empty: "請輸入設定檔名稱。",
      name_long: "設定檔名稱最多 40 個字。",
      name_dup: "已有相同名稱的設定檔。",
      loading_profile: "正在載入「{name}」設定檔...",
      creating_profile: "正在建立設定檔...",
      profile_created: "已建立「{name}」設定檔。",
      delete_profile_aria: "刪除 {name} 設定檔", delete_profile_tip: "刪除設定檔",
      delete_profile_title: "刪除設定檔",
      delete_profile_msg: "將從 Google 雲端硬碟刪除「{name}」設定檔及其中所有上傳檔案。\n刪除的設定檔無法復原。",
      deleting_profile: "正在刪除設定檔...",
      profile_deleted: "已刪除「{name}」設定檔。",

      status_title: "「{name}」上傳狀態",
      status_need_helper: "小幫手連線後，將顯示此電腦上偵測到的各魔獸版本狀態。",
      status_no_versions: "此電腦上未偵測到魔獸版本。",
      col_version: "版本", col_folder: "此電腦的資料夾", col_status: "上傳狀態", col_actions: "操作",
      no_upload: "尚未上傳", no_upload_tip: "沒有已上傳的檔案",
      upload: "上傳", download: "下載", download_all: "全部下載",
      not_on_pc: "此電腦未安裝",
      not_on_pc_tip: "此電腦上未偵測到此版本",
      first_run_warn: "這是此電腦首次執行。\n上傳時請注意原始資料遺失的風險。",
      delete_file_title: "刪除上傳檔案",
      delete_file_msg: "將從 Google 雲端硬碟刪除「{name}」設定檔中的 {label} 上傳檔案（{time}，{size}）。\n刪除的上傳檔案無法復原。\n\n電腦上的魔獸資料夾不會變更。",
      deleting_file: "正在刪除 {label} 上傳檔案...",
      file_deleted: "已刪除 {label} 上傳檔案。",
      delete_failed: "刪除失敗",

      upload_target_title: "選擇上傳目標",
      upload_overwrite: " 覆蓋目前的設定檔「{name}」",
      upload_other: " 上傳到其他設定檔",
      upload_new_option: "+ 建立新設定檔",
      upload_new_ph: "新設定檔名稱",
      creating_new_profile: "正在建立新設定檔...",
      checking_target: "正在確認上傳目標...",
      overwrite_title: "確認覆蓋",
      overwrite_msg: "「{name}」設定檔中已有 {label} 上傳檔案。\n（{time}，{size}）\n要覆蓋嗎？",
      overwrite: "覆蓋",
      packing: "正在壓縮 {label} 資料夾...（插件較多時需要一些時間）",
      uploading: "正在上傳到 Google 雲端硬碟...（{size}，{n} 個檔案）",
      uploading_pct: "正在上傳到 Google 雲端硬碟... {pct}%（{size}）",
      upload_done: "已完成 {label} 上傳到「{name}」設定檔。",
      upload_failed: "上傳失敗",

      download_title: "下載（替換資料夾）",
      download_msg: "將刪除 {label} 的 Interface、WTF、Fonts 資料夾，\n並替換為「{name}」設定檔的上傳檔案（{time}）。\n\n目標：{path}\n\n請先關閉魔獸世界再繼續。",
      replace: "替換",
      downloading: "{prefix}{label}：正在從 Google 雲端硬碟下載...（{size}）",
      downloading_pct: "{prefix}{label}：正在從 Google 雲端硬碟下載... {pct}%（{size}）",
      restoring: "{prefix}{label}：正在刪除舊資料夾並放置新檔案...",
      download_done: "{label} 替換完成（{n} 個檔案）",
      download_failed: "下載失敗",
      download_all_title: "全部下載（替換資料夾）",
      download_all_msg: "將刪除下列 {n} 個版本的 Interface、WTF、Fonts 資料夾，\n並替換為「{name}」設定檔的上傳檔案。\n\n{list}\n\n請先關閉魔獸世界再繼續。",
      replace_all: "全部替換",
      download_all_stopped_title: "全部下載已中斷",
      download_all_stopped: "替換 {label} 時發生錯誤，已中斷。\n{err}\n\n已完成：{done}",
      download_all_rest: "\n未處理：{rest}",
      none: "無",
      download_all_done: "全部下載完成：{list}",

      err_helper_connect: "無法連線到本機小幫手。請確認小幫手是否正在執行。",
      err_helper: "小幫手錯誤（{status}）",
      err_drive: "Google 雲端硬碟錯誤（{status}）",
      err_drive_upload_start: "無法開始 Google 雲端硬碟上傳。",
      err_drive_upload: "Google 雲端硬碟上傳失敗（{status}）",
      err_drive_upload_net: "上傳到 Google 雲端硬碟時發生網路錯誤。",
      err_drive_download: "Google 雲端硬碟下載失敗（{status}）",
      err_drive_download_net: "從 Google 雲端硬碟下載時發生網路錯誤。",
    },
  };

  function initialLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && DICT[saved]) return saved;
    } catch (_) { /* 무시 */ }
    const nav = (navigator.language || "ko").toLowerCase();
    if (nav.startsWith("ko")) return "ko";
    if (nav.startsWith("zh")) return "zh-Hant"; // 중국어 브라우저는 번체로 표시
    return "en";
  }

  let lang = initialLang();
  const listeners = [];

  function t(key, params = {}) {
    const s = (DICT[lang] && DICT[lang][key]) ?? DICT.ko[key] ?? key;
    return s.replace(/\{(\w+)\}/g, (m, k) => (k in params ? String(params[k]) : m));
  }

  // 버전 폴더 이름(_retail_ 등) → 현재 언어의 표시 이름 (사전에 없으면 폴더 이름 그대로)
  function versionLabel(key, fallback) {
    const k = "ver_" + key;
    return DICT[lang][k] || DICT.ko[k] || fallback || key;
  }

  // HTML 안의 data-i18n="키" 요소 글자 바꾸기
  function applyStatic() {
    document.documentElement.lang = lang;
    document.title = t("page_title");
    document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = t(n.dataset.i18n); });
  }

  function setLang(next) {
    if (!DICT[next] || next === lang) return;
    lang = next;
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (_) { /* 무시 */ }
    applyStatic();
    listeners.forEach((fn) => fn(lang));
  }

  return {
    t, versionLabel, applyStatic, setLang,
    get lang() { return lang; },
    onChange(fn) { listeners.push(fn); },
  };
})();
