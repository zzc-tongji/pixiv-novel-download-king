// ==UserScript==
// @name         Pixiv Novel Download King
// @name:zh-CN   Pixiv小说下载王
// @name:zh-TW   Pixiv小說下載王
// @name:ja      Pixiv小説ダウンロード王
// @name:ko      Pixiv소설 다운로드 킹
// @namespace    calary.tampermonkey
// @version      0.4.2
// @description  Your best Pixiv novel downloader, supporting downloads of single works, series, author collections, tag-based collections, and bookmarks
// @description:zh-CN 您最好的pixiv小说下载助手，支持下载单页、系列、作者、标签、收藏夹的小说
// @description:zh-TW 您最好的pixiv小說下載助手，支持下載單頁、系列、作者、標籤、收藏夾的小說
// @description:ja  最高のPixiv小説ダウンローダー。単一作品、シリーズ、作者コレクション、タグ別コレクション、ブックマークのダウンロードをサポートします
// @description:ko  최고의 Pixiv 소설 다운로더. 단일 작품, 시리즈, 작가별 모음, 태그별 모음, 북마크 다운로드를 지원합니다
// @author       eyeyani
// @license      GPL-3.0
// @match        https://*.pixiv.net/*
// @icon         https://www.pixiv.net/favicon.ico
// @require      https://cdnjs.cloudflare.com/ajax/libs/jquery/3.6.0/jquery.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js
// @require      https://cdnjs.cloudflare.com/ajax/libs/FileSaver.js/2.0.5/FileSaver.min.js
// @grant        none
// @run-at       document-end
// @downloadURL https://update.greasyfork.org/scripts/523666/Pixiv%20Novel%20Download%20King.user.js
// @updateURL https://update.greasyfork.org/scripts/523666/Pixiv%20Novel%20Download%20King.meta.js
// ==/UserScript==

(function() {
    'use strict';

const config = {
    maxConcurrent: 3,
    requestGapMs: 180,
    uiUpdateIntervalMs: 300,
};

const rawLang = (
    window.navigator.language ||
    window.navigator.browserLanguage ||
    "en-us"
).toLowerCase();

function resolveLang(lang) {
    if (lang.startsWith("zh-cn") || lang.startsWith("zh-hans")) return "zh-cn";
    if (lang.startsWith("zh-tw") || lang.startsWith("zh-hant") || lang.startsWith("zh-hk")) return "zh-tw";
    if (lang.startsWith("ja")) return "ja";
    if (lang.startsWith("ko")) return "ko";
    return "en-us";
}

const lang = resolveLang(rawLang);

    const i18nMap = {
        "en-us": {
            ui_title: "Pixiv Novel Download King",
            ui_dl_page: "Download This Page",
            ui_dl_author: "Batch Download This Author",
            ui_dl_series: "Batch Download This Series",
            ui_dl_list: "Batch Download This List",
            ui_dl_favlist: "Batch Download Bookmark List",
            ui_start: "START",
            ui_pause: "PAUSE",
            ui_resume: "RESUME",
            ui_retry: "RETRY",
            ui_cancel: "CANCEL",
            ui_dl_current_page: "Current Page",
            ui_all: "ZIP All",
            ui_specific: "Specific Chapters",
            ui_merge: "Merge into Single TXT",
            ui_chapter: "Chapter(s)",
            error_default: "Something went wrong",
            error_notpage: "This is not a novel page.",
            error_notauthor: "This is not an author page.",
            error_notseries: "This is not a series page.",
            error_notlist: "This is not a list page.",
            error_notfavlist: "This is not a bookmark page",
            error_invalid_chapter_input: "Invalid chapter input.",
            error_no_chapters_found: "No chapters found matching your input.",
            ui_page: "Page",
            ui_batch_download: "Batch Download",
            ui_batch_download_options: "Batch Download Options",
            ui_single_download: "Single Download",
            ui_start_download: "Start Download",
            ui_download_scope: "Download Scope:",
            ui_auto_detect: "Auto Detect",
            ui_scope_author: "Author",
            ui_scope_series: "Series",
            ui_scope_list: "List",
            ui_scope_favlist: "Favorites",
            ui_chapter_selection: "Chapter Selection:",
            ui_all_chapters: "All",
            ui_specific_chapters: "Specific",
            ui_output_format: "Output Format:",
            ui_format_zip: "ZIP",
            ui_format_txt: "TXT",
            ui_start_batch_download: "Start Batch Download",
            txt_title: "Title: ",
            txt_novelid: "Novel ID: ",
            txt_author: "Author: ",
            txt_authorid: "Pixiv ID: ",
            txt_words: "Words: ",
            txt_likes: "Likes: ",
            txt_createtime: "Created: ",
            txt_updatetime: "Updated: ",
            txt_tags: "Tags: ",
            txt_desc: "Description: ",
            txt_words2: "words",
            txt_likes2: "likes",
            txt_pageno: "Page {0}",
            txt_fav: "Bookmarks",
            ui_scope_warning_list_all: "Tag search results may be very large. Please use specific list items, for example: 1-20.",
            ui_progress_loading_list: "Loading list: {0}/{1}",
            ui_progress_expanding_series: "Expanding series...",
            ui_progress_downloading: "Downloading: {0}/{1}",
            ui_progress_packing_zip: "Packing ZIP: {0}%",
            filename_suffix_split_txt_zip: "Chapter TXT Collection",
            filename_suffix_merged_txt_zip: "Merged TXT Collection",
            filename_novel_info_txt: "Novel Info.txt",
            ui_selection_default: "Download Selection:",
            ui_selection_chapter: "Chapter Selection:",
            ui_selection_work: "Work Selection:",
            ui_selection_bookmark: "Bookmark Selection:",
            ui_selection_result: "Result Selection:",
            ui_all_default: "All",
            ui_all_series: "Whole Series",
            ui_all_works: "All Works",
            ui_all_bookmarks: "All Bookmarks",
            ui_specific_default: "Specific",
            ui_specific_chapters: "Specific Chapters",
            ui_specific_books: "Specific Books",
            ui_specific_items: "Specific Items",
            ui_input_default: "No.:",
            ui_input_chapter: "Chapter:",
            ui_input_work: "Work No.:",
            ui_input_bookmark: "Bookmark No.:",
            ui_input_result: "Result No.:",
            ui_specific_placeholder: "e.g. 1-3 or 1,3-5,8",
            ui_specific_title: "Select by current list order, not Pixiv novel ID"
        },
        "zh-cn": {
            ui_title: "Pixiv小说下载王",
            ui_dl_page: "下载此页面",
            ui_dl_author: "批量下载此作者",
            ui_dl_series: "批量下载此系列",
            ui_dl_list: "批量下载此列表页",
            ui_dl_favlist: "批量下载收藏列表",
            ui_start: "开始",
            ui_pause: "暂停",
            ui_resume: "继续",
            ui_retry: "重试",
            ui_cancel: "取消",
            ui_dl_current_page: "当前页",
            ui_all: "打包为ZIP",
            ui_specific: "指定章节",
            ui_merge: "合并TXT",
            ui_chapter: "章节",
            error_default: "出错了",
            error_notpage: "该页不是小说页。",
            error_notauthor: "该页不是作者主页。",
            error_notseries: "该页不是系列页。",
            error_notlist: "该页不是列表页。",
            error_notfavlist: "该页不是收藏列表。",
            error_invalid_chapter_input: "无效的章节输入。",
            error_no_chapters_found: "没有找到符合您输入的章节。",
            txt_title: "标题：",
            txt_novelid: "作品id：",
            txt_author: "作者：",
            txt_authorid: "Pixiv ID：",
            txt_words: "字数：",
            txt_likes: "喜欢：",
            txt_createtime: "创建时间：",
            txt_updatetime: "更新时间：",
            txt_tags: "标签：",
            txt_desc: "描述：",
            txt_words2: "字",
            txt_likes2: "喜欢",
            txt_pageno: "第{0}页",
            txt_fav: "收藏",
            ui_page: "页",
            ui_batch_download: "批量下载",
            ui_batch_download_options: "批量下载选项",
            ui_single_download: "单页下载",
            ui_start_download: "开始下载此章",
            ui_download_scope: "下载范围：",
            ui_auto_detect: "自动检测",
            ui_scope_author: "作者",
            ui_scope_series: "系列",
            ui_scope_list: "列表",
            ui_scope_favlist: "收藏",
            ui_chapter_selection: "章节选择：",
            ui_all_chapters: "全部",
            ui_specific_chapters: "指定",
            ui_output_format: "输出格式：",
            ui_format_zip: "ZIP",
            ui_format_txt: "TXT",
            ui_start_batch_download: "开始批量下载",
            ui_scope_warning_list_all: "TAG 列表结果可能非常多，不提供全部下载。请使用“指定条目”，例如：1-20。",
            ui_progress_loading_list: "正在读取列表：{0}/{1}",
            ui_progress_expanding_series: "正在扩展系列...",
            ui_progress_downloading: "正在下载：{0}/{1}",
            ui_progress_packing_zip: "正在打包 ZIP：{0}%",
            filename_suffix_split_txt_zip: "分章TXT合集",
            filename_suffix_merged_txt_zip: "合并TXT合集",
            filename_novel_info_txt: "作品信息.txt",
            ui_selection_default: "下载选择：",
            ui_selection_chapter: "章节选择：",
            ui_selection_work: "作品选择：",
            ui_selection_bookmark: "收藏选择：",
            ui_selection_result: "结果选择：",
            ui_all_default: "全部",
            ui_all_series: "全系列",
            ui_all_works: "全部作品",
            ui_all_bookmarks: "全部收藏",
            ui_specific_default: "指定",
            ui_specific_chapters: "指定章节",
            ui_specific_books: "指定整本",
            ui_specific_items: "指定条目",
            ui_input_default: "序号：",
            ui_input_chapter: "章节：",
            ui_input_work: "作品序号：",
            ui_input_bookmark: "收藏序号：",
            ui_input_result: "结果序号：",
            ui_specific_placeholder: "例如：1-3 或 1,3-5,8",
            ui_specific_title: "按当前列表顺序选择，不是 Pixiv 作品 ID"
        },
        "zh-tw": {
            ui_title: "Pixiv小說下載王",
            ui_dl_page: "下載此頁面",
            ui_dl_author: "批量下載此作者",
            ui_dl_series: "批量下載此系列",
            ui_dl_list: "批量下載此列表頁",
            ui_dl_favlist: "批量下載收藏列表",
            ui_start: "開始",
            ui_pause: "暫停",
            ui_resume: "繼續",
            ui_retry: "重試",
            ui_cancel: "取消",
            ui_dl_current_page: "當前頁",
            ui_all: "打包爲ZIP",
            ui_specific: "指定章節",
            ui_merge: "合併TXT",
            ui_chapter: "章節",
            error_default: "出錯了",
            error_notpage: "該頁不是小說頁。",
            error_notauthor: "該頁不是作者主頁。",
            error_notseries: "該頁不是系列頁。",
            error_notlist: "該頁不是列表頁。",
            error_notfavlist: "該頁不是收藏列表。",
            error_invalid_chapter_input: "無效的章節輸入。",
            error_no_chapters_found: "沒有找到符合您輸入的章節。",
            txt_title: "標題：",
            txt_novelid: "作品id：",
            txt_author: "作者：",
            txt_authorid: "Pixiv ID：",
            txt_words: "字數：",
            txt_likes: "喜歡：",
            txt_createtime: "創建時間：",
            txt_updatetime: "更新時間：",
            txt_tags: "標籤：",
            txt_desc: "描述：",
            txt_words2: "字",
            txt_likes2: "喜歡",
            txt_pageno: "第{0}頁",
            txt_fav: "收藏",
            ui_page: "頁",
            ui_batch_download: "批量下載",
            ui_batch_download_options: "批量下載選項",
            ui_single_download: "單頁下載",
            ui_start_download: "開始下載此章",
            ui_download_scope: "下載範圍：",
            ui_auto_detect: "自動檢測",
            ui_scope_author: "作者",
            ui_scope_series: "系列",
            ui_scope_list: "列表",
            ui_scope_favlist: "收藏",
            ui_chapter_selection: "章節選擇：",
            ui_all_chapters: "全部",
            ui_specific_chapters: "指定",
            ui_output_format: "輸出格式：",
            ui_format_zip: "ZIP",
            ui_format_txt: "TXT",
            ui_start_batch_download: "開始批量下載",
            ui_scope_warning_list_all: "TAG 列表結果可能非常多，不提供全部下載。請使用「指定條目」，例如：1-20。",
            ui_progress_loading_list: "正在讀取列表：{0}/{1}",
            ui_progress_expanding_series: "正在展開系列...",
            ui_progress_downloading: "正在下載：{0}/{1}",
            ui_progress_packing_zip: "正在打包 ZIP：{0}%",
            filename_suffix_split_txt_zip: "分章TXT合集",
            filename_suffix_merged_txt_zip: "合併TXT合集",
            filename_novel_info_txt: "作品資訊.txt",
            ui_selection_default: "下載選擇：",
            ui_selection_chapter: "章節選擇：",
            ui_selection_work: "作品選擇：",
            ui_selection_bookmark: "收藏選擇：",
            ui_selection_result: "結果選擇：",
            ui_all_default: "全部",
            ui_all_series: "全系列",
            ui_all_works: "全部作品",
            ui_all_bookmarks: "全部收藏",
            ui_specific_default: "指定",
            ui_specific_chapters: "指定章節",
            ui_specific_books: "指定整本",
            ui_specific_items: "指定條目",
            ui_input_default: "序號：",
            ui_input_chapter: "章節：",
            ui_input_work: "作品序號：",
            ui_input_bookmark: "收藏序號：",
            ui_input_result: "結果序號：",
            ui_specific_placeholder: "例如：1-3 或 1,3-5,8",
            ui_specific_title: "按目前列表順序選擇，不是 Pixiv 作品 ID"
        },
        "ja": {
            ui_title: "Pixiv小説ダウンロード王",
            ui_dl_page: "このページをダウンロード",
            ui_dl_author: "この作者をまとめてダウンロード",
            ui_dl_series: "このシリーズをまとめてダウンロード",
            ui_dl_list: "このリストページをまとめてダウンロード",
            ui_dl_favlist: "ブックマークリストをまとめてダウンロード",
            ui_start: "開始",
            ui_pause: "一時停止",
            ui_resume: "再開",
            ui_retry: "再試行",
            ui_cancel: "キャンセル",
            ui_dl_current_page: "現在のページ",
            ui_all: "全部ZIPにする",
            ui_specific: "指定章",
            ui_merge: "TXTを結合",
            ui_chapter: "チャプター",
            error_default: "問題が発生しました",
            error_notpage: "これは小説ページではありません。",
            error_notauthor: "これは作者ページではありません。",
            error_notseries: "これはシリーズページではありません。",
            error_notlist: "これはリストページではありません。",
            error_notfavlist: "これはブックマークページではありません",
            error_invalid_chapter_input: "無効なチャプター入力です。",
            error_no_chapters_found: "入力に一致するチャプターが見つかりませんでした。",
            txt_title: "タイトル：",
            txt_novelid: "作品ID：",
            txt_author: "作者：",
            txt_authorid: "Pixiv ID：",
            txt_words: "文字数：",
            txt_likes: "いいね：",
            txt_createtime: "作成時間：",
            txt_updatetime: "更新時間：",
            txt_tags: "タグ：",
            txt_desc: "説明：",
            txt_words2: "文字",
            txt_likes2: "いいね",
            txt_pageno: "{0}ページ",
            txt_fav: "お気に入り",
            ui_page: "ページ",
            ui_batch_download: "バッチダウンロード",
            ui_batch_download_options: "バッチダウンロードオプション",
            ui_single_download: "シングルダウンロード",
            ui_start_download: "ダウンロードを開始",
            ui_download_scope: "ダウンロード範囲：",
            ui_auto_detect: "自動検出",
            ui_scope_author: "作者",
            ui_scope_series: "シリーズ",
            ui_scope_list: "リスト",
            ui_scope_favlist: "お気に入り",
            ui_chapter_selection: "章の選択：",
            ui_all_chapters: "すべて",
            ui_specific_chapters: "特定",
            ui_output_format: "出力フォーマット：",
            ui_format_zip: "ZIP",
            ui_format_txt: "TXT",
            ui_start_batch_download: "バッチダウンロードを開始",
            ui_scope_warning_list_all: "タグ検索結果は非常に多くなる可能性があります。「指定」を使用してください。例：1-20。",
            ui_progress_loading_list: "リスト読み込み中：{0}/{1}",
            ui_progress_expanding_series: "シリーズ展開中...",
            ui_progress_downloading: "ダウンロード中：{0}/{1}",
            ui_progress_packing_zip: "ZIP 作成中：{0}%",
            filename_suffix_split_txt_zip: "章別TXT集",
            filename_suffix_merged_txt_zip: "結合TXT集",
            filename_novel_info_txt: "作品情報.txt",
            ui_selection_default: "ダウンロード選択：",
            ui_selection_chapter: "章の選択：",
            ui_selection_work: "作品選択：",
            ui_selection_bookmark: "ブックマーク選択：",
            ui_selection_result: "結果選択：",
            ui_all_default: "すべて",
            ui_all_series: "シリーズ全体",
            ui_all_works: "すべての作品",
            ui_all_bookmarks: "すべてのブックマーク",
            ui_specific_default: "指定",
            ui_specific_chapters: "指定章",
            ui_specific_books: "指定作品",
            ui_specific_items: "指定項目",
            ui_input_default: "番号：",
            ui_input_chapter: "章：",
            ui_input_work: "作品番号：",
            ui_input_bookmark: "ブックマーク番号：",
            ui_input_result: "結果番号：",
            ui_specific_placeholder: "例：1-3 または 1,3-5,8",
            ui_specific_title: "Pixiv作品IDではなく、現在のリスト順で選択します"
        },
        "ko": {
            ui_title: "Pixiv소설 다운로드 왕",
            ui_dl_page: "이 페이지를 다운로드",
            ui_dl_author: "이 작가를 묶어서 다운로드",
            ui_dl_series: "이 시리즈를 묶어서 다운로드",
            ui_dl_list: "이 목록 페이지를 묶어서 다운로드",
            ui_dl_favlist: "북마크 목록을 묶어서 다운로드",
            ui_start: "시작",
            ui_pause: "일시 정지",
            ui_resume: "재개",
            ui_retry: "재시도",
            ui_cancel: "취소",
            ui_dl_current_page: "현재 페이지",
            ui_all: "전부 ZIP으로 묶기",
            ui_specific: "지정 장",
            ui_merge: "TXT를 병합",
            ui_chapter: "챕터",
            error_default: "문제가 발생했습니다",
            error_notpage: "이것은 소설 페이지가 아닙니다.",
            error_notauthor: "이것은 작가 페이지가 아닙니다.",
            error_notseries: "이것은 시리즈 페이지가 아닙니다.",
            error_notlist: "이것은 목록 페이지가 아닙니다.",
            error_notfavlist: "이것은 북마크 페이지가 아닙니다",
            error_invalid_chapter_input: "유효하지 않은 챕터 입력입니다.",
            error_no_chapters_found: "입력과 일치하는 챕터를 찾을 수 없습니다。",
            txt_title: "제목:",
            txt_novelid: "작품 ID:",
            txt_author: "작가:",
            txt_authorid: "Pixiv ID:",
            txt_words: "글자 수:",
            txt_likes: "좋아요:",
            txt_createtime: "작성 시간:",
            txt_updatetime: "업데이트 시간:",
            txt_tags: "태그:",
            txt_desc: "설명:",
            txt_words2: "글자",
            txt_likes2: "좋아요",
            txt_pageno: "{0}페이지",
            txt_fav: "즐겨찾기",
            ui_page: "페이지",
            ui_batch_download: "일괄 다운로드",
            ui_batch_download_options: "일괄 다운로드 옵션",
            ui_single_download: "단일 다운로드",
            ui_start_download: "다운로드 시작",
            ui_download_scope: "다운로드 범위 :",
            ui_auto_detect: "자동 감지",
            ui_scope_author: "작가",
            ui_scope_series: "시리즈",
            ui_scope_list: "목록",
            ui_scope_favlist: "즐겨 찾기",
            ui_chapter_selection: "장 선택 :",
            ui_all_chapters: "모두",
            ui_specific_chapters: "특정",
            ui_output_format: "출력 형식 :",
            ui_format_zip: "ZIP",
            ui_format_txt: "TXT",
            ui_start_batch_download: "일괄 다운로드 시작",
            ui_scope_warning_list_all: "태그 검색 결과가 매우 많을 수 있습니다. 예: 1-20 처럼 특정 항목을 지정해 주세요.",
            ui_progress_loading_list: "목록 불러오는 중: {0}/{1}",
            ui_progress_expanding_series: "시리즈 확장 중...",
            ui_progress_downloading: "다운로드 중: {0}/{1}",
            ui_progress_packing_zip: "ZIP 생성 중: {0}%",
            filename_suffix_split_txt_zip: "챕터별TXT모음",
            filename_suffix_merged_txt_zip: "병합TXT모음",
            filename_novel_info_txt: "작품정보.txt",
            ui_selection_default: "다운로드 선택:",
            ui_selection_chapter: "장 선택:",
            ui_selection_work: "작품 선택:",
            ui_selection_bookmark: "북마크 선택:",
            ui_selection_result: "결과 선택:",
            ui_all_default: "모두",
            ui_all_series: "전체 시리즈",
            ui_all_works: "전체 작품",
            ui_all_bookmarks: "전체 북마크",
            ui_specific_default: "지정",
            ui_specific_chapters: "지정 장",
            ui_specific_books: "지정 작품",
            ui_specific_items: "지정 항목",
            ui_input_default: "번호:",
            ui_input_chapter: "장:",
            ui_input_work: "작품 번호:",
            ui_input_bookmark: "북마크 번호:",
            ui_input_result: "결과 번호:",
            ui_specific_placeholder: "예: 1-3 또는 1,3-5,8",
            ui_specific_title: "Pixiv 작품 ID가 아니라 현재 목록 순서로 선택합니다"
        },
    };
const i18n = (key, ...args) => {
    let str =
        (i18nMap[lang] && i18nMap[lang][key]) ||
        i18nMap["en-us"][key] ||
        key;

    args.forEach((value, index) => {
        str = str.replaceAll(`{${index}}`, value);
    });

    return str;
};

    const fontFamily = 'sans-serif';

function filterFilename(filename, maxLength = 120) {
    let name = String(filename || "")
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
        .replace(/\s+/g, " ")
        .trim();

    if (!name) return "";

    const reserved = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

    if (reserved.test(name)) {
        name = `_${name}`;
    }

    if (name.length > maxLength) {
        name = name.slice(0, maxLength).trim();
    }

    return name;
}

function safeName(value, fallback = "未命名") {
    const name = filterFilename(value);
    return name || fallback;
}

function normalizeFullWidthChars(text) {
    return String(text || "")
        .replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
        .replace(/[Ａ-Ｚａ-ｚ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xFEE0))
        .trim();
}

function uniqueName(filename, usedSet) {
    const safe = safeName(filename);
    const dotIndex = safe.lastIndexOf(".");
    const base = dotIndex > 0 ? safe.slice(0, dotIndex) : safe;
    const ext = dotIndex > 0 ? safe.slice(dotIndex) : "";
    let candidate = safe;
    let count = 2;

    while (usedSet.has(candidate)) {
        candidate = `${base}_${count}${ext}`;
        count++;
    }

    usedSet.add(candidate);
    return candidate;
}

function normalizeNovelContent(rawContent) {
    return String(rawContent || "")
        .replace(/\u3000/g, "")
        .replace(/\[uploadedimage:\d+\]/g, '')
        .replace(/\[PARAGRAPH\]/g, "\n")
        .replace(/\[\[rb:(.+?) > (.+?)\]\]/g, '$1')
        .replace(/\[newpage\]/g, '')
        .replace(/\[pixivimage:\d+\]/g, '')
        .replace(/^\s*\[chapter:(.*?)\]\s*/gim, '$1\n')
        .replace(/^[ \t　]+/gm, '')
        .replace(/(\r?\n|\r|\u2028|\u2029)(第[零一二三四五六七八九十]{1,3}章)/g, "$1\n$2")
        .replace(/\\n/g, "\n")
        .replace(/\r\n/g, '\n')
        .replace(/\r/g, '\n')
        .replace(/\n{2,}/g, '\n')
        .replace(/(.+?)(?<!\n)$/gm, '$1\n')
        .replace(/^\n+|\n+$/g, '')
        .trim();
}

function getNovelTags(body) {
    const tags = body?.tags?.tags;

    if (!Array.isArray(tags)) {
        return "";
    }

    return tags
        .map(item => item.translation?.en || item.tag || item.name || "")
        .filter(Boolean)
        .join(", ");
}

function cleanInfoText(value) {
    return String(value || "")
        .replace(/\u3000/g, "")
        .replace(/<br\s*\/?>/gi, "\n")
        .replace(/<[^>]+>/g, "")
        .trim();
}

function buildNovelInfoText(body) {
    const description = cleanInfoText(body.description || "");

    const meta = [
        `${i18n("txt_title")}${cleanInfoText(body.title || "")}`,
        `${i18n("txt_novelid")}${body.id || ""}`,
        `${i18n("txt_author")}${cleanInfoText(body.userName || "")}`,
        `${i18n("txt_authorid")}${body.userId || ""}`,
        `${i18n("txt_words")}${body.textCount || ""}`,
        `${i18n("txt_likes")}${body.likeCount || ""}`,
        `${i18n("txt_createtime")}${body.createDate || ""}`,
        `${i18n("txt_updatetime")}${body.uploadDate || ""}`,
        `${i18n("txt_tags")}${cleanInfoText(getNovelTags(body))}`,
        `${i18n("txt_desc")}${description}`,
    ];

    return meta.join("\n").trim();
}

function buildBasicNovelInfoText(body) {
    const meta = [
        `${i18n("txt_novelid")}${body.id || ""}`,
        `${i18n("txt_author")}${cleanInfoText(body.userName || "")}`,
        `${i18n("txt_authorid")}${body.userId || ""}`,
        `${i18n("txt_tags")}${cleanInfoText(getNovelTags(body))}`,
    ];

    return meta
        .filter(line => String(line || "").trim())
        .join("\n")
        .trim();
}

function prependBasicInfoToText(content, basicInfo) {
    const info = String(basicInfo || "").trim();
    const text = String(content || "").trim();

    if (!info) {
        return text;
    }

    return `${info}\n\n${text}`.trim();
}

function buildNovelText(body, content) {
    return String(content || "")
        .replace(/\u3000/g, "")
        .trim();
}

function parseSeriesData(body) {
    const seriesData = body.seriesNavData || {};

    const rawSeriesId = seriesData.seriesId ?? seriesData.id ?? seriesData.series_id ?? "";
    const seriesId = rawSeriesId === null || rawSeriesId === undefined
        ? ""
        : String(rawSeriesId);

    const rawSeriesOrder =
        seriesData.order ??
        seriesData.displayOrder ??
        seriesData.chapterNumber ??
        seriesData.no ??
        null;

    const seriesOrder = rawSeriesOrder === null || rawSeriesOrder === undefined || rawSeriesOrder === ""
        ? null
        : Number(rawSeriesOrder);

    const seriesTitle = safeName(seriesData.title || seriesData.seriesTitle || "", "");

    return {
        seriesId,
        seriesTitle,
        seriesOrder,
    };
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function sleepWithSignal(ms, signal) {
    if (!signal) {
        return sleep(ms);
    }

    if (signal.aborted) {
        return Promise.reject(createCancelledError());
    }

    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal.removeEventListener("abort", onAbort);
            resolve();
        }, ms);

        const onAbort = () => {
            clearTimeout(timer);
            reject(createCancelledError());
        };

        signal.addEventListener("abort", onAbort, { once: true });
    });
}

function createCancelledError() {
    const error = new Error("CANCELLED");
    error.name = "CancelledError";
    return error;
}

function createTimeoutSignal(externalSignal, timeoutMs = 50000) {
    const controller = new AbortController();
    let timedOut = false;

    const abort = () => {
        if (!controller.signal.aborted) {
            controller.abort();
        }
    };

    if (externalSignal) {
        if (externalSignal.aborted) {
            abort();
        } else {
            externalSignal.addEventListener("abort", abort, { once: true });
        }
    }

    const timer = setTimeout(() => {
        timedOut = true;
        abort();
    }, timeoutMs);

    return {
        signal: controller.signal,
        timedOut() {
            return timedOut;
        },
        cleanup() {
            clearTimeout(timer);

            if (externalSignal) {
                externalSignal.removeEventListener("abort", abort);
            }
        },
    };
}

function buildRequestUrl(url, data) {
    const finalUrl = new URL(url, window.location.origin);

    if (data && typeof data === "object") {
        Object.entries(data).forEach(([key, value]) => {
            if (value !== undefined && value !== null) {
                finalUrl.searchParams.set(key, value);
            }
        });
    }

    return finalUrl.toString();
}

function parseRetryAfter(value) {
    if (!value) return 0;

    const seconds = Number(value);

    if (Number.isFinite(seconds) && seconds > 0) {
        return seconds * 1000;
    }

    const dateMs = Date.parse(value);

    if (Number.isFinite(dateMs)) {
        return Math.max(0, dateMs - Date.now());
    }

    return 0;
}

function getRetryDelay(error, attempt) {
    const retryAfterMs = parseRetryAfter(error.retryAfter);

    if (retryAfterMs > 0) {
        return retryAfterMs;
    }

    const baseDelay = 800 * Math.pow(2, attempt);
    const jitter = Math.floor(Math.random() * 400);

    return baseDelay + jitter;
}

async function request(config = {}) {
    const method = (config.method || "GET").toUpperCase();
    const timeoutSignal = createTimeoutSignal(config.signal, config.timeout || 50000);
    const signal = timeoutSignal.signal;

    try {
        const url = method === "GET"
            ? buildRequestUrl(config.url, config.data)
            : buildRequestUrl(config.url);

        const fetchOptions = {
            method,
            credentials: "include",
            signal,
            headers: {
                "Accept": "application/json",
                ...(config.headers || {}),
            },
        };

        if (method !== "GET" && config.data) {
            fetchOptions.headers["Content-Type"] = "application/x-www-form-urlencoded;charset=UTF-8";
            fetchOptions.body = new URLSearchParams(config.data).toString();
        }

        const response = await fetch(url, fetchOptions);

        if (!response.ok) {
            const error = new Error(`HTTP ${response.status}`);
            error.status = response.status;
            error.retryAfter = response.headers.get("Retry-After");
            throw error;
        }

        const json = await response.json();

        if (json && json.error) {
            throw new Error(json.message || i18n("error_default"));
        }

        return json && Object.prototype.hasOwnProperty.call(json, "body")
            ? json.body
            : json;

    } catch (error) {
    if (timeoutSignal.timedOut() && !config.signal?.aborted) {  
        const timeoutError = new Error("REQUEST_TIMEOUT");  
        timeoutError.status = 0;  
        throw timeoutError;
        }

        if (error.name === "AbortError" || error.name === "CancelledError" || config.signal?.aborted) {
            throw createCancelledError();
        }

        throw error;
    } finally {
        timeoutSignal.cleanup();
    }
}

async function requestWithRetry(config, retries = 3) {
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            return await request(config);
        } catch (error) {
            lastError = error;

            if (error.message === "CANCELLED" || config.signal?.aborted) {
                throw createCancelledError();
            }

            const status = Number(error.status);
            const isClientError = status >= 400 && status < 500 && status !== 429;

            if (isClientError || attempt >= retries) {
                throw error;
            }

            await sleepWithSignal(getRetryDelay(error, attempt), config.signal);
        }
    }

    throw lastError;
}

    class Task {
        constructor(title) {
            this.title = title;
            this.status = '';
            this.$item = $(`<div class="task-item">
                <span class="task-title">${i18n(title)}</span>
                <span class="task-status">
                    <span class="current"></span> -
                    <span class="page"></span>
                </span>
            </div>`);
            this.$status = this.$item.find(".task-status").hide();
            this.$currentStatus = this.$item.find(".task-status .current");
            this.$pageStatus = this.$item.find(".task-status .page");
        }

setStatus(status) {
    this.status = status;
}

start() {
    this.setStatus("running");
}

pause() {
    this.setStatus("paused");
}

resume() {
    this.setStatus("running");
}

cancel() {
    this.setStatus("cancelled");
}

finish() {
    this.setStatus("finished");
}

error() {
    this.setStatus("error");
}

isRunning() {
    return this.status === "running";
}

isCancelled() {
    return this.status === "cancelled";
}

isPaused() {
    return this.status === "paused";
}

isIdleLike() {
    return !this.status ||
        this.status === "idle" ||
        this.status === "finished" ||
        this.status === "cancelled";
}

checkRunning() {
    if (!this.isRunning()) {
        throw createCancelledError();
    }
}

errorHandler(e) {
    if (e.message === "CANCELLED") return;

    this.error();
    console.error(e);
    alert(e.message || e);
}

async getWork(id, isSingle = false, signal) {
    try {
        const body = await requestWithRetry({
            url: `/ajax/novel/${id}`,
            method: "GET",
            signal,
        });

        const rawContent = normalizeNovelContent(body.content);
        const content = buildNovelText(body, rawContent);
        const info = buildNovelInfoText(body);
        const basicInfo = buildBasicNovelInfoText(body);

        const chapterTitle = safeName(body.title, `novel_${id}`);
        const filename = `${chapterTitle}.txt`;

        const {
            seriesId,
            seriesTitle,
            seriesOrder,
        } = parseSeriesData(body);

        const groupKey = seriesId ? `series_${seriesId}` : `novel_${id}`;
        const groupTitle = seriesId ? (seriesTitle || chapterTitle) : chapterTitle;

        return {
            id: String(id),
            title: chapterTitle,
            chapterTitle,
            filename,
            content,
            info,
            basicInfo,

            seriesId,
            seriesTitle,
            seriesOrder,
            groupKey,
            groupTitle,

            listOrder: this.novelOrderMap && this.novelOrderMap.has(String(id))
                ? this.novelOrderMap.get(String(id))
                : Number.MAX_SAFE_INTEGER,
        };
    } catch (error) {
        if (error.message === "CANCELLED") {
            throw error;
        }

        console.error(`Error fetching novel ${id}:`, error);
        throw error;
    }
}
}

    class TaskMultiPage extends Task {
        constructor(title) {
            super(title);
            this.bookTitle = "";
            this.pageParam = "p";
            this.offsetParam = "offset";
            this.limitParam = "limit";
            this.defaultParams = {};
            this.page = 1;
            this.finished = 0;
            this.limit = 24;
            this.total = 0;
            this.pages = 0;
            this.chapterCounter = 0;
            this.mode = "all";
            this.step = "";
            this.url = null;
            this.params = null;
            this.promise = null;
            this.entries = {};
            this.allNovelIds = new Set();
            this.novelOrderMap = new Map();
            this.specificChapters = null;
            this.batchScope = "auto";
            this.batchChapters = "all";
            this.batchFormat = "zip";
            this.expandedTargetTotal = null;
            this.paused = false;
            this.cancelled = false;
            this.controllers = new Set();
            this.bookSeedCache = null;
            this.failedDownloads = [];
            this.isPackaging = false;
            this.lastStatusUpdateAt = 0;
        }

        getUrl() { return ""; }
        getSaveFilename() { return filterFilename(this.bookTitle) + ".zip"; }
        check() {}
        getInitData() { return Promise.resolve(); }
        parseList(payload) { return payload; }
        
async mapLimit(items, limit, mapper) {
    const results = new Array(items.length);
    const workerCount = Math.min(Math.max(1, limit || 1), items.length || 1);
    let nextIndex = 0;

    const workers = Array(workerCount).fill(null).map(async () => {
        while (nextIndex < items.length) {
            if (!this.isRunning()) return;

            const currentIndex = nextIndex++;
            results[currentIndex] = await mapper(items[currentIndex], currentIndex);
        }
    });

    await Promise.all(workers);
    return results;
}

canLoadMoreListPage() {
    if (!this.total) {
        return true;
    }

    return this.allNovelIds.size < this.total;
}

async loadMoreListPageForSeedScan() {
    if (!this.isRunning() || !this.canLoadMoreListPage()) {
        return 0;
    }

    const beforeCount = this.allNovelIds.size;

    this.page++;
    this.setParams();

    const { data = [], total = 0 } = await this.getList();

    if (total) {
        this.total = Number(total) || this.total;
        this.pages = this.limit ? Math.ceil(this.total / this.limit) : this.pages;
    }

    data.forEach(item => {
        const novelId = item.id || item.novelId || item.workId;

        if (novelId) {
            this.allNovelIds.add(String(novelId));
        }
    });

    this.updateStatus();

    return this.allNovelIds.size - beforeCount;
}

createRequestController() {
    const controller = new AbortController();
    this.controllers.add(controller);
    return controller;
}

releaseRequestController(controller) {
    if (controller) {
        this.controllers.delete(controller);
    }
}

abortActiveRequests() {
    if (!this.controllers) return;

    this.controllers.forEach(controller => {
        try {
            controller.abort();
        } catch (e) {
            console.warn("Abort controller failed:", e);
        }
    });

    this.controllers.clear();
}

async withRequestController(callback) {
    const controller = this.createRequestController();

    try {
        return await callback(controller.signal);
    } finally {
        this.releaseRequestController(controller);
    }
}

start() {
    this.batchScope = $panel.find('select[name="batch_scope"]').val();
    this.batchChapters = $panel.find('input[name="batch_chapters"]:checked').val();
    this.batchFormat = $panel.find('input[name="batch_format"]:checked').val();

    const effectiveScope = this.getEffectiveScope();

    if (effectiveScope === "list" && this.batchChapters === "all") {
        alert(i18n("ui_scope_warning_list_all"));
        return;
    }

    if (this.batchChapters === "specific") {
        const chaptersInput = $panel.find('input[name="specific_chapters_input"]').val();
        this.specificChapters = this.parseChapterInput(chaptersInput);

        if (!this.specificChapters) {
            alert(i18n("error_invalid_chapter_input"));
            return;
        }
    } else {
        this.specificChapters = null;
    }

    try {
        this.check();
        this.chapterCounter = 0;
    } catch (e) {
        alert(e.message || e);
        return;
    }

    this.setStatus("running");

    $panel.find('.batch-download-btn').hide();
    $panel.find('.pause-btn').show();
    $panel.find('.cancel-btn').show();
    $panel.find('.resume-btn').hide();

    $batchProgress.show().html(i18n("ui_progress_loading_list", 0, "?"));

    const curPageUrl = new URL(window.location.href);

    this.url = this.getUrl();
    this.params = Object.assign({}, this.defaultParams, Object.fromEntries(curPageUrl.searchParams));
    this.page = parseInt(this.params[this.pageParam], 10) || 1;

    this.finished = 0;
    this.total = 0;
    this.pages = 0;
    this.allNovelIds.clear();
    this.novelOrderMap.clear();
    this.entries = {};
    this.expandedTargetTotal = null;
    this.bookSeedCache = null;
    this.isPackaging = false;
    this.failedDownloads = [];
    this.lastStatusUpdateAt = 0;
    this.paused = false;
    this.cancelled = false;
    this.abortActiveRequests();

    this.getInitData()
        .then(() => {
            if (!this.isRunning()) return;
            this.getNextList();
        })
        .catch(this.errorHandler.bind(this));
}

retry() {
    this.page = 1;
    this.finished = 0;
    this.total = 0;
    this.pages = 0;
    this.allNovelIds.clear();
    this.novelOrderMap.clear();
    this.entries = {};
    this.expandedTargetTotal = null;
    this.bookSeedCache = null;
    this.isPackaging = false;
    this.failedDownloads = [];
    this.lastStatusUpdateAt = 0;
    this.paused = false;
    this.cancelled = false;
    this.abortActiveRequests();
    this.setStatus("running");

    $panel.find('.resume-btn').hide();
    $panel.find('.cancel-btn').show();
    $panel.find('.pause-btn').show();
    $panel.find('.batch-download-btn').hide();

    $batchProgress.show().html(i18n("ui_progress_loading_list", 0, "?"));

    this.getInitData()
        .then(() => {
            if (!this.isRunning()) return;
            this.getNextList();
        })
        .catch(this.errorHandler.bind(this));
}

getEffectiveScope() {
    if (this.batchScope && this.batchScope !== "auto") {
        return this.batchScope;
    }

    return detectBatchScopeByUrl();
}

parseChapterInput(input) {
    if (!input || !String(input).trim()) return null;

const normalized = normalizeFullWidthChars(input)
    .replace(/[，、；;\s]+/g, ',')
    .replace(/[~～—–－至到]/g, '-')
    .replace(/,+/g, ',')
    .replace(/^,|,$/g, '');

    if (!normalized) return null;

    const numbers = new Set();

    for (const part of normalized.split(',')) {
        const match = /^(\d+)(?:-(\d+))?$/.exec(part.trim());
        if (!match) return null;

        const start = parseInt(match[1], 10);
        const end = match[2] ? parseInt(match[2], 10) : start;

        if (
            !Number.isInteger(start) ||
            !Number.isInteger(end) ||
            start < 1 ||
            end < start
        ) {
            return null;
        }

        for (let i = start; i <= end; i++) {
            numbers.add(i);
        }
    }

    return Array.from(numbers).sort((a, b) => a - b);
}

getMaxSpecificChapterNumber() {
    if (!Array.isArray(this.specificChapters) || this.specificChapters.length === 0) {
        return 0;
    }

    return Math.max(...this.specificChapters);
}

shouldLoadMoreList() {
    const scope = this.getEffectiveScope();

    if (this.batchChapters === "all") {
        if (scope === "list") {
            return false;
        }

        return this.allNovelIds.size < this.total;
    }

    if (this.batchChapters === "specific") {
        const maxNumber = this.getMaxSpecificChapterNumber();

        if (!maxNumber) {
            return false;
        }

        if (scope === "series" || scope === "list" || scope === "favlist") {
            const needCount = this.total
                ? Math.min(maxNumber, this.total)
                : maxNumber;

            return this.allNovelIds.size < needCount && this.allNovelIds.size < this.total;
        }

        if (scope === "author") {
            return this.allNovelIds.size < this.total;
        }
    }

    return false;
}

getSelectedRawSeedNovelIds(allNovelIds) {
    if (this.batchChapters !== "specific") {
        return allNovelIds.map(String);
    }

    return this.specificChapters
        .map(number => allNovelIds[number - 1])
        .filter(id => id !== undefined && id !== null)
        .map(String);
}

getSelectedBookSeeds(bookSeeds) {
    if (this.batchChapters !== "specific") {
        return bookSeeds;
    }

    return this.specificChapters
        .map(number => bookSeeds[number - 1])
        .filter(Boolean);
}

async getBookSeedsFromNovelIds(novelIds, targetBookCount = Number.POSITIVE_INFINITY) {
    const scope = this.getEffectiveScope();

    if (scope === "series") {
        return novelIds.map(id => ({
            novelId: String(id),
            seriesId: "",
            title: "",
            seriesTitle: "",
            key: `novel_${id}`,
            type: "chapter",
        }));
    }

    const target = Number.isFinite(targetBookCount) && targetBookCount > 0
        ? targetBookCount
        : Number.POSITIVE_INFINITY;

    if (this.bookSeedCache && this.bookSeedCache.length >= target) {
        return this.bookSeedCache;
    }

    const bookSeeds = [];
    const seenKeys = new Set();
    const batchSize = Math.max(1, Number(config.maxConcurrent) || 5);

    let scanNovelIds = Array.from(new Set(novelIds.map(String)));
    let scanIndex = 0;

    while (this.isRunning() && bookSeeds.length < target) {
        if (scanIndex >= scanNovelIds.length) {
            const addedCount = await this.loadMoreListPageForSeedScan();

            scanNovelIds = Array.from(this.allNovelIds).map(String);

            if (!addedCount || scanIndex >= scanNovelIds.length) {
                break;
            }
        }

        const shownTarget = Number.isFinite(target) ? target : "?";

        $batchProgress
            .show()
            .html(`${i18n("ui_progress_expanding_series")} ${bookSeeds.length}/${shownTarget}`);

        const batchIds = scanNovelIds.slice(scanIndex, scanIndex + batchSize);
        scanIndex += batchIds.length;

        const infos = await Promise.all(
            batchIds.map(id => this.getNovelSeriesInfo(id))
        );

        for (const info of infos) {
            if (!this.isRunning()) break;

            const key = info.seriesId
                ? `series_${info.seriesId}`
                : `novel_${info.novelId}`;

            if (seenKeys.has(key)) {
                continue;
            }

            seenKeys.add(key);

            bookSeeds.push({
                ...info,
                key,
                type: info.seriesId ? "series" : "standalone",
            });

            if (bookSeeds.length >= target) {
                break;
            }
        }
    }

    this.bookSeedCache = bookSeeds;
    return bookSeeds;
}

async expandBookSeedsToNovelIds(bookSeeds) {
    const seedResults = await this.mapLimit(
        bookSeeds,
        Math.max(1, Math.min(Number(config.maxConcurrent) || 5, 5)),
        async (seed) => {
            if (!this.isRunning()) return [];

            if (seed.seriesId) {
                const seriesNovelIds = await this.getAllNovelIdsInSeries(seed.seriesId);

                if (!seriesNovelIds.length && seed.novelId) {
                    return [String(seed.novelId)];
                }

                return seriesNovelIds.map(String);
            }

            return seed.novelId ? [String(seed.novelId)] : [];
        }
    );

    const result = [];
    const seenNovelIds = new Set();

    for (const ids of seedResults) {
        for (const id of ids || []) {
            const novelId = String(id);

            if (!seenNovelIds.has(novelId)) {
                seenNovelIds.add(novelId);
                result.push(novelId);
            }
        }
    }

    return result;
}

async getNovelIdsToDownload() {
    const allNovelIds = Array.from(this.allNovelIds).map(String);
    const scope = this.getEffectiveScope();

    if (scope === "series") {
        if (this.batchChapters === "specific") {
            return this.getSelectedRawSeedNovelIds(allNovelIds);
        }

        return allNovelIds;
    }

    if (scope === "list" || scope === "favlist") {
        const seedNovelIds = this.getSelectedRawSeedNovelIds(allNovelIds);
        return await this.expandSpecificSeedsToWholeBooks(seedNovelIds);
    }

    if (scope === "author" && this.batchChapters === "all") {
        return allNovelIds;
    }

    if (
        scope === "author" &&
        this.batchChapters === "specific" &&
        typeof this.getBookSeedsFromNovelIds === "function" &&
        typeof this.getSelectedBookSeeds === "function" &&
        typeof this.expandBookSeedsToNovelIds === "function"
    ) {
        const maxBookNumber = this.getMaxSpecificChapterNumber();

        if (!maxBookNumber) {
            return [];
        }

        const bookSeeds = await this.getBookSeedsFromNovelIds(allNovelIds, maxBookNumber);
        const selectedBookSeeds = this.getSelectedBookSeeds(bookSeeds);

        return await this.expandBookSeedsToNovelIds(selectedBookSeeds);
    }

    if (this.batchChapters === "specific") {
        const seedNovelIds = this.getSelectedRawSeedNovelIds(allNovelIds);
        return await this.expandSpecificSeedsToWholeBooks(seedNovelIds);
    }

    return allNovelIds;
}

async getNovelSeriesInfo(novelId) {
    return await this.withRequestController(async (signal) => {
        const body = await requestWithRetry({
            url: `/ajax/novel/${novelId}`,
            method: "GET",
            signal,
        });

        const {
            seriesId,
            seriesTitle,
        } = parseSeriesData(body);

        return {
            novelId: String(novelId),
            seriesId,
            title: safeName(body.title, `novel_${novelId}`),
            seriesTitle,
        };
    });
}

async getAllNovelIdsInSeries(seriesId) {
    return await this.withRequestController(async (signal) => {
        const info = await requestWithRetry({
            url: `/ajax/novel/series/${seriesId}`,
            method: "GET",
            data: { lang: "zh" },
            signal,
        });

        const total = Number(info.displaySeriesContentCount || 0);
        const ids = [];
        const seen = new Set();

        let lastOrder = 0;
        let safety = 0;

        while ((!total || ids.length < total) && safety < 500) {
            if (!this.isRunning()) break;

            safety++;

            const payload = await requestWithRetry({
                url: `/ajax/novel/series_content/${seriesId}`,
                method: "GET",
                data: {
                    last_order: lastOrder,
                    order_by: "asc",
                    lang: "zh",
                },
                signal,
            });

            const contents =
                payload?.page?.seriesContents ||
                payload?.seriesContents ||
                [];

            if (!contents.length) {
                break;
            }

            let addedCount = 0;

            for (const item of contents) {
                const id = item.id || item.novelId || item.workId;

                if (id && !seen.has(String(id))) {
                    seen.add(String(id));
                    ids.push(String(id));
                    addedCount++;
                }
            }

            lastOrder += contents.length;

            if (addedCount === 0) {
                break;
            }

            if (total && ids.length >= total) {
                break;
            }
        }

        return ids;
    });
}

async expandSpecificSeedsToWholeBooks(seedNovelIds) {
    const scope = this.getEffectiveScope();

    if (scope === "series") {
        return seedNovelIds.map(String);
    }

    const seedIds = Array.from(new Set(seedNovelIds.map(String)));

    if (!seedIds.length) {
        return [];
    }

    $batchProgress.show().html(i18n("ui_progress_expanding_series"));

    const seedInfos = await this.mapLimit(
        seedIds,
        Math.max(1, Number(config.maxConcurrent) || 5),
        async (seedId) => {
            if (!this.isRunning()) return null;
            return await this.getNovelSeriesInfo(seedId);
        }
    );

    const bookSeeds = [];
    const seenSeriesIds = new Set();
    const seenStandaloneIds = new Set();

    for (const info of seedInfos) {
        if (!info) continue;

        if (info.seriesId) {
            if (seenSeriesIds.has(info.seriesId)) {
                continue;
            }

            seenSeriesIds.add(info.seriesId);
            bookSeeds.push(info);
        } else {
            const novelId = String(info.novelId);

            if (seenStandaloneIds.has(novelId)) {
                continue;
            }

            seenStandaloneIds.add(novelId);
            bookSeeds.push(info);
        }
    }

    const expandedGroups = await this.mapLimit(
        bookSeeds,
        Math.max(1, Math.min(Number(config.maxConcurrent) || 5, 5)),
        async (seed) => {
            if (!this.isRunning()) return [];

            if (seed.seriesId) {
                const seriesNovelIds = await this.getAllNovelIdsInSeries(seed.seriesId);

                if (!seriesNovelIds.length && seed.novelId) {
                    return [String(seed.novelId)];
                }

                return seriesNovelIds.map(String);
            }

            return seed.novelId ? [String(seed.novelId)] : [];
        }
    );

    const result = [];
    const seenNovelIds = new Set();

    for (const ids of expandedGroups) {
        for (const id of ids || []) {
            const novelId = String(id);

            if (!seenNovelIds.has(novelId)) {
                seenNovelIds.add(novelId);
                result.push(novelId);
            }
        }
    }

    return result;
}

getSpecificSelectionTotal(total = this.total) {
    if (this.batchChapters !== "specific" || !Array.isArray(this.specificChapters)) {
        return Number(total) || 0;
    }

    const safeTotal = Number(total) || 0;

    if (!safeTotal) {
        return this.specificChapters.length;
    }

    return this.specificChapters.filter(number => number <= safeTotal).length;
}

getTargetDownloadTotal() {
    if (Number.isInteger(this.expandedTargetTotal)) {
        return this.expandedTargetTotal;
    }

    if (this.batchChapters === "specific" && Array.isArray(this.specificChapters)) {
        if (!this.total) {
            return this.specificChapters.length;
        }

        return this.specificChapters.filter(number => number <= this.total).length;
    }

    return this.total;
}

pause() {
    if (!this.isRunning()) return;

    this.paused = true;
    this.setStatus("paused");
    this.abortActiveRequests();

    $panel.find('.pause-btn').hide();
    $panel.find('.resume-btn').show();
    $panel.find('.cancel-btn').show();

    this.updateStatus();
}

resume() {
    if (!this.isPaused()) return;

    this.paused = false;
    this.setStatus("running");

    $panel.find('.resume-btn').hide();
    $panel.find('.pause-btn').show();
    $batchProgress.show();

    if (this.step === "list" || this.step === "series_ids") {
        this.getNextList();
    } else if (this.step === "works") {
        this.getWorks();
    }
}

cancel() {
    this.cancelled = true;
    this.paused = false;
    this.setStatus("cancelled");
    this.abortActiveRequests();
    this.finish();
}

finish() {
    this.step = "idle";
    this.paused = false;

    if (!this.isCancelled() && this.status !== "error") {
        this.setStatus("finished");
    }

    this.clearProgress();

    $panel.find('.batch-download-btn').show();
    $panel.find('.pause-btn').hide();
    $panel.find('.cancel-btn').hide();
    $panel.find('.resume-btn').hide();
}

        setParams() {
            this.params[this.pageParam] = this.page;
            this.params[this.limitParam] = this.limit;
            this.params[this.offsetParam] = (this.page - 1) * this.limit;
        }

getNextList() {
    if (!this.isRunning()) return;

    this.step = "list";
    this.setParams();

    this.promise = this.getList()
        .then(({ data = [], total = 0 }) => {
            if (!this.isRunning()) return;

            this.total = Number(total) || 0;
            this.pages = this.limit ? Math.ceil(this.total / this.limit) : 0;
            this.finished = 0;

            if (data.length === 0) {
                this.updateStatus();
                this.getWorks();
                return;
            }

            data.forEach(item => {
                const novelId = item.id || item.novelId || item.workId;

                if (novelId) {
                    this.allNovelIds.add(String(novelId));
                }
            });

            this.updateStatus();

            if (this.shouldLoadMoreList()) {
                this.page++;
                this.getNextList();
            } else {
                this.getWorks();
            }
        })
        .catch(this.errorHandler.bind(this));
}

async getList() {
    if (!this.isRunning()) {
        return { data: [], total: 0 };
    }

    this.setParams();

    try {
        const body = await this.withRequestController(async (signal) => {
            return await requestWithRetry({
                url: this.url,
                data: this.params,
                method: "GET",
                signal,
            });
        });

        if (!this.isRunning()) {
            return { data: [], total: 0 };
        }

        const payload = body && Object.prototype.hasOwnProperty.call(body, "page")
            ? body.page
            : body;

        return this.parseList(payload || {});
    } catch (error) {
        if (error.message === "CANCELLED") {
            return { data: [], total: 0 };
        }

        this.errorHandler(error);
        return { data: [], total: 0 };
    }
}

async getWorks() {
    if (!this.isRunning()) return;

    this.step = "works";

    let novelIdsToDownload = await this.getNovelIdsToDownload();

    if (!this.isRunning()) return;

    this.expandedTargetTotal = novelIdsToDownload.length;

    this.novelOrderMap = new Map(
        novelIdsToDownload.map((id, index) => [String(id), index])
    );

    if (novelIdsToDownload.length === 0) {
        alert(i18n("error_no_chapters_found"));
        this.cancel();
        return;
    }

    novelIdsToDownload = novelIdsToDownload.filter(id => !this.entries[String(id)]);

    const queue = novelIdsToDownload.slice();
    const results = [];
    const failed = Array.isArray(this.failedDownloads) ? this.failedDownloads : [];

    this.updateStatusThrottled(true);

    const workerCount = Math.min(config.maxConcurrent, queue.length || 1);

    const workers = Array(workerCount).fill(null).map(async () => {
        while (queue.length > 0) {
            if (!this.isRunning()) return;

            const id = queue.shift();
            const controller = this.createRequestController();

            try {
                const work = await this.getWork(id, false, controller.signal);

                if (!this.isRunning()) return;

                work.listOrder = this.novelOrderMap.has(String(id))
                    ? this.novelOrderMap.get(String(id))
                    : Number.MAX_SAFE_INTEGER;

                results.push(work);
                this.entries[work.id] = work;
                const failedIndex = failed.findIndex(item => item.id === String(id));  
                if (failedIndex >= 0) {  
                failed.splice(failedIndex, 1);  
                }
            } catch (error) {
                if (error.message === "CANCELLED") {
                    return;
                }

                console.warn(`Novel ${id} download failed:`, error);
                if (!failed.some(item => item.id === String(id))) {
                failed.push({
                    id: String(id),
                    message: error.message || String(error),
                });
                }
            } finally {
            if (this.isRunning() && queue.length > 0) {
            const gap = Number(config.requestGapMs) || 0;
            if (gap > 0) {
                try {
                        await sleepWithSignal(gap + Math.floor(Math.random() * 120), controller.signal);
                    } catch (e) {
                    }
                }
            }
                this.releaseRequestController(controller);
                if (this.isRunning() || this.isPaused()) {
                this.updateStatusThrottled();
            }
        }
    }
});

    await Promise.all(workers);

    if (!this.isRunning()) return;

    results.forEach(work => {
        this.entries[work.id] = work;
    });

    this.failedDownloads = failed;

    if (Object.keys(this.entries).length === 0) {
        const message = failed.length
            ? `${i18n("error_default")}：${failed.map(item => `${item.id} (${item.message})`).join(", ")}`
            : i18n("error_no_chapters_found");

        alert(message);
        this.cancel();
        return;
    }

    if (this.batchFormat === "txt") {
        this.downloadMergedText();
    } else {
        this.downloadZipped();
    }
}

getGroupedEntries() {
    const groupsByKey = new Map();

    Object.values(this.entries).forEach(entry => {
        const key = entry.groupKey || `novel_${entry.id}`;

        if (!groupsByKey.has(key)) {
            groupsByKey.set(key, {
                key,
                title: safeName(entry.groupTitle || entry.seriesTitle || entry.title || entry.chapterTitle || key),
                entries: [],
                order: Number.MAX_SAFE_INTEGER
            });
        }

        const group = groupsByKey.get(key);
        group.entries.push(entry);

        const listOrder = Number(entry.listOrder);
        if (Number.isFinite(listOrder)) {
            group.order = Math.min(group.order, listOrder);
        }
    });

    const groups = Array.from(groupsByKey.values());

    groups.forEach(group => {
        group.entries.sort((a, b) => {
            const aOrder = Number(a.seriesOrder);
            const bOrder = Number(b.seriesOrder);
            const aHasOrder = Number.isFinite(aOrder);
            const bHasOrder = Number.isFinite(bOrder);

            if (aHasOrder && bHasOrder && aOrder !== bOrder) return aOrder - bOrder;
            if (aHasOrder && !bHasOrder) return -1;
            if (!aHasOrder && bHasOrder) return 1;

            const aListOrder = Number(a.listOrder);
            const bListOrder = Number(b.listOrder);
            if (Number.isFinite(aListOrder) && Number.isFinite(bListOrder) && aListOrder !== bListOrder) {
                    return aListOrder - bListOrder;
                }

            const aId = Number(a.id);
            const bId = Number(b.id);
            if (Number.isFinite(aId) && Number.isFinite(bId) && aId !== bId) return aId - bId;

            return String(a.chapterTitle || "").localeCompare(String(b.chapterTitle || ""));
        });
    });

    groups.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        return a.title.localeCompare(b.title);
    });

    return groups;
}

getSeriesNumberedChapterTitle(entry) {
    const chapterTitle = safeName(entry.chapterTitle || entry.title || `未命名章节`);
    const seriesId = String(entry.seriesId || "").trim();
    const seriesOrder = Number(entry.seriesOrder);

    if (seriesId && Number.isFinite(seriesOrder) && seriesOrder > 0) {
        return `#${seriesOrder.toString().padStart(3, "0")} ${chapterTitle}`;
    }

    return chapterTitle;
}

buildChapterFileName(entry, index, usedSet) {
    const chapterTitle = this.getSeriesNumberedChapterTitle(entry);
    return uniqueName(`${chapterTitle}.txt`, usedSet);
}

buildMergedTextForGroup(group, options = {}) {
    let mergedContent = '';

group.entries.forEach((entry, index) => {
    const chapterTitle = this.getSeriesNumberedChapterTitle(entry);

    if (index > 0) {
        mergedContent += `\n\n${chapterTitle}\n\n`;
    } else {
        mergedContent += `${chapterTitle}\n\n`;
    }

    mergedContent += entry.content;
});

    mergedContent = mergedContent.replace(/\[newpage\]/g, "");
    mergedContent = mergedContent.replace(/\\n/g, "\n");
    mergedContent = mergedContent.replace(/\u3000/g, "").trim();

    if (options.withBasicInfo) {
        const firstEntry = (group.entries || []).find(entry => entry && entry.basicInfo);
        mergedContent = prependBasicInfoToText(
            mergedContent,
            firstEntry ? firstEntry.basicInfo : ""
        );
    }

    return mergedContent;
}

getInfoFilename(usedSet) {
    return uniqueName(
        safeName(i18n("filename_novel_info_txt"), "Novel Info.txt"),
        usedSet
    );
}

buildInfoTextForEntries(entries = Object.values(this.entries)) {
    const sortedEntries = entries.slice().sort((a, b) => {
        const aOrder = Number(a.listOrder);
        const bOrder = Number(b.listOrder);

        if (Number.isFinite(aOrder) && Number.isFinite(bOrder) && aOrder !== bOrder) {
            return aOrder - bOrder;
        }

        const aId = Number(a.id);
        const bId = Number(b.id);

        if (Number.isFinite(aId) && Number.isFinite(bId) && aId !== bId) {
            return aId - bId;
        }

        return String(a.title || a.chapterTitle || "").localeCompare(String(b.title || b.chapterTitle || ""));
    });

    function isPlainChapterTitle(title) {
        const text = String(title || "").trim();

        return /^第[零〇一二三四五六七八九十百千万两\d]+[章节話话回篇集卷部]$/.test(text) ||
               /^(chapter|chap\.?)\s*\d+$/i.test(text) ||
               /^(ep\.?|episode)\s*\d+$/i.test(text);
    }

    return sortedEntries
        .map((entry, index) => {
            const title = entry.title || entry.chapterTitle || "";

            const header = title && !isPlainChapterTitle(title)
                ? `=== ${index + 1}. ${title} ===`
                : `=== ${index + 1} ===`;

            return `${header}\n${entry.info || ""}`.trim();
        })
        .filter(Boolean)
        .join("\n\n");
}

getArchiveBaseName() {
    const original = safeName(this.getSaveFilename(), "pixiv_novels.zip")
        .replace(/\.(txt|zip)$/i, "");

    const suffixesToRemove = [
        // zh-cn / zh-tw
        "作品集",
        "合集",
        "TXT合集",
        "分章TXT合集",
        "合并TXT合集",
        "合併TXT合集",
        "ZIP作品集",
        "TXT作品集",

        // en-us
        "Collection",
        "TXT Collection",
        "Chapter TXT Collection",
        "Merged TXT Collection",
        "ZIP Collection",
        "Works",
        "Bookmarks",
        "Novel Info",
        "Novel Info.txt",

        // ja
        "章別TXT集",
        "結合TXT集",
        "TXT集",
        "作品集",

        // ko
        "챕터별TXT모음",
        "병합TXT모음",
        "TXT모음",
        "작품모음",
    ];

    const escapedSuffixes = suffixesToRemove
        .map(suffix => suffix.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("|");

    const suffixRegex = new RegExp(`_?(?:${escapedSuffixes})$`, "i");

    const cleaned = original
        .replace(suffixRegex, "")
        .replace(/_+$/g, "");

    return safeName(cleaned, "pixiv_novels");
}

getBatchZipFilename(format = "zip") {
    const base = this.getArchiveBaseName();
    const suffix = format === "txt"
        ? i18n("filename_suffix_merged_txt_zip")
        : i18n("filename_suffix_split_txt_zip");

    return `${base}_${suffix}.zip`;
}

getFailedDownloadsText() {
    const failed = Array.isArray(this.failedDownloads) ? this.failedDownloads : [];

    if (!failed.length) {
        return "";
    }

    return failed
        .map((item, index) => {
            return `${index + 1}. Novel ID: ${item.id}\nReason: ${item.message || i18n("error_default")}`;
        })
        .join("\n\n");
}

async generateAndSaveZip(zip, filename) {
    const isCurrentTask = () => this === currentTask && this.isRunning();

    if (!isCurrentTask()) {
        throw createCancelledError();
    }

    this.step = "packing";
    $panel.find('.pause-btn').hide();
    $panel.find('.resume-btn').hide();
    $panel.find('.cancel-btn').show();

    const content = await zip.generateAsync({ type: "blob" }, metadata => {
        if (!isCurrentTask()) {
            return;
        }

        $batchProgress
            .show()
            .html(i18n("ui_progress_packing_zip", metadata.percent.toFixed(1)));
    });

    if (!isCurrentTask()) {
        throw createCancelledError();
    }

    saveAs(content, filename);
}

async downloadZipped() {
    if (this.isPackaging || this !== currentTask || !this.isRunning()) {
        return;
    }

    this.isPackaging = true;
    const zip = new JSZip();
    const groups = this.getGroupedEntries();
    const usedFolders = new Set();
    const usedRootFiles = new Set();
    const failedText = this.getFailedDownloadsText();
    let hasFile = false;

    try {
        groups.forEach((group) => {
            const entries = group.entries || [];

            if (entries.length === 0) {
                return;
            }

            const isStandaloneSingle =
                entries.length === 1 &&
                !String(entries[0].seriesId || "").trim();

            if (isStandaloneSingle) {
                const entry = entries[0];
                hasFile = true;

                zip.file(
                    this.buildChapterFileName(entry, 1, usedRootFiles),
                    prependBasicInfoToText(entry.content, entry.basicInfo)
                );

                return;
            }

            const folderName = uniqueName(group.title, usedFolders);
            const folder = zip.folder(folderName);
            const usedFiles = new Set();

            entries.forEach((entry, chapterIndex) => {
                hasFile = true;

                folder.file(
                    this.buildChapterFileName(entry, chapterIndex + 1, usedFiles),
                    entry.content
                );
            });

            const infoText = this.buildInfoTextForEntries(entries);

            if (infoText) {
                let infoFilename;
                // 判断是否为系列小说 (seriesId 存在)
                // group.entries[0] 是当前系列/合集里的第一篇作品数据
                const firstEntry = group.entries[0];
                if (firstEntry.seriesId) {
                    // 【系列小说】逻辑：作者.系列名.作品信息.txt
                    const authorName = safeName(this.userName || "未知作者");
                    const seriesName = safeName(firstEntry.seriesTitle || "未命名系列");
                    const baseName = `${authorName}.${seriesName}.作品信息`;
                    infoFilename = baseName + ".txt";
                    usedFiles.add(infoFilename);
                } else {
                    // 【非系列小说】逻辑：保持原样，使用原本的命名规则 (作品信息.txt)
                    infoFilename = this.getInfoFilename(usedFiles);
                }
                folder.file(infoFilename, infoText);
                hasFile = true;
            }
        });

        if (failedText) {
            zip.file(safeName("下载失败列表.txt", "failed.txt"), failedText);
            hasFile = true;
        }

        if (!hasFile) {
            this.finish();
            return;
        }

        if (!this.isRunning()) {
            throw createCancelledError();
        }

        await this.generateAndSaveZip(zip, this.getBatchZipFilename("zip"));
    } catch (error) {
        if (error.message !== "CANCELLED") {
            this.errorHandler(error);
        }
    } finally {
        this.isPackaging = false;
        this.finish();
    }
}

async downloadMergedText() {
    if (this.isPackaging || this !== currentTask || !this.isRunning()) {
        return;
    }

    this.isPackaging = true;

    try {
        const groups = this.getGroupedEntries();
        const failedText = this.getFailedDownloadsText();

        if (groups.length === 1 && !failedText) {
            const group = groups[0];
            const filename = safeName(`${this.userName || ""}_${group.title}`.replace(/^_+/, ""), group.title) + ".txt";

            if (this !== currentTask || !this.isRunning()) {
                throw createCancelledError();
            }

            saveAs(
                new Blob([this.buildMergedTextForGroup(group, { withBasicInfo: true })], { type: "text/plain;charset=UTF-8" }),
                filename
            );

            return;
        }

        const zip = new JSZip();
        const usedFiles = new Set();
        let hasFile = false;

        groups.forEach((group) => {
            const entries = group.entries || [];

            if (!entries.length) {
                return;
            }

            hasFile = true;

            const contentFilename = uniqueName(`${group.title}.txt`, usedFiles);
            zip.file(
                contentFilename,
                this.buildMergedTextForGroup(group, { withBasicInfo: true })
            );
        });

        if (failedText) {
            zip.file(safeName("下载失败列表.txt", "failed.txt"), failedText);
            hasFile = true;
        }

        if (!hasFile) {
            return;
        }

        if (this !== currentTask || !this.isRunning()) {
            throw createCancelledError();
        }

        await this.generateAndSaveZip(zip, this.getBatchZipFilename("txt"));
    } catch (error) {
        if (error.message !== "CANCELLED") {
            this.errorHandler(error);
        }
    } finally {
        this.isPackaging = false;
        this.finish();
    }
}

        clearProgress() {
            $batchProgress.empty().hide();
        }

updateStatusThrottled(force = false) {
    const now = Date.now();

    if (!force && now - (this.lastStatusUpdateAt || 0) < config.uiUpdateIntervalMs) {
        return;
    }

    this.lastStatusUpdateAt = now;
    this.updateStatus();
}

updateStatus() {
    $batchProgress.show();

    const downloadedCount = Object.keys(this.entries).length;
    const targetTotal = this.getTargetDownloadTotal();

    if (this.isPaused()) {
        if (this.step === "list" || this.step === "series_ids") {
            const loaded = this.allNovelIds.size;
            const total = this.total || targetTotal || "?";
            $batchProgress.html(`${i18n("ui_pause")}：${loaded}/${total}`);
            return;
        }

        $batchProgress.html(`${i18n("ui_pause")}：${downloadedCount}/${targetTotal || "?"}`);
        return;
    }

    if (this.step === "list") {
        const loaded = this.allNovelIds.size;
        const total = this.total || "?";

        $batchProgress.html(i18n("ui_progress_loading_list", loaded, total));
        return;
    }

    if (this.step === "series_ids") {
        $batchProgress.html(i18n("ui_progress_downloading", downloadedCount, targetTotal || "?"));
        return;
    }

    $batchProgress.html(i18n("ui_progress_downloading", downloadedCount, targetTotal || "?"));
}
}

    class TaskPage extends Task {
        constructor(title) {
            super(title);
            this.promise = null;
        }

async getWork(id, isSingle = true, signal) {
    try {
        const body = await requestWithRetry({
            url: `/ajax/novel/${id}`,
            method: "GET",
            signal,
        });

        const chapterTitle = safeName(body.title, `novel_${id}`);
        const filename = `${chapterTitle}.txt`;

        const rawContent = normalizeNovelContent(body.content);
        const content = buildNovelText(body, rawContent);

        return {
            id: String(id),
            filename,
            content,
        };
    } catch (error) {
        if (error.message === "CANCELLED") {
            throw error;
        }

        console.error(`Error fetching novel ${id}:`, error);
        throw error;
    }
}

start() {
    const exec = /\/novel\/show\.php\?id=(\d+)/i.exec(window.location.href);

    if (!exec) {
        alert(i18n("error_notpage"));
        return;
    }

    const id = exec[1];
    super.start();

    const controller = new AbortController();

this.promise = this.getWork(id, true, controller.signal)
    .then(({ filename, content }) => {
        if (!this.isRunning()) return;

        this.finish();

        saveAs(
            new Blob([content], { type: "text/plain;charset=UTF-8" }),
            filename
        );
    })
    .catch(e => {
        if (e.message !== "CANCELLED") {
            this.errorHandler(e);
        }
    });
    }
}

    class TaskAuthor extends TaskMultiPage {
        constructor(title) {
            super(title);
            this.defaultParams = {
                limit: 10,
                last_order: 0,
                order_by: "asc",
                lang: "zh",
            };
            this.id = "";
            this.limit = 24;
            this.tag = "";
            this.userName = "";
            this.workIds = null;
            this.total = 0;
        }

        check() {
            const pathname = window.location.pathname;
            const exec2 = /^\/users\/(\d+)\/novels\/(.+)$/.exec(pathname);
            const exec1 = /^\/users\/(\d+)(\/novels)*$/.exec(pathname);

            this.id = "";
            this.tag = "";

            if (this.batchScope === "auto") {
                if (exec2) {
                    this.id = exec2[1];
                    this.tag = decodeURIComponent(exec2[2]);
                    this.batchScope = "author";
                } else if (exec1) {
                    this.id = exec1[1];
                    this.batchScope = "author";
                } else {
                    throw new Error(i18n("error_notauthor"));
                }
            } else if (this.batchScope === "author"){
                if (exec2) {
                    this.id = exec2[1];
                    this.tag = decodeURIComponent(exec2[2]);
                } else if (exec1) {
                    this.id = exec1[1];
                } else {
                    throw new Error(i18n("error_notauthor"));
                }
            } else {
                throw new Error(i18n("error_notauthor"));
            }
        }

async getInitData() {
    const [infoPayload, workPayload] = await this.withRequestController(async (signal) => {
        return await Promise.all([
            requestWithRetry({
                url: `/ajax/user/${this.id}`,
                method: "GET",
                data: { full: 1, lang: "zh" },
                signal,
            }),
            requestWithRetry({
                url: `/ajax/user/${this.id}/profile/all`,
                method: "GET",
                data: { lang: "zh" },
                signal,
            }),
        ]);
    });

    this.userName = infoPayload.name;
    this.workIds = Object.keys(workPayload.novels || {}).sort((a, b) => Number(b) - Number(a));
    this.total = this.workIds.length;
}

        async getList() {
            if (this.tag) {
                return super.getList();
            }

            const { limit, page, workIds } = this;
            const offset = limit * (page - 1);
            return Promise.resolve({
                total: workIds.length,
                data: workIds.slice(offset, offset + limit).map(id => ({ id })),
            });
        }

parseList(payload = {}) {
    if (this.tag) {
        return {
            data: payload.works || [],
            total: payload.total || 0,
        };
    }

    return {
        data: Object.values(payload.works || {}),
        total: this.total || 0,
    };
}

        getUrl() {
            return `/ajax/user/${this.id}/novels/tag`;
        }

        setParams() {
            const { tag, limit, page } = this;
            const offset = limit * (page - 1);
            this.params = { tag, limit, offset, lang: "zh" };
        }

getSaveFilename() {
    return filterFilename(this.userName || "pixiv_novels") + (this.batchFormat === "txt" ? ".txt" : ".zip");
}
    }

    class TaskSeries extends TaskMultiPage {
        constructor(title) {
            super(title);
            this.defaultParams = {
                last_order: 0,
                order_by: "asc",
                lang: "zh",
            };
            this.id = "";
            this.limit = 10;
            this.title = "";
            this.userName = "";
            this.total = 0;
        }

        check() {
            if (this.batchScope === "auto" || this.batchScope === "series"){
                const exec = /^\/novel\/series\/(\d+)/i.exec(window.location.pathname);
                if (!exec) {
                    throw new Error(i18n("error_notseries"));
                }
                this.id = exec[1];
            } else {
                throw new Error(i18n("error_notseries"));
            }
        }

async getInitData() {
    const payload = await this.withRequestController(async (signal) => {
        return await requestWithRetry({
            url: `/ajax/novel/series/${this.id}`,
            method: "GET",
            data: { lang: "zh" },
            signal,
        });
    });

    this.bookTitle = filterFilename(payload.title);
    this.title = payload.title;
    this.userName = payload.userName;
    this.total = payload.displaySeriesContentCount;
}

async getNextList() {
    if (!this.isRunning()) return;

    this.step = "series_ids";

    try {
        this.allNovelIds.clear();

        this.expandedTargetTotal = this.getSpecificSelectionTotal(this.total);
        this.updateStatus();

        const seriesNovelIds = await this.getAllNovelIdsInSeries(this.id);

        if (!this.isRunning()) return;

        seriesNovelIds.forEach(id => {
            this.allNovelIds.add(String(id));
        });

        this.total = seriesNovelIds.length || Number(this.total) || 0;
        this.pages = 1;
        this.finished = 0;

        this.expandedTargetTotal = this.getSpecificSelectionTotal(this.total);

        this.step = "works";
        this.updateStatus();

        await this.getWorks();
    } catch (error) {
        if (error.message !== "CANCELLED") {
            this.errorHandler(error);
        }
    }
}

        parseList(payload) {
            return { data: payload.seriesContents, total: this.total };
        }

        getUrl() {
            return `/ajax/novel/series_content/${this.id}`;
        }

        setParams() {
            this.params.last_order = this.limit * (this.page - 1);
        }

        getSaveFilename() {
            return filterFilename(`${this.userName}_${this.bookTitle}`) + (this.batchFormat === 'txt' ? '.txt' : '.zip');
        }
    }

    class TaskList extends TaskMultiPage {
        constructor(title) {
            super(title);
            this.defaultParams = {
                word: "",
                order: "date_d",
                mode: "all",
                p: 1,
                s_mode: "s_tag_full",
                gs: 0,
                lang: "zh",
            };
            this.tag = "";
        }

        check() {
            if (this.batchScope === "auto" || this.batchScope === "list"){
                const exec = /^\/tags\/(.+)\/novels$/i.exec(window.location.pathname);
                if (!exec) {
                    throw new Error(i18n("error_notlist"));
                }
                this.tag = decodeURIComponent(exec[1]);
                this.defaultParams.word = this.tag;
                this.bookTitle = filterFilename(this.tag);
            } else {
                throw new Error(i18n("error_notlist"));
            }
        }

async getList() {
    try {
        const payload = await this.withRequestController(async (signal) => {
            return await requestWithRetry({
                url: this.getUrl(),
                data: this.params,
                method: "GET",
                signal,
            });
        });

        this.checkRunning();

        return this.parseList(payload.novel);
    } catch (error) {
        if (error.message === "CANCELLED") {
            return { data: [], total: 0 };
        }

        throw error;
    }
}

        parseList(payload) {
            const { data, total } = payload;
            return { data, total };
        }

        getUrl() {
            return `/ajax/search/novels/${encodeURIComponent(this.tag)}`;
        }

        getSaveFilename() {
            return filterFilename(this.bookTitle) + (this.batchFormat === 'txt' ? '.txt' : '.zip');
        }
    }

    class TaskFavList extends TaskMultiPage {
        constructor(title) {
            super(title);
            this.defaultParams = {
                tag: "",
                offset: 0,
                limit: 24,
                rest: "show",
                lang: "zh",
            };
            this.userId = "";
        }

        check() {
            if (this.batchScope === "auto" || this.batchScope === "favlist"){
                const exec = /^\/users\/(\d+)\/bookmarks\/novels$/i.exec(window.location.pathname);
                if (!exec) {
                    throw new Error(i18n("error_notfavlist"));
                }
                this.userId = exec[1];
                this.bookTitle = i18n("txt_fav");
            } else {
                throw new Error(i18n("error_notfavlist"));
            }
        }

async getList() {
    try {
        const payload = await this.withRequestController(async (signal) => {
            return await requestWithRetry({
                url: this.getUrl(),
                data: this.params,
                method: "GET",
                signal,
            });
        });

        this.checkRunning();

        return this.parseList(payload.novel);
    } catch (error) {
        if (error.message === "CANCELLED") {
            return { data: [], total: 0 };
        }

        throw error;
    }
}

parseList(payload) {
    const { works, total } = payload;
    const data = works || [];
    return { data, total };
}

        getUrl() {
            return `/ajax/user/${this.userId}/novels/bookmarks`;
        }

        getSaveFilename() {
            return filterFilename(this.bookTitle) + (this.batchFormat === 'txt' ? '.txt' : '.zip');
        }
    }

    const taskPage = new TaskPage("ui_dl_page");
    const taskAuthor = new TaskAuthor("ui_dl_author");
    const taskSeries = new TaskSeries("ui_dl_series");
    const taskList = new TaskList("ui_dl_list");
    const taskFavList = new TaskFavList("ui_dl_favlist");
    
let currentTask = null;

function getTaskByScope(scope) {
    return {
        author: taskAuthor,
        series: taskSeries,
        list: taskList,
        favlist: taskFavList,
    }[scope] || null;
}

function startBatchTask(task) {
    if (!task) {
        alert(i18n("error_default"));
        return;
    }

    if (currentTask && !currentTask.isIdleLike() && typeof currentTask.cancel === "function") {
        currentTask.cancel();
    }

    currentTask = task;
    task.start();
}

    const $panel = $(`
<div class="pixiv-downloader-panel collapsed">
    <span class="download-icon">⬇</span>
    <h4 class="downloader-title">${i18n("ui_title")}</h4>

    <div class="downloader-section single-download-section" style="display: none;">
        <h5 class="section-title">${i18n("ui_single_download")}</h5>
        <button class="downloader-btn single-download-btn">${i18n("ui_start_download")}</button>
        </div>

    <div class="downloader-section batch-download-section" style="display: none;">
        <h5 class="section-title">${i18n("ui_batch_download")}</h5>
        <div class="downloader-option">
            <span>${i18n("ui_download_scope")}</span>
            <select name="batch_scope">
                <option value="auto" selected>${i18n("ui_auto_detect")}</option>
                <option value="author">${i18n("ui_scope_author")}</option>
                <option value="series">${i18n("ui_scope_series")}</option>
                <option value="list">${i18n("ui_scope_list")}</option>
                <option value="favlist">${i18n("ui_scope_favlist")}</option>
            </select>
        </div>
<div class="downloader-option chapter-mode-option">
    <span class="chapter-selection-label">${i18n("ui_selection_default")}</span>

    <label class="all-chapters-option">
        <input type="radio" name="batch_chapters" value="all" checked>
        <span class="all-chapters-label">${i18n("ui_all_default")}</span>
    </label>

    <label>
        <input type="radio" name="batch_chapters" value="specific">
        <span class="specific-chapters-label">${i18n("ui_specific_default")}</span>
    </label>
</div>

<div class="downloader-option specific-chapters" style="display: none;">
    <span class="specific-input-label">${i18n("ui_input_default")}</span>
    <input
        type="text"
        name="specific_chapters_input"
        placeholder="${i18n("ui_specific_placeholder")}"
        title="${i18n("ui_specific_title")}"
    />
    <div class="specific-help" style="font-size: 12px; line-height: 1.5; opacity: 0.75; margin-top: 4px;"></div>
</div>
        <div class="downloader-option">
            <span>${i18n("ui_output_format")}</span>
            <label><input type="radio" name="batch_format" value="zip" checked> ${i18n("ui_format_zip")}</label>
            <label><input type="radio" name="batch_format" value="txt"> ${i18n("ui_format_txt")}</label>
        </div>
        <button class="downloader-btn batch-download-btn">${i18n("ui_start_batch_download")}</button>
        <button class="downloader-btn pause-btn" style="display: none;">${i18n("ui_pause")}</button>
        <button class="downloader-btn resume-btn" style="display: none;">${i18n("ui_resume")}</button>
        <button class="downloader-btn cancel-btn" style="display: none;">${i18n("ui_cancel")}</button>
        <span class="batch-progress" style="margin-left: 10px;"></span>
    </div>

    <div class="collapse-btn"></div>
</div>
`);

    $('body').append($panel);

const $collapseBtn = $panel.find('.collapse-btn').html('');
const $downloadIcon = $panel.find('.download-icon');
const $batchProgress = $panel.find('.batch-progress');
const $specificChapters = $panel.find('.specific-chapters');
const PANEL_POS_KEY = "pixivNovelDownloadKing_panelPosition_v1";
const DEFAULT_PANEL_POSITION = { side: "left", x: 35, y: 88 };

let panelPosition = loadPanelPosition();
let suppressPanelClick = false;

function clamp(value, min, max) {
    return Math.min(Math.max(value, min), max);
}

function loadPanelPosition() {
    try {
        const raw = localStorage.getItem(PANEL_POS_KEY);
        if (!raw) {
            return { ...DEFAULT_PANEL_POSITION };
        }

        const parsed = JSON.parse(raw);
        return {
            side: parsed.side === "right" ? "right" : DEFAULT_PANEL_POSITION.side,
            x: Number.isFinite(Number(parsed.x)) ? Number(parsed.x) : DEFAULT_PANEL_POSITION.x,
            y: Number.isFinite(Number(parsed.y)) ? Number(parsed.y) : DEFAULT_PANEL_POSITION.y,
        };
    } catch (e) {
        return { ...DEFAULT_PANEL_POSITION };
    }
}

function savePanelPosition(pos) {
    localStorage.setItem(PANEL_POS_KEY, JSON.stringify(pos));
}

function normalizePanelPosition(pos) {
    const rect = $panel[0].getBoundingClientRect();
    const panelWidth = rect.width || 42;
    const panelHeight = rect.height || 42;

    const maxX = Math.max(0, window.innerWidth - panelWidth);
    const maxY = Math.max(0, window.innerHeight - panelHeight);

    return {
        side: pos.side === "right" ? "right" : "left",
        x: clamp(Number(pos.x) || 0, 0, maxX),
        y: clamp(Number(pos.y) || 0, 0, maxY),
    };
}

function applyPanelPosition() {
    panelPosition = normalizePanelPosition(panelPosition);

    if (panelPosition.side === "right") {
        $panel.css({
            left: "auto",
            right: `${panelPosition.x}px`,
            top: `${panelPosition.y}px`,
        });
    } else {
        $panel.css({
            left: `${panelPosition.x}px`,
            right: "auto",
            top: `${panelPosition.y}px`,
        });
    }

    updateCollapseArrow();
}

function updatePanelPositionFromRect(rect) {
    const side = rect.left + rect.width / 2 > window.innerWidth / 2
        ? "right"
        : "left";

    const x = side === "right"
        ? window.innerWidth - rect.right
        : rect.left;

    panelPosition = normalizePanelPosition({
        side,
        x,
        y: rect.top,
    });

    savePanelPosition(panelPosition);
    applyPanelPosition();
}

function updateCollapseArrow() {
    if ($panel.hasClass("collapsed")) {
        $collapseBtn.html("");
        return;
    }

    $collapseBtn.html(panelPosition.side === "right" ? "▶" : "◀");
}

function consumeDragClick(event) {
    if (!suppressPanelClick) return false;

    event.preventDefault();
    event.stopImmediatePropagation();
    suppressPanelClick = false;
    return true;
}

function makePanelDraggable() {
    let dragState = null;

    $panel.on("pointerdown", function(event) {
        const $target = $(event.target);

        if (
            $target.closest("input, select, textarea, button, label, .downloader-btn").length &&
            !$target.closest(".download-icon, .collapse-btn, .downloader-title").length
        ) {
            return;
        }

        const rect = $panel[0].getBoundingClientRect();

        dragState = {
            startX: event.clientX,
            startY: event.clientY,
            startLeft: rect.left,
            startTop: rect.top,
            width: rect.width,
            height: rect.height,
            moved: false,
        };

        $(document).on("pointermove.pixivPanelDrag", onMove);
        $(document).on("pointerup.pixivPanelDrag pointercancel.pixivPanelDrag", onEnd);
    });

    function onMove(event) {
        if (!dragState) return;

        const dx = event.clientX - dragState.startX;
        const dy = event.clientY - dragState.startY;

        if (!dragState.moved && Math.hypot(dx, dy) < 4) {
            return;
        }

        dragState.moved = true;
        $panel.addClass("dragging");

        const newLeft = clamp(
            dragState.startLeft + dx,
            0,
            Math.max(0, window.innerWidth - dragState.width)
        );

        const newTop = clamp(
            dragState.startTop + dy,
            0,
            Math.max(0, window.innerHeight - dragState.height)
        );

        $panel.css({
            left: `${newLeft}px`,
            right: "auto",
            top: `${newTop}px`,
        });

        event.preventDefault();
    }

    function onEnd(event) {
        if (!dragState) return;

        const moved = dragState.moved;
        $panel.removeClass("dragging");
        $(document).off(".pixivPanelDrag");

        if (moved) {
            suppressPanelClick = true;

            const rect = $panel[0].getBoundingClientRect();
            updatePanelPositionFromRect(rect);

            setTimeout(() => {
                suppressPanelClick = false;
            }, 300);

            event.preventDefault();
        }

        dragState = null;
    }
}
function isSingleNovelPage() {
    return /\/novel\/show\.php\?id=\d+/i.test(window.location.href);
}

function detectBatchScopeByUrl() {
    const pathname = window.location.pathname;

    if (/^\/users\/\d+\/bookmarks\/novels$/i.test(pathname)) {
        return "favlist";
    }

    if (/^\/users\/\d+(?:\/novels(?:\/.+)?)?$/i.test(pathname)) {
        return "author";
    }

    if (/^\/novel\/series\/\d+/i.test(pathname)) {
        return "series";
    }

    if (/^\/tags\/.+\/novels$/i.test(pathname)) {
        return "list";
    }

    return "auto";
}

function getCurrentPanelScope() {
    const selectedScope = $panel.find('select[name="batch_scope"]').val();

    if (selectedScope && selectedScope !== "auto") {
        return selectedScope;
    }

    return detectBatchScopeByUrl();
}

function updateChapterOptionsByScope() {
    const scope = getCurrentPanelScope();

    const $selectionLabel = $panel.find('.chapter-selection-label');
    const $allOption = $panel.find('.all-chapters-option');
    const $allLabel = $panel.find('.all-chapters-label');
    const $specificLabel = $panel.find('.specific-chapters-label');
    const $specificInputLabel = $panel.find('.specific-input-label');
    const $specificInput = $panel.find('input[name="specific_chapters_input"]');

    if (scope === "series") {
        $selectionLabel.text(i18n("ui_selection_chapter"));
        $allLabel.text(i18n("ui_all_series"));
        $specificLabel.text(i18n("ui_specific_chapters"));
        $specificInputLabel.text(i18n("ui_input_chapter"));
        $specificInput.attr("placeholder", i18n("ui_specific_placeholder"));
        $specificInput.attr("title", i18n("ui_specific_title"));
        $allOption.show();
    } else if (scope === "author") {
        $selectionLabel.text(i18n("ui_selection_work"));
        $allLabel.text(i18n("ui_all_works"));
        $specificLabel.text(i18n("ui_specific_books"));
        $specificInputLabel.text(i18n("ui_input_work"));
        $specificInput.attr("placeholder", i18n("ui_specific_placeholder"));
        $specificInput.attr("title", i18n("ui_specific_title"));
        $allOption.show();
    } else if (scope === "favlist") {
        $selectionLabel.text(i18n("ui_selection_bookmark"));
        $specificLabel.text(i18n("ui_specific_items"));
        $specificInputLabel.text(i18n("ui_input_bookmark"));
        $specificInput.attr("placeholder", i18n("ui_specific_placeholder"));
        $specificInput.attr("title", i18n("ui_specific_title"));
        $allOption.hide();
        $panel.find('input[name="batch_chapters"][value="specific"]').prop("checked", true);
        $specificChapters.show();
    } else if (scope === "list") {
        $selectionLabel.text(i18n("ui_selection_result"));
        $specificLabel.text(i18n("ui_specific_items"));
        $specificInputLabel.text(i18n("ui_input_result"));
        $specificInput.attr("placeholder", i18n("ui_specific_placeholder"));
        $specificInput.attr("title", i18n("ui_specific_title"));
        $allOption.hide();
        $panel.find('input[name="batch_chapters"][value="specific"]').prop("checked", true);
        $specificChapters.show();
    } else {
        $selectionLabel.text(i18n("ui_selection_default"));
        $allLabel.text(i18n("ui_all_default"));
        $specificLabel.text(i18n("ui_specific_default"));
        $specificInputLabel.text(i18n("ui_input_default"));
        $specificInput.attr("placeholder", i18n("ui_specific_placeholder"));
        $specificInput.attr("title", i18n("ui_specific_title"));
        $allOption.show();
    }

    if ($panel.find('input[name="batch_chapters"]:checked').val() === "specific") {
        $specificChapters.show();
    } else {
        $specificChapters.hide();
    }
}

function applyPanelMode() {
    const singleMode = isSingleNovelPage();
    const batchMode = !singleMode;

    $panel
        .toggleClass('single-mode', singleMode)
        .toggleClass('batch-mode', batchMode);

    $panel.find('.single-download-section').toggle(singleMode);
    $panel.find('.batch-download-section').toggle(batchMode);

    const fullWidth = singleMode ? 230 : 340;
    $panel.data('fullWidth', fullWidth);

    if (!$panel.hasClass('collapsed')) {
        $panel.stop(true, true).css({
            width: fullWidth,
            paddingLeft: '8px'
        });
    }

    if (batchMode) {
        $panel.find('select[name="batch_scope"]').val(detectBatchScopeByUrl());
        updateChapterOptionsByScope();
    }
}

function watchUrlChange(callback) {
    const callbacks = window.__pixivNovelDownloadKingUrlCallbacks || new Set();
    callbacks.add(callback);
    window.__pixivNovelDownloadKingUrlCallbacks = callbacks;

    if (window.__pixivNovelDownloadKingHistoryHooked) {
        return;
    }

    window.__pixivNovelDownloadKingHistoryHooked = true;

    const triggerCallbacks = () => {
        setTimeout(() => {
            window.__pixivNovelDownloadKingUrlCallbacks.forEach(fn => {
                try {
                    fn();
                } catch (error) {
                    console.error(error);
                }
            });
        }, 300);
    };

    const rawPushState = history.pushState;
    const rawReplaceState = history.replaceState;

    history.pushState = function(...args) {
        const result = rawPushState.apply(this, args);
        triggerCallbacks();
        return result;
    };

    history.replaceState = function(...args) {
        const result = rawReplaceState.apply(this, args);
        triggerCallbacks();
        return result;
    };

    window.addEventListener('popstate', triggerCallbacks);
}

$panel.on('change', 'input[name="batch_chapters"]', function() {
    updateChapterOptionsByScope();
});

$panel.on('change', 'select[name="batch_scope"]', function() {
    updateChapterOptionsByScope();
});

$downloadIcon.off("click").on("click", function(event) {
    if (consumeDragClick(event)) return;

    if ($panel.hasClass("collapsed")) {
        $collapseBtn.click();
    }
});

$collapseBtn.off("click").on("click", function(event) {
    if (consumeDragClick(event)) return;

    const collapsedWidth = 30;
    const isCollapsed = $panel.hasClass("collapsed");

    if (isCollapsed) {
        applyPanelMode();
    }

    const fullWidth = $panel.data("fullWidth") || (isSingleNovelPage() ? 260 : 390);

    if (isCollapsed) {
        applyPanelPosition();

        $panel.removeClass("collapsed").animate({
            width: fullWidth,
            paddingLeft: "8px",
        }, 150, function() {
            $panel.find("> *:not(.collapse-btn, .download-icon)").fadeIn(100);
            $downloadIcon.hide();
            applyPanelMode();
            updateCollapseArrow();
        });
    } else {
        $panel.addClass("collapsed").animate({
            width: collapsedWidth,
            paddingLeft: "5px",
        }, 150, function() {
            $panel.find("> *:not(.collapse-btn, .download-icon)").fadeOut(100);
            $downloadIcon.show();
            updateCollapseArrow();
            applyPanelPosition();
        });
    }
});

$panel.data("fullWidth", isSingleNovelPage() ? 230 : 340);
$panel.find("> *:not(.download-icon, .collapse-btn)").hide();

applyPanelMode();
updateChapterOptionsByScope();
applyPanelPosition();
makePanelDraggable();

$(window).on("resize.pixivPanelPosition", function() {
    applyPanelPosition();
});

watchUrlChange(applyPanelMode);

$('head').append(`
<style>
    .pixiv-downloader-panel,
    .pixiv-downloader-panel * {
        box-sizing: border-box;
    }

    .pixiv-downloader-panel {
        position: fixed;
        left: 35px;
        top: 85px;
        z-index: 999999;
        width: auto;
        max-width: 400px;
        overflow: hidden;

        display: flex;
        flex-direction: column;
        align-items: stretch;

        background: #fafafa;
        color: #2f2f2f;
        border: 1px solid #e7e7e7;
        border-radius: 12px;

        font-family: ${fontFamily};
        font-size: 13px;
        line-height: 1.45;

        padding: 12px 14px;
        opacity: 0.94;

        transition:
        width 0.15s ease,
        max-width 0.15s ease,
        padding 0.15s ease,
        opacity 0.12s ease;
    }

    .pixiv-downloader-panel:hover {
        opacity: 0.98;
    }

    .pixiv-downloader-panel.collapsed {
        width: 30px !important;
        max-width: 30px !important;
        min-height: 30px;
        padding: 5px;
        align-items: center;
        justify-content: center;
        border-radius: 9px;
    }

    .pixiv-downloader-panel.collapsed > .download-icon {
        display: block;
    }

    .pixiv-downloader-panel.collapsed > *:not(.download-icon, .collapse-btn) {
        display: none !important;
    }

    .pixiv-downloader-panel:not(.collapsed) > .download-icon {
        display: none;
    }

    .download-icon {
        display: block;
        font-size: 19px;
        line-height: 1;
        color: #222;
        cursor: pointer;
    }

    .downloader-title {
        width: 100%;
        margin: 0 0 11px 0;
        padding: 0;

        font-size: 16px;
        font-weight: 700;
        line-height: 1.2;
        text-align: center;
        letter-spacing: 0.01em;
        color: #222;
    }

    .downloader-section {
        width: 100%;
        margin: 0;
        padding: 0 0 8px 0;
        border-bottom: none;
    }

    .downloader-section:last-child {
        border-bottom: none;
        padding-bottom: 0;
    }

    .downloader-section.single-download-section {
        margin: 0;
        padding: 0;
        border-bottom: none;
    }
    
.downloader-section.batch-download-section {
    padding-bottom: 0;
    margin-bottom: 0;
}

    .section-title {
        margin: 0 0 5px 0;
        padding: 0;

        font-size: 13px;
        font-weight: 650;
        line-height: 1.3;
        color: #333;
    }

    .downloader-option {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px 8px;

        width: 100%;
        margin: 0 0 5px 0;

        font-size: 13px;
        line-height: 1.35;
    }

    .downloader-option > span {
        display: inline-flex;
        align-items: center;
        flex-shrink: 0;
        
        min-width: 68px;
        margin: 0;
        color: #444;
        white-space: nowrap;
    }

    .downloader-option label {
        display: inline-flex;
        align-items: center;
        gap: 4px;

        margin: 0;
        color: #333;
        white-space: nowrap;
        cursor: pointer;
    }

    .downloader-option input[type="radio"],
    .downloader-option input[type="checkbox"] {
        flex-shrink: 0;
        margin: 0;
        width: 13px;
        height: 13px;
        cursor: pointer;
    }

    .downloader-option input[type="text"],
    .downloader-option select {
        flex: 1 1 150px;
        min-width: 0;
        height: 28px;
        padding: 5px 8px;

        margin: 0;
        padding: 4px 7px;

        border: 1px solid #d7d7d7;
        border-radius: 7px;
        background: #fff;
        color: #333;

        font-size: 13px;
        line-height: 1.3;
        outline: none;

        transition:
            border-color 0.16s ease,
            box-shadow 0.16s ease,
            background-color 0.16s ease;
    }

    .downloader-option input[type="text"]:focus,
    .downloader-option select:focus {
        border-color: #b8b8b8;
        box-shadow: 0 0 0 2px rgba(0, 0, 0, 0.04);
        background: #fff;
    }

    .specific-help {
        width: 100%;
        margin-top: 1px !important;
        font-size: 12px !important;
        line-height: 1.45 !important;
        color: #666;
        opacity: 0.72 !important;
    }

    .downloader-btn {
        background-color: #e0e0e0;
        border: 1px solid #ccc;
        border-radius: 4px;
        padding: 8px 12px;
        cursor: pointer;
        font-size: 1em;
        margin-top: 5px;
        color: #2f2f2f;
        line-height: normal;
    }

    .downloader-btn:hover {
        background: #e3e3e3;
        border-color: #c9c9c9;
    }

    .single-download-btn {
        width: auto;
    }

    .pause-btn,
    .resume-btn,
    .cancel-btn,
    .batch-download-btn {
        margin-top: 5px;
        margin-bottom: 0;
    }

    .batch-progress {
        display: inline-block;
        margin-left: 4px !important;
        margin-top: 6px;
        font-size: 12px;
        line-height: 1.4;
        color: #666;
        vertical-align: middle;
    }

    .collapse-btn {
        position: absolute;
        top: 7px;
        right: 7px;

        padding: 0;
        border: none;
        background: none;

        color: #777;
        font-size: 13px;
        line-height: 1;

        cursor: pointer;
        transition: color 0.16s ease;
    }

    .collapse-btn:hover {
        color: #333;
    }

    .pixiv-downloader-panel.collapsed .collapse-btn {
        right: -5px;
    }

    .task-item {
        flex-basis: 100%;
        margin-bottom: 3px;
        padding-bottom: 5px;
    }

    .task-item:last-child {
        border-bottom: none;
    }

    .task-title {
        flex-basis: 100%;
        margin-bottom: 2px;
    }

    .task-status {
        margin-left: auto;
        font-size: 12px;
        color: #777;
    }

    .pixiv-downloader-panel.single-mode:not(.collapsed) {
        width: 235px;
        max-width: 235px;
        padding: 9px 10px;
    }

    .pixiv-downloader-panel.batch-mode:not(.collapsed) {
        width: 345px;
        max-width: 345px;
        padding: 9px 10px;
    }

    .pixiv-downloader-panel.single-mode .downloader-title {
        margin-bottom: 11px;
        font-size: 18px;
    }

    .pixiv-downloader-panel.single-mode .section-title {
        margin-bottom: 7px;
        font-size: 14px;
    }

    .pixiv-downloader-panel.single-mode .single-download-section {
        margin: 0;
        padding: 0;
        border-bottom: none;
    }

    .pixiv-downloader-panel.single-mode .single-download-btn {
        width: auto;
        min-height: 36px;
        margin-top: 5px;
        font-size: 1em;
    }

    .pixiv-downloader-panel .download-icon,
    .pixiv-downloader-panel .downloader-title {
        cursor: grab;
        user-select: none;
    }

    .pixiv-downloader-panel.dragging,
    .pixiv-downloader-panel.dragging * {
        cursor: grabbing !important;
        user-select: none !important;
    }
</style>
`);

    $panel.find('.single-download-btn').off('click').on('click', () => taskPage.start());
    $panel.find('.batch-download-btn').off('click').on('click', () => {
    const selectedScope = $panel.find('select[name="batch_scope"]').val();
    const scope = selectedScope === "auto" ? detectBatchScopeByUrl() : selectedScope;
    const task = getTaskByScope(scope);

    startBatchTask(task);
});

$panel.find('.pause-btn').off('click').on('click', () => {
    currentTask?.pause();
});

$panel.find('.resume-btn').off('click').on('click', () => {
    currentTask?.resume();
});

$panel.find('.cancel-btn').off('click').on('click', () => {
    currentTask?.cancel();
});

})();
