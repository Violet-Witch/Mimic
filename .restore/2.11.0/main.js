"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  DEFAULT_COLORS: () => DEFAULT_COLORS,
  EXPORT_FOLDER: () => EXPORT_FOLDER,
  FONT_FOLDER: () => FONT_FOLDER,
  ICON_ID: () => ICON_ID,
  ICON_SVG: () => ICON_SVG,
  IMAGE_FALLBACK_FOLDER: () => IMAGE_FALLBACK_FOLDER,
  PRESETS: () => PRESETS,
  PhotoPickModal: () => PhotoPickModal,
  THANKS: () => THANKS,
  THEME_FOLDER: () => THEME_FOLDER,
  default: () => Mimic,
  defaultColor: () => defaultColor,
  defaults: () => defaults,
  explorerHideCss: () => explorerHideCss,
  gonePath: () => gonePath,
  hasPeople: () => hasPeople,
  imageExtOf: () => imageExtOf,
  insertText: () => insertText,
  isMimicData: () => isMimicData,
  isThemePath: () => isThemePath,
  loadSettings: () => loadSettings,
  looksDark: () => looksDark,
  movedPath: () => movedPath,
  photoChoices: () => photoChoices,
  photoFolders: () => photoFolders,
  photoLine: () => photoLine,
  pickFile: () => pickFile,
  pickFiles: () => pickFiles,
  scopeSummary: () => scopeSummary,
  togglePick: () => togglePick,
  toggleScope: () => toggleScope
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var obsidian = __toESM(require("obsidian"));

// src/parse.ts
var KEYWORDS = {
  \uC88B\uC544\uC694: "like",
  \uACF5\uAC10: "like",
  \uCD94\uCC9C: "like",
  \uD558\uD2B8: "like",
  \uB9C8\uC74C: "like",
  \uB313\uAE00: "comment",
  \uB2F5\uAE00: "comment",
  \uB2F5\uC7A5: "comment",
  \uC778\uC6A9: "quote",
  \uB9AC\uD2B8\uC717: "repost",
  \uB9AC\uD3EC\uC2A4\uD2B8: "repost",
  \uC7AC\uAC8C\uC2DC: "repost",
  \uC54C\uD2F0: "repost",
  \uC2A4\uD06C\uB7A9: "scrap",
  \uC870\uD68C: "view",
  \uC870\uD68C\uC218: "view",
  \uBE44\uCD94: "dislike",
  \uBE44\uCD94\uCC9C: "dislike",
  \uBD81\uB9C8\uD06C: "bookmark",
  \uC800\uC7A5: "bookmark"
};
function parseCounts(line) {
  const m = /^\+(.*)$/.exec(line.trim());
  if (!m) return null;
  const words = m[1].trim().split(/\s+/).filter(Boolean);
  const out = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const kind = KEYWORDS[w];
    const next = words[i + 1];
    const nextIsValue = next !== void 0 && !(next in KEYWORDS);
    if (kind) {
      if (nextIsValue) {
        out.push({ key: w, kind, value: next });
        i++;
      }
    } else if (nextIsValue) {
      out.push({ key: w, kind: "text", value: next });
      i++;
    }
  }
  return out;
}
var DIVIDER = /^-{1,3}$/;
var BRACKET = /^\[(.+)\]$/;
var TIME_TAIL = /\s*\(((?:오전|오후|AM|PM|am|pm)?\s*\d{1,2}:\d{2})\)\s*$/;
var SPEAKER = /^([^:]{1,20}?)\s*:(?:\s(.*)|)$/;
var UNREAD_NAME = /^(.*?\S)\s*\((\d{1,4})\)$/;
function takeUnread(name) {
  const m = UNREAD_NAME.exec(name);
  return m ? { name: m[1], unread: Number(m[2]) } : { name, unread: 0 };
}
function takeTime(s) {
  const m = TIME_TAIL.exec(s);
  return m ? { text: s.slice(0, m.index), time: m[1].trim() } : { text: s, time: "" };
}
function parseKakao(src) {
  const out = [];
  let last = null;
  for (const raw of src.split("\n")) {
    const line = raw.replace(/\r$/, "");
    const t = line.trim();
    if (!t) continue;
    const d = BRACKET.exec(t);
    if (d) {
      out.push({ kind: "date", text: d[1].trim() });
      last = null;
      continue;
    }
    const sp = SPEAKER.exec(t);
    if (sp) {
      const { name, unread } = takeUnread(sp[1].trim());
      const { text, time } = takeTime(sp[2] ?? "");
      last = { kind: "msg", name, mine: name === "\uB098", lines: [text], time, unread };
      out.push(last);
      continue;
    }
    if (last) {
      const { text, time } = takeTime(t);
      last.lines.push(text);
      if (time) last.time = time;
      continue;
    }
    out.push({ kind: "notice", text: t });
  }
  return out;
}
var WRITER = /^글쓴이\s*:\s?/;
function boardComment(s) {
  const writer = WRITER.test(s);
  return { text: writer ? s.replace(WRITER, "") : s, writer, counts: [], replies: [] };
}
function parseBoard(src) {
  const post = { title: "", body: [], counts: [], comments: [] };
  const lines = src.split("\n").map((l) => l.replace(/\r$/, ""));
  let i = 0;
  while (i < lines.length && !lines[i].trim()) i++;
  const t = BRACKET.exec(lines[i]?.trim() ?? "");
  if (t) {
    post.title = t[1].trim();
    i++;
  }
  let inComments = false;
  let lastItem = post;
  let lastTop = null;
  let photoTail = null;
  for (; i < lines.length; i++) {
    const line = lines[i];
    const tr = line.trim();
    if (!inComments) {
      if (DIVIDER.test(tr)) {
        inComments = true;
        continue;
      }
      const c2 = parseCounts(tr);
      if (c2) {
        post.counts = c2;
        continue;
      }
      post.body.push(line);
      continue;
    }
    if (!tr) {
      photoTail = null;
      continue;
    }
    const c = parseCounts(tr);
    if (c) {
      lastItem.counts = c;
      photoTail = null;
      continue;
    }
    if (photoTail && photoLinks(tr)) {
      photoTail.text += "\n" + tr;
      continue;
    }
    if (/^ㄴ/.test(tr)) {
      const r = boardComment(tr.replace(/^ㄴ\s?/, ""));
      if (lastTop) lastTop.replies.push(r);
      else post.comments.push(lastTop = r);
      lastItem = r;
      photoTail = photoLinks(r.text) ? r : null;
      continue;
    }
    lastTop = boardComment(tr);
    post.comments.push(lastTop);
    lastItem = lastTop;
    photoTail = photoLinks(lastTop.text) ? lastTop : null;
  }
  while (post.body.length && !post.body[0].trim()) post.body.shift();
  while (post.body.length && !post.body[post.body.length - 1].trim()) post.body.pop();
  return post;
}
function parseWho(s) {
  const m = /^(.*?)\s*@(\S+)$/.exec(s.trim());
  if (m) return { name: m[1].trim() || m[2], handle: m[2] };
  return { name: s.trim(), handle: "" };
}
function parseTwitter(src) {
  const th = { main: null, replies: [] };
  let cur = null;
  let inReplies = false;
  const start = (who) => {
    cur = { who, body: [], quote: null, counts: [] };
    if (inReplies || th.main) th.replies.push(cur);
    else th.main = cur;
  };
  for (const raw of src.split("\n")) {
    const line = raw.replace(/\r$/, "");
    const tr = line.trim();
    if (DIVIDER.test(tr)) {
      inReplies = true;
      cur = null;
      continue;
    }
    const q = /^>\s?(.*)$/.exec(tr);
    if (q && cur) {
      const tw = cur;
      const inner = q[1];
      const head = BRACKET.exec(inner.trim());
      if (!tw.quote) tw.quote = { who: head ? parseWho(head[1]) : null, body: head ? [] : [inner] };
      else tw.quote.body.push(inner);
      continue;
    }
    const h = BRACKET.exec(tr);
    if (h) {
      start(parseWho(h[1]));
      continue;
    }
    const c = parseCounts(tr);
    if (c && cur) {
      cur.counts = c;
      continue;
    }
    if (!cur) {
      if (!tr) continue;
      start({ name: "", handle: "" });
    }
    cur.body.push(line);
  }
  const trim = (a) => {
    while (a.length && !a[0].trim()) a.shift();
    while (a.length && !a[a.length - 1].trim()) a.pop();
  };
  for (const tw of [th.main, ...th.replies]) if (tw) {
    trim(tw.body);
    if (tw.quote) trim(tw.quote.body);
  }
  return th;
}
function bodyStart(lines) {
  if (lines[0]?.trim() !== "---") return 0;
  for (let i = 1; i < lines.length; i++) if (lines[i].trim() === "---") return i + 1;
  return 0;
}
function parseMemo(lines) {
  const out = [];
  for (let i = bodyStart(lines); i < lines.length; i++) {
    const t = lines[i].trim();
    if (!t) continue;
    const q = /^>\s?(.*)$/.exec(t);
    if (q) {
      const start = i;
      const body = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        body.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      i--;
      let name2 = null;
      const sp2 = SPEAKER.exec(body[0] ?? "");
      if (sp2) {
        name2 = sp2[1].trim();
        body[0] = sp2[2] ?? "";
      }
      while (body.length && !body[0].trim()) body.shift();
      while (body.length && !body[body.length - 1].trim()) body.pop();
      out.push({ kind: "memo", name: name2 === "\uB098" ? null : name2, lines: body, line: start, end: i });
      continue;
    }
    const d = BRACKET.exec(t);
    if (d) {
      out.push({ kind: "date", text: d[1].trim(), line: i });
      continue;
    }
    const sp = SPEAKER.exec(t);
    const name = sp ? sp[1].trim() : null;
    const { text, time } = takeTime(sp ? sp[2] ?? "" : t);
    out.push({ kind: "msg", name: name === "\uB098" ? null : name, text, time, line: i });
  }
  return out;
}
var PHOTO_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;
var EMBED = /!\[\[([^\]|#]+)(?:[|#][^\]]*)?\]\]/y;
var MD_IMAGE = /!\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\s*\)/y;
function photoLinks(line) {
  const t = line.trim();
  if (!t.startsWith("!")) return null;
  const out = [];
  let i = 0;
  while (i < t.length) {
    if (/\s/.test(t[i])) {
      i++;
      continue;
    }
    EMBED.lastIndex = i;
    const e = EMBED.exec(t);
    if (e) {
      const link = e[1].trim();
      if (!PHOTO_EXT.test(link)) return null;
      out.push(link);
      i = EMBED.lastIndex;
      continue;
    }
    MD_IMAGE.lastIndex = i;
    const m = MD_IMAGE.exec(t);
    if (m) {
      let link = m[1].replace(/^<|>$/g, "").trim();
      const web = /^https?:\/\//i.test(link);
      if (!web) {
        try {
          link = decodeURI(link);
        } catch {
        }
        if (!PHOTO_EXT.test(link.split(/[?#]/)[0])) return null;
      }
      out.push(link);
      i = MD_IMAGE.lastIndex;
      continue;
    }
    return null;
  }
  return out.length ? out : null;
}
function splitPhotos(lines) {
  const out = [];
  for (const line of lines) {
    const links = photoLinks(line);
    const last = out[out.length - 1];
    if (links) {
      if (last?.kind === "photos") last.links.push(...links);
      else out.push({ kind: "photos", links: [...links] });
    } else if (last?.kind === "text") last.lines.push(line);
    else out.push({ kind: "text", lines: [line] });
  }
  return out;
}
var BLOCK_SKINS = [
  { id: "kakao", label: "\uCE74\uD1A1" },
  { id: "eta", label: "\uC5D0\uD0C0" },
  { id: "dc", label: "\uB514\uC528" },
  { id: "twitter", label: "\uD2B8\uC704\uD130" }
];
var SKINS = [...BLOCK_SKINS, { id: "memo", label: "\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5" }];
var TEMPLATES = {
  kakao: "[{\uB0A0\uC9DC}]\n\uC774\uB984: \uB0B4\uC6A9 ({\uC2DC\uAC04})\n\uB098: \uB0B4\uC6A9 ({\uC2DC\uAC04})",
  eta: "[\uC81C\uBAA9]\n\uBCF8\uBB38\n+ \uACF5\uAC10  \uB313\uAE00  \uC2A4\uD06C\uB7A9 \n-\n\uB313\uAE00\n+ \uACF5\uAC10 \n\u3134\uB300\uB313\uAE00\n\uB313\uAE00",
  dc: "[\uC81C\uBAA9]\n\uBCF8\uBB38\n+ \uCD94\uCC9C  \uBE44\uCD94  \uC870\uD68C \n-\n\uB313\uAE00\n\u3134\uB300\uB313\uAE00\n\uB313\uAE00",
  twitter: "[\uC774\uB984 @\uC544\uC774\uB514]\n\uBCF8\uBB38\n> [\uC774\uB984 @\uC544\uC774\uB514]\n> \uC778\uC6A9\uB0B4\uC6A9\n+ \uB313\uAE00  \uC778\uC6A9  \uC88B\uC544\uC694 \n-\n[\uC774\uB984 @\uC544\uC774\uB514]\n\uB313\uAE00\n+ \uC88B\uC544\uC694 ",
  memo: "[{\uB0A0\uC9DC}]\n\uB108: \uB0B4\uC6A9\n\uB0B4\uC6A9\n> \uBA54\uBAA8 \uB0B4\uC6A9"
};
var blockName = (s) => `mimic-${s}`;
var DAYS = ["\uC77C\uC694\uC77C", "\uC6D4\uC694\uC77C", "\uD654\uC694\uC77C", "\uC218\uC694\uC77C", "\uBAA9\uC694\uC77C", "\uAE08\uC694\uC77C", "\uD1A0\uC694\uC77C"];
function formatDate(d) {
  return `${d.getFullYear()}\uB144 ${d.getMonth() + 1}\uC6D4 ${d.getDate()}\uC77C ${DAYS[d.getDay()]}`;
}
function formatTime(d, clock) {
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  if (clock === "24") return `${String(h).padStart(2, "0")}:${m}`;
  return `${h < 12 ? "\uC624\uC804" : "\uC624\uD6C4"} ${h % 12 === 0 ? 12 : h % 12}:${m}`;
}
var pad = (n) => String(n).padStart(2, "0");
var EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
var EN_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
function formatDateEn(d) {
  return `${EN_DAYS[d.getDay()]}, ${EN_MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
function formatTimeEn(d, clock) {
  if (clock === "24") return formatTime(d, "24");
  const h = d.getHours();
  return `${h % 12 === 0 ? 12 : h % 12}:${pad(d.getMinutes())} ${h < 12 ? "AM" : "PM"}`;
}
var TEMPLATE_TOKENS = {
  \uB0A0\uC9DC: (d) => formatDate(d),
  \uC2DC\uAC04: (d, c) => formatTime(d, c),
  \uC694\uC77C: (d) => DAYS[d.getDay()],
  date: (d) => formatDateEn(d),
  time: (d, c) => formatTimeEn(d, c),
  day: (d) => EN_DAYS[d.getDay()],
  YYYY: (d) => String(d.getFullYear()),
  YY: (d) => String(d.getFullYear()).slice(-2),
  MM: (d) => pad(d.getMonth() + 1),
  M: (d) => String(d.getMonth() + 1),
  DD: (d) => pad(d.getDate()),
  D: (d) => String(d.getDate()),
  HH: (d) => pad(d.getHours()),
  H: (d) => String(d.getHours()),
  mm: (d) => pad(d.getMinutes())
};
function fillTemplate(t, now, clock) {
  return t.replace(/\{([^{}\s]{1,4})\}/g, (all, key) => key in TEMPLATE_TOKENS ? TEMPLATE_TOKENS[key](now, clock) : all);
}
function templateInsert(s, own, now, clock) {
  const body = fillTemplate(own.replace(/\s+$/, "") || TEMPLATES[s], now, clock);
  return s === "memo" ? body + "\n" : "```" + blockName(s) + "\n" + body + "\n```\n";
}
function findBlockLine(lines, name, source) {
  const want = source.replace(/\s+$/, "");
  let firstByName = null;
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s*(`{3,}|~{3,})\s*(\S+)\s*$/.exec(lines[i]);
    if (!m || m[2] !== name) continue;
    if (firstByName === null) firstByName = i;
    const body = [];
    for (let j = i + 1; j < lines.length; j++) {
      if (lines[j].trim().startsWith(m[1])) break;
      body.push(lines[j]);
    }
    if (body.join("\n").replace(/\s+$/, "") === want) return i;
  }
  return firstByName;
}

// src/themes.ts
var WIDTHS = ["", "500", "600", "800", "full"];
var SCALES = [70, 80, 90, 100, 110, 120, 130, 140, 150, 160];
function defaultLook(skin) {
  return {
    mode: "system",
    font: "",
    bg: "",
    transparent: false,
    css: "",
    avatar: "",
    bubble: skin === "memo" ? "round" : skin === "kakao" ? "fill" : "",
    mine: "",
    other: "",
    memo: "",
    rule: "",
    showOthers: false,
    width: "",
    scale: 100
  };
}
var STR = ["font", "bg", "css", "avatar", "bubble", "mine", "other", "memo", "rule", "width"];
function cleanLook(skin, raw) {
  const l = defaultLook(skin);
  if (!raw || typeof raw !== "object") return l;
  if (raw.mode === "light" || raw.mode === "dark" || raw.mode === "system") l.mode = raw.mode;
  for (const k of STR) if (typeof raw[k] === "string") l[k] = raw[k];
  if (typeof raw.transparent === "boolean") l.transparent = raw.transparent;
  if (typeof raw.showOthers === "boolean") l.showOthers = raw.showOthers;
  if (l.width !== "full" && !/^\d{2,4}$/.test(l.width)) l.width = "";
  if (typeof raw.scale === "number" && raw.scale >= 50 && raw.scale <= 200) l.scale = Math.round(raw.scale);
  const shapes = skin === "memo" ? ["round", "outline", "folded"] : skin === "kakao" ? ["fill", "outline"] : [""];
  if (!shapes.includes(l.bubble)) l.bubble = shapes[0];
  return l;
}
var noAt = (s) => s.trim().replace(/^@/, "");
var personId = (p) => noAt(p.handle ?? "") || noAt(p.name);
function cleanPeople(raw, skin) {
  if (!Array.isArray(raw)) return [];
  return raw.filter((p) => p && typeof p === "object").map((p) => {
    const out = { name: String(p.name ?? ""), image: String(p.image ?? ""), color: String(p.color ?? "") };
    if (skin === "twitter") {
      let handle = noAt(String(p.handle ?? ""));
      if (!handle && out.name.trim().startsWith("@")) {
        handle = noAt(out.name);
        out.name = "";
      }
      out.handle = handle;
    }
    return out;
  });
}
function themeLabel(t, list = []) {
  const twin = list.some((x) => x !== t && x.name === t.name);
  if (!twin) return t.name;
  return t.file ? `${t.name} (${t.file.replace(/^.*\//, "").replace(/\.json$/i, "")})` : `${t.name} (\uB0B4 \uD14C\uB9C8)`;
}
var THEME_MARK = "mimic-theme";
var BUNDLE_PARTS = [
  { id: "looks", label: "\uAC89\uBAA8\uC591 (\uD14C\uB9C8)" },
  { id: "fonts", label: "\uAE00\uAF34 \uD30C\uC77C" },
  { id: "people", label: "\uC0AC\uB78C \uBAA9\uB85D" },
  { id: "templates", label: "\uB0B4 \uD2C0" },
  { id: "clocks", label: "\uC2DC\uAC04 \uD615\uC2DD" },
  { id: "memoScope", label: "\uBA54\uBAA8\uC7A5 \uC801\uC6A9\uD560 \uACF3" }
];
function emptyBundle(name = "") {
  return { name, looks: {}, people: {}, templates: {}, clocks: {}, memoScope: null, fonts: {} };
}
function bundleParts(b) {
  const has = {
    looks: Object.keys(b.looks).length > 0,
    fonts: Object.keys(b.fonts).length > 0,
    people: Object.values(b.people).some((l) => l && l.length),
    templates: Object.keys(b.templates).length > 0,
    clocks: Object.keys(b.clocks).length > 0,
    memoScope: !!b.memoScope?.length
  };
  return BUNDLE_PARTS.map((p) => p.id).filter((id) => has[id]);
}
function bundleText(b) {
  const o = { type: THEME_MARK, version: 2, name: b.name, skins: b.looks };
  if (Object.keys(b.people).length) o.people = b.people;
  if (Object.keys(b.templates).length) o.templates = b.templates;
  if (Object.keys(b.clocks).length) o.clocks = b.clocks;
  if (b.memoScope?.length) o.memoScope = b.memoScope;
  if (Object.keys(b.fonts).length) o.fonts = b.fonts;
  return JSON.stringify(o, null, 2);
}
function parseJsonc(text) {
  let out = "";
  let i = 0;
  const n = text.length;
  while (i < n) {
    const ch = text[i];
    if (ch === '"') {
      let j = i + 1;
      while (j < n && text[j] !== '"') j += text[j] === "\\" ? 2 : 1;
      out += text.slice(i, j + 1);
      i = j + 1;
    } else if (ch === "/" && text[i + 1] === "/") {
      while (i < n && text[i] !== "\n") i++;
    } else if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end < 0 ? n : end + 2;
    } else {
      out += ch;
      i++;
    }
  }
  let clean = "";
  for (let k = 0; k < out.length; k++) {
    const ch = out[k];
    if (ch === '"') {
      let j = k + 1;
      while (j < out.length && out[j] !== '"') j += out[j] === "\\" ? 2 : 1;
      clean += out.slice(k, j + 1);
      k = j;
    } else if (ch === ",") {
      let j = k + 1;
      while (j < out.length && /\s/.test(out[j])) j++;
      if (out[j] !== "}" && out[j] !== "]") clean += ch;
    } else clean += ch;
  }
  return JSON.parse(clean.replace(/^\uFEFF/, ""));
}
function readBundle(text, fileName, skins) {
  let o;
  try {
    o = parseJsonc(text);
  } catch {
    return null;
  }
  if (!o || o.type !== THEME_MARK) return null;
  const b = emptyBundle(typeof o.name === "string" && o.name.trim() ? o.name.trim() : fileName.replace(/^.*\//, "").replace(/\.json$/i, ""));
  const obj = (x) => x && typeof x === "object" ? x : {};
  for (const s of skins) {
    if (obj(o.skins)[s]) b.looks[s] = cleanLook(s, o.skins[s]);
    const ppl = cleanPeople(obj(o.people)[s], s).filter((p) => personId(p));
    if (ppl.length) b.people[s] = ppl;
    if (typeof obj(o.templates)[s] === "string") b.templates[s] = o.templates[s];
    const c = obj(o.clocks)[s];
    if (c === "12" || c === "24") b.clocks[s] = c;
  }
  if (Array.isArray(o.memoScope)) {
    const list = o.memoScope.filter((x) => typeof x === "string" && x.trim());
    if (list.length) b.memoScope = list;
  }
  const used = new Set(Object.values(b.looks).map((l) => l.font));
  for (const [key, f] of Object.entries(obj(o.fonts))) {
    const font = f;
    if (!used.has(key) || !font || typeof font.data !== "string" || !decodeFontUrl(font.data)) continue;
    b.fonts[key] = { name: typeof font.name === "string" && font.name.trim() ? font.name.trim() : key.replace(/^(file|name):/, "").replace(/^.*\//, "").replace(FONT_EXT, ""), data: font.data };
  }
  return bundleParts(b).length ? b : null;
}
function readThemeFile(text, fileName, skins, id) {
  const b = readBundle(text, fileName, skins);
  if (!b || !Object.keys(b.looks).length) return null;
  const t = { id, name: b.name, file: fileName, skins: b.looks };
  if (Object.keys(b.people).length) t.people = b.people;
  return t;
}
function decodeDataUrl(url) {
  const m = /^data:image\/([a-z0-9.+-]+);base64,(.*)$/i.exec(url.trim());
  if (!m) return null;
  const sub = m[1].toLowerCase();
  const ext = sub === "jpeg" ? "jpg" : sub === "svg+xml" ? "svg" : sub;
  if (!/^[a-z0-9]+$/.test(ext)) return null;
  try {
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return { ext, bytes };
  } catch {
    return null;
  }
}
var IMAGE_EXT = /\.(png|jpe?g|gif|webp|svg|bmp|avif)$/i;
function fontKind(bytes) {
  const head = String.fromCharCode(...bytes.subarray(0, 4));
  if (head === "wOF2") return "woff2";
  if (head === "wOFF") return "woff";
  if (head === "OTTO") return "otf";
  if (head === "\0\0\0" || head === "true") return "ttf";
  return null;
}
function bytesToBase64(bytes) {
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return btoa(bin);
}
function fontDataUrl(bytes) {
  const kind = fontKind(bytes);
  return kind ? `data:font/${kind};base64,${bytesToBase64(bytes)}` : null;
}
function base64Bytes(url) {
  const m = /^data:[^,;]*(?:;[^,;]*)*;base64,([A-Za-z0-9+/=\s]*)$/i.exec(url.trim());
  if (!m) return null;
  try {
    const bin = atob(m[1].replace(/\s+/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  } catch {
    return null;
  }
}
function snippetFonts(css, file) {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const byFamily = /* @__PURE__ */ new Map();
  for (const m of body.matchAll(/@font-face\s*\{([^{}]*)\}/gi)) {
    const block = m[1];
    const fam = /font-family\s*:\s*(?:"([^"]+)"|'([^']+)'|([^;]+))/i.exec(block);
    const family = (fam?.[1] ?? fam?.[2] ?? fam?.[3] ?? "").trim();
    if (!family) continue;
    const weight = /font-weight\s*:\s*([^;]+)/i.exec(block)?.[1].trim().toLowerCase() ?? "normal";
    const style = /font-style\s*:\s*([^;]+)/i.exec(block)?.[1].trim().toLowerCase() ?? "normal";
    const regular = (weight === "normal" || weight === "400" || /^\d+\s+\d+$/.test(weight)) && style === "normal";
    let data = null;
    let remote = false;
    const src = block;
    for (const u of src.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/gi)) {
      const url = (u[1] ?? u[2] ?? u[3] ?? "").trim();
      if (/^data:/i.test(url)) {
        const bytes = base64Bytes(url);
        const url2 = bytes ? fontDataUrl(bytes) : null;
        if (url2) {
          data = url2;
          break;
        }
      } else if (url) remote = true;
    }
    if (/local\(/i.test(src)) remote = true;
    if (!data && !remote) continue;
    const font = { family, file, data, remote: !data && remote };
    const old = byFamily.get(family);
    if (!old || !old.regular && regular || !old.font.data && data && old.regular === regular) byFamily.set(family, { font, regular });
  }
  return [...byFamily.values()].map((x) => x.font);
}
function decodeFontUrl(url) {
  const m = /^data:font\/(ttf|otf|woff2?);base64,([A-Za-z0-9+/=]*)$/.exec(url.trim());
  if (!m) return null;
  try {
    const bin = atob(m[2]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const kind = fontKind(bytes);
    return kind ? { ext: kind, bytes } : null;
  } catch {
    return null;
  }
}
function safeName(name, fallback) {
  return name.replace(/[\\/:*?"<>|#^[\]]/g, "").trim() || fallback;
}
var MIMIC_GOTHIC = `"Apple SD Gothic Neo", "Pretendard", "Noto Sans KR", "Noto Sans CJK KR", "Malgun Gothic", sans-serif`;
function fileFamily(path) {
  let h = 2166136261;
  for (const ch of path) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return `mimic-f-${h.toString(36)}`;
}
var quote = (name) => `"${name.replace(/["\\\n;{}]/g, "")}"`;
function fontCss(font) {
  if (!font) return "";
  if (font === "@mimic") return MIMIC_GOTHIC;
  if (font.startsWith("file:")) return `"${fileFamily(font.slice(5))}", var(--font-text, sans-serif)`;
  if (font.startsWith("name:")) return `${quote(font.slice(5))}, var(--font-text, sans-serif)`;
  return "";
}
var FONT_EXT = /\.(ttf|otf|woff2?)$/i;
function scopeCss(skin, css) {
  const body = css.replace(/<\/?style/gi, "");
  if (!body.trim()) return "";
  let depth = 0;
  for (const ch of body.replace(/\/\*[\s\S]*?\*\//g, "").replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/g, "")) {
    if (ch === "{") depth++;
    else if (ch === "}" && --depth < 0) return null;
  }
  if (depth !== 0 || /@import/i.test(body)) return null;
  return `.mimic-block.mimic-block-${skin} {
${body}
}`;
}

// src/people.ts
var PEOPLE_FOLDER = "mimic-people";
var PEOPLE_MARK = "mimic-people";
var DEFAULT_GROUP = "\uAE30\uBCF8";
var PEOPLE_SKINS = ["kakao", "eta", "twitter", "memo"];
var personKey = (name) => name.trim().replace(/^@/, "");
function groupPath(name) {
  return `${PEOPLE_FOLDER}/${name}.json`;
}
function isPeoplePath(path) {
  return path.startsWith(PEOPLE_FOLDER + "/") && /\.json$/i.test(path) && !path.slice(PEOPLE_FOLDER.length + 1).includes("/");
}
function readGroupText(text, path) {
  let o;
  try {
    o = JSON.parse(text);
  } catch {
    return null;
  }
  if (!o || o.type !== PEOPLE_MARK) return null;
  const people2 = {};
  for (const s of PEOPLE_SKINS) {
    const list = cleanPeople(o.people?.[s], s);
    if (list.length) people2[s] = list;
  }
  return { name: path.replace(/^.*\//, "").replace(/\.json$/i, ""), path, people: people2 };
}
function groupText(g) {
  const people2 = {};
  for (const s of PEOPLE_SKINS) if (g.people[s]?.length) people2[s] = g.people[s];
  return JSON.stringify({ type: PEOPLE_MARK, version: 1, people: people2 }, null, "	");
}
var groupOrder = (a, b) => a.name.localeCompare(b.name, "ko", { numeric: true });
var PeopleStore = class {
  constructor(io) {
    this.io = io;
    this.groups = [];
    /** 경로마다 마지막으로 읽거나 쓴 글자. 내가 쓴 파일이 바뀌었다는 알림은 이걸로 걸러 냄 */
    this.known = /* @__PURE__ */ new Map();
    this.queue = Promise.resolve();
  }
  async load() {
    const groups = [];
    this.known.clear();
    for (const f of await this.io.list()) {
      const g = readGroupText(f.text, f.path);
      if (!g) continue;
      groups.push(g);
      this.known.set(f.path, f.text);
    }
    this.groups = groups.sort(groupOrder);
  }
  /** 파일이 바뀌었다는 알림: 내가 쓴 그대로면 무시, 아니면(다른 기기·직접 고침) 다시 읽고 true */
  async changed(path, text) {
    if (text !== null && this.known.get(path) === text) return false;
    if (text === null && !this.known.has(path)) return false;
    await this.load();
    return true;
  }
  /** 이 탭에서 쓰는 사람 전부 (같은 이름은 앞 그룹 것만) */
  list(skin) {
    const seen = /* @__PURE__ */ new Set();
    const out = [];
    for (const g of this.groups) {
      for (const p of g.people[skin] ?? []) {
        const k = personId(p);
        if (!k || seen.has(k)) continue;
        seen.add(k);
        out.push(p);
      }
    }
    return out;
  }
  /** 이름이나 아이디로 찾기 (트위터는 아이디가 먼저) */
  find(skin, name) {
    const want = personKey(name);
    if (!want) return void 0;
    const list = this.list(skin);
    return list.find((p) => personKey(p.handle ?? "") === want) ?? list.find((p) => personKey(p.name) === want);
  }
  /** 앞 그룹에 같은 이름이 있어서 이 사람은 안 쓰이는지 */
  shadowed(skin, g, p) {
    const k = personId(p);
    if (!k) return null;
    for (const x of this.groups) {
      if (x === g) return null;
      if (x.people[skin]?.some((q) => personId(q) === k)) return x;
    }
    return null;
  }
  group(name) {
    return this.groups.find((g) => g.name === name);
  }
  /** 그룹 파일에 지금 내용 쓰기 (차례대로) */
  save(g) {
    const text = groupText(g);
    const run = async () => {
      if (this.known.get(g.path) === text) return;
      this.known.set(g.path, text);
      await this.io.write(g.path, text);
    };
    this.queue = this.queue.then(run, run);
    return this.queue;
  }
  /** 새 그룹 (이름이 겹치면 번호) */
  async addGroup(name) {
    const base = safeGroupName(name);
    let n = base;
    for (let i = 2; this.group(n) || this.io.exists(groupPath(n)); i++) n = `${base} ${i}`;
    const g = { name: n, path: groupPath(n), people: {} };
    this.groups.push(g);
    this.groups.sort(groupOrder);
    await this.save(g);
    return g;
  }
  /** 이름 그대로 찾고, 없으면 만듦 */
  async ensureGroup(name) {
    return this.group(safeGroupName(name)) ?? this.addGroup(name);
  }
  async renameGroup(g, name) {
    const n = safeGroupName(name);
    if (n === g.name) return true;
    if (this.group(n) || this.io.exists(groupPath(n))) return false;
    await this.queue;
    const from = g.path;
    g.name = n;
    g.path = groupPath(n);
    const text = this.known.get(from);
    this.known.delete(from);
    if (text !== void 0) this.known.set(g.path, text);
    this.groups.sort(groupOrder);
    await this.io.rename(from, g.path);
    return true;
  }
  async removeGroup(g) {
    await this.queue;
    this.groups = this.groups.filter((x) => x !== g);
    this.known.delete(g.path);
    await this.io.remove(g.path);
  }
  /**
   * 사람 들이기: 어느 그룹에든 같은 이름이 있으면 그 자리에서 바꾸고, 없던 사람은 into 그룹 끝에 붙임
   * (into 그룹이 없으면 만듦)
   */
  async merge(skin, add, into) {
    var _a;
    const touched = /* @__PURE__ */ new Set();
    for (const p of add) {
      const k = personId(p);
      if (!k) continue;
      let done = false;
      for (const g2 of this.groups) {
        const list = g2.people[skin];
        const i = list?.findIndex((q) => personId(q) === k) ?? -1;
        if (i >= 0) {
          list[i] = { ...p };
          touched.add(g2);
          done = true;
          break;
        }
      }
      if (done) continue;
      const g = await this.ensureGroup(into);
      ((_a = g.people)[skin] ?? (_a[skin] = [])).push({ ...p });
      touched.add(g);
    }
    for (const g of touched) await this.save(g);
  }
};
function safeGroupName(name) {
  return name.replace(/[\\/:*?"<>|#^[\]]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || DEFAULT_GROUP;
}

// src/guide.ts
var GUIDE_NAME = "\uBBF8\uBBF9 \uC0AC\uC6A9\uBC95";
var fence = (lang, body) => "```" + lang + "\n" + body + "\n```";
function guideText() {
  return [
    "# \uBBF8\uBBF9 \uC0AC\uC6A9\uBC95",
    "",
    "> [!info] \uC774 \uB178\uD2B8 \uB2E4\uC2DC \uC5F4\uAE30",
    "> \uBA85\uB839 \uD314\uB808\uD2B8(Ctrl/Cmd + P)\uC5D0\uC11C `Mimic: \uC0AC\uC6A9\uBC95 \uB178\uD2B8 \uB9CC\uB4E4\uAE30`\uB97C \uACE0\uB974\uBA74 \uC774 \uB178\uD2B8\uB97C \uB9CC\uB4E4\uACE0 \uC5FD\uB2C8\uB2E4. \uC124\uC815\uC758 \uC804\uCCB4 \uD0ED \uB9E8 \uC544\uB798 `\uC0AC\uC6A9\uBC95 \uB178\uD2B8 \uB9CC\uB4E4\uAE30` \uBC84\uD2BC\uB3C4 \uAC19\uC2B5\uB2C8\uB2E4.",
    "",
    "\uCF54\uB4DC\uBE14\uB85D\uC5D0 \uC815\uD574\uC9C4 \uBAA8\uC591\uB300\uB85C \uAE00\uC744 \uC4F0\uBA74, \uC77D\uAE30 \uBAA8\uB4DC\uC5D0\uC11C \uCE74\uD1A1\xB7\uC5D0\uD0C0\xB7\uB514\uC528\xB7\uD2B8\uC704\uD130 \uD654\uBA74\uCC98\uB7FC \uBC14\uB01D\uB2C8\uB2E4.",
    "\uC774 \uB178\uD2B8\uB97C \uC77D\uAE30 \uBAA8\uB4DC\uB85C \uBCF4\uBA74 \uC544\uB798 \uC608\uC2DC\uB4E4\uC774 \uC9E4\uB85C \uBCF4\uC785\uB2C8\uB2E4. \uD3B8\uC9D1 \uBAA8\uB4DC\uC5D0\uC11C\uB294 \uC801\uC740 \uAE00\uC790 \uADF8\uB300\uB85C \uBCF4\uC785\uB2C8\uB2E4.",
    "",
    "> [!tip] \uD2C0 \uB123\uAE30",
    "> \uBA85\uB839 \uD314\uB808\uD2B8(Ctrl/Cmd + P)\uC5D0\uC11C `\uCE74\uD1A1 \uD2C0 \uB123\uAE30`\uCC98\uB7FC \uD615\uC2DD \uC774\uB984\uC744 \uCC3E\uC73C\uBA74 \uAE30\uBCF8 \uD2C0\uC774 \uCEE4\uC11C \uC790\uB9AC\uC5D0 \uB4E4\uC5B4\uAC11\uB2C8\uB2E4.",
    "",
    "## \uCE74\uD1A1",
    "",
    "- `[\uB0A0\uC9DC]` \uB300\uAD04\uD638 \uC904\uC740 \uB0A0\uC9DC \uAD6C\uBD84\uC120\uC785\uB2C8\uB2E4.",
    "- `\uC774\uB984: \uB0B4\uC6A9`\uC740 \uADF8 \uC0AC\uB78C\uC758 \uB9D0, `\uB098: \uB0B4\uC6A9`\uC740 \uB0B4 \uB9D0(\uC624\uB978\uCABD)\uC785\uB2C8\uB2E4. \uC30D\uC810 \uB4A4\uC5D0 \uD55C \uCE78 \uB744\uC6CC\uC57C \uD569\uB2C8\uB2E4.",
    "- \uC774\uB984 \uC5C6\uC774 \uC774\uC5B4 \uC4F4 \uC904\uC740 \uBC14\uB85C \uC704 \uC0AC\uB78C\uC758 \uB2E4\uC74C \uB9D0\uD48D\uC120\uC785\uB2C8\uB2E4.",
    "- \uB05D\uC5D0 `(\uC624\uD6C4 3:12)`\uCC98\uB7FC \uAD04\uD638\uB85C \uC2DC\uAC04\uC744 \uBD99\uC785\uB2C8\uB2E4. \uAC19\uC740 \uBD84\uC5D0 \uBCF4\uB0B8 \uB9D0\uC740 \uB9C8\uC9C0\uB9C9 \uAC83\uC5D0\uB9CC \uC2DC\uAC04\uC774 \uBCF4\uC785\uB2C8\uB2E4.",
    "- \uC774\uB984 \uBC14\uB85C \uB4A4\uC5D0 `\uB098(1): \uB0B4\uC6A9`\uCC98\uB7FC \uAD04\uD638\uB85C \uC22B\uC790\uB97C \uBD99\uC774\uBA74 \uADF8 \uB9D0\uD48D\uC120 \uC606\uC5D0 \uC548 \uC77D\uC74C \uC22B\uC790\uAC00 \uB178\uB797\uAC8C \uBCF4\uC785\uB2C8\uB2E4. \uC2DC\uAC04\uC774 \uC5C6\uC5B4\uB3C4 \uBCF4\uC774\uACE0, \uB2E8\uD1A1\uBC29\uC774\uBA74 `\uBBFC\uC9C0(3):`\uCC98\uB7FC \uC22B\uC790\uB9CC \uBC14\uAFC9\uB2C8\uB2E4. \uC22B\uC790\uB294 \uC801\uC740 \uADF8\uB300\uB85C \uBCF4\uC774\uBA70 \uC800\uC808\uB85C \uC904\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    "- \uC548 \uC77D\uC74C \uC22B\uC790\uB294 \uC30D\uC810 \uC55E\uC5D0\uC11C\uB9CC \uC77D\uC2B5\uB2C8\uB2E4. `\uB098: 1\uBC88 (1)`\uCC98\uB7FC \uB0B4\uC6A9 \uB05D\uC5D0 \uC4F4 \uAD04\uD638 \uC22B\uC790\uB294 \uB0B4\uC6A9 \uADF8\uB300\uB85C \uB0A8\uC2B5\uB2C8\uB2E4.",
    "- \uB0A0\uC9DC \uC904 \uBC14\uB85C \uC544\uB798, \uB9D0\uD48D\uC120\uC774 \uB098\uC624\uAE30 \uC804\uC5D0 \uC774\uB984 \uC5C6\uC774 \uC4F4 \uC904\uC740 \uAC00\uC6B4\uB370 \uC548\uB0B4 \uBB38\uAD6C\uAC00 \uB429\uB2C8\uB2E4.",
    "- \uC0AC\uC9C4 \uB9C1\uD06C\uB9CC \uC4F4 \uC904(`![[\uC0AC\uC9C4.png]]`, `![](\uC0AC\uC9C4.png)`)\uC740 \uB9D0\uD48D\uC120 \uC5C6\uC774 \uC0AC\uC9C4\uC73C\uB85C \uBCF4\uC785\uB2C8\uB2E4. \uBE48 \uC904 \uC5C6\uC774 \uC774\uC5B4\uC11C \uC4F4 \uC0AC\uC9C4 \uC904\uC740 \uD55C \uB369\uC5B4\uB9AC\uAC00 \uB418\uACE0, \uBE48 \uC904\uC744 \uB450\uBA74 \uB2E4\uB978 \uB369\uC5B4\uB9AC\uAC00 \uB429\uB2C8\uB2E4. \uD788\uB4DC\uB77C \uD50C\uB7EC\uADF8\uC778\uC744 \uCF1C \uB450\uBA74 \uB369\uC5B4\uB9AC\uAC00 \uCF5C\uB77C\uC8FC\uB098 \uD55C \uC7A5\uC529 \uBCF4\uAE30\uB85C \uBCF4\uC785\uB2C8\uB2E4. \uC5D0\uD0C0\xB7\uB514\uC528\xB7\uD2B8\uC704\uD130\xB7\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5\uB3C4 \uAC19\uC2B5\uB2C8\uB2E4. \uC544\uB798 `\uC0AC\uC9C4 \uB123\uAE30\xB7\uAC00\uC838\uC624\uAE30`\uB3C4 \uBCF4\uC138\uC694.",
    "",
    fence("mimic-kakao", [
      "[2026\uB144 12\uC6D4 8\uC77C \uD654\uC694\uC77C]",
      "\uB3C4\uC724\uB2D8\uC774 \uB4E4\uC5B4\uC654\uC2B5\uB2C8\uB2E4.",
      "\uBBFC\uC9C0: \uC624\uB298 \uC800\uB141 \uBB50 \uBA39\uC744\uB798? (\uC624\uD6C4 3:12)",
      "\uB5A1\uBCF6\uC774 \uC5B4\uB54C (\uC624\uD6C4 3:12)",
      "\uB098: \uC88B\uC544 (\uC624\uD6C4 3:13)",
      "\uB3C4\uC724: \uB098\uB3C4 \uAC08\uB798 (\uC624\uD6C4 3:15)",
      "\uB098(1): 6\uC2DC\uC5D0 \uBCF4\uC790"
    ].join("\n")),
    "",
    "## \uC5D0\uD0C0",
    "",
    "- \uCCAB \uC904 `[\uC81C\uBAA9]`, \uADF8 \uC544\uB798\uAC00 \uBCF8\uBB38\uC785\uB2C8\uB2E4.",
    "- `+`\uB85C \uC2DC\uC791\uD558\uB294 \uC904\uC740 \uC22B\uC790 \uC904\uC785\uB2C8\uB2E4. `+ \uACF5\uAC10 12 \uB313\uAE00 3 \uC2A4\uD06C\uB7A9 1`\uCC98\uB7FC \uB0B1\uB9D0\uACFC \uC22B\uC790\uB97C \uBC88\uAC08\uC544 \uC501\uB2C8\uB2E4. \uC22B\uC790\uB97C \uBE44\uC6B4 \uCE78\uC740 \uC548 \uBCF4\uC785\uB2C8\uB2E4.",
    "- `-` \uD55C \uC904 \uC544\uB798\uBD80\uD130 \uB313\uAE00\uC785\uB2C8\uB2E4. `\u3134`\uC73C\uB85C \uC2DC\uC791\uD558\uBA74 \uB300\uB313\uAE00, `\uAE00\uC4F4\uC774:`\uB85C \uC2DC\uC791\uD558\uBA74 \uAE00\uC4F4\uC774 \uB313\uAE00\uC785\uB2C8\uB2E4.",
    "- \uB313\uAE00 \uBC14\uB85C \uC544\uB798 `+` \uC904\uC740 \uADF8 \uB313\uAE00\uC758 \uC22B\uC790\uC785\uB2C8\uB2E4.",
    "- \uC0AC\uC9C4\uB9CC \uC788\uB294 \uB313\uAE00 \uBC14\uB85C \uC544\uB798\uC5D0 \uBE48 \uC904 \uC5C6\uC774 \uC0AC\uC9C4 \uC904\uC744 \uB354 \uC4F0\uBA74 \uAC19\uC740 \uB313\uAE00\uC758 \uC0AC\uC9C4 \uB369\uC5B4\uB9AC\uAC00 \uB429\uB2C8\uB2E4. \uAE00 \uB313\uAE00 \uC544\uB798 \uC0AC\uC9C4 \uC904\uC740 \uB2E4\uB978 \uB313\uAE00\uC785\uB2C8\uB2E4. \uB514\uC528\uB3C4 \uAC19\uC2B5\uB2C8\uB2E4.",
    "",
    fence("mimic-eta", [
      "[\uB3C4\uC11C\uAD00 4\uCE35 \uC790\uB9AC \uC788\uB098\uC694]",
      "\uC2DC\uD5D8 \uAE30\uAC04\uC774\uB77C \uC790\uB9AC\uAC00 \uC5C6\uB124\uC694",
      "+ \uACF5\uAC10 12 \uB313\uAE00 3 \uC2A4\uD06C\uB7A9 1",
      "-",
      "3\uCE35 \uCC3D\uAC00 \uC790\uB9AC \uBE44\uC5C8\uC5B4\uC694",
      "+ \uACF5\uAC10 4",
      "\u3134\uAE00\uC4F4\uC774: \uAC10\uC0AC\uD569\uB2C8\uB2E4!",
      "\uC800\uB3C4 \uCC3E\uB294 \uC911"
    ].join("\n")),
    "",
    "## \uB514\uC528",
    "",
    "\uC5D0\uD0C0\uC640 \uAC19\uC740 \uBC29\uC2DD\uC785\uB2C8\uB2E4. \uC22B\uC790 \uC904\uC5D0\uB294 `\uCD94\uCC9C`, `\uBE44\uCD94`, `\uC870\uD68C`\uB97C \uC501\uB2C8\uB2E4.",
    "",
    fence("mimic-dc", [
      "[\uC624\uB298 \uD559\uC2DD \uD6C4\uAE30]",
      "\uB3C8\uAC00\uC2A4\uAC00 \uC0DD\uAC01\uBCF4\uB2E4 \uB450\uAEBC\uC6E0\uC74C",
      "+ \uCD94\uCC9C 25 \uBE44\uCD94 2 \uC870\uD68C 1532",
      "-",
      "\u3139\u3147 \uB9DB\uC788\uB354\uB77C",
      "\u3134\uB0B4\uC77C\uB3C4 \uB098\uC624\uB098",
      "\uC0AC\uC9C4 \uC5C6\uC73C\uBA74 \uBB34\uD6A8"
    ].join("\n")),
    "",
    "## \uD2B8\uC704\uD130",
    "",
    "- `[\uC774\uB984 @\uC544\uC774\uB514]` \uC904\uC774 \uAE00\uC4F4\uC774\uC785\uB2C8\uB2E4. `[@\uC544\uC774\uB514]`\uB098 `[\uC774\uB984]`\uB9CC \uC368\uB3C4 \uB429\uB2C8\uB2E4. \uC124\uC815\uC758 \uC0AC\uB78C \uBAA9\uB85D\uC5D0 \uC774\uB984\uACFC \uC544\uC774\uB514\uB97C \uAC19\uC774 \uB4F1\uB85D\uD574 \uB450\uBA74 \uBE60\uC9C4 \uCABD\uC774 \uCC44\uC6CC\uC9D1\uB2C8\uB2E4(\uC778\uC6A9 \uC0C1\uC790\uB3C4 \uAC19\uC2B5\uB2C8\uB2E4).",
    "- `>`\uB85C \uC2DC\uC791\uD558\uB294 \uC904\uC740 \uC778\uC6A9 \uC0C1\uC790\uC785\uB2C8\uB2E4. \uCCAB \uC904\uC5D0 `> [\uC774\uB984 @\uC544\uC774\uB514]`\uB97C \uC4F0\uBA74 \uC778\uC6A9\uD55C \uC0AC\uB78C\uC774 \uB429\uB2C8\uB2E4.",
    "- \uC22B\uC790 \uC904\uC5D0\uB294 `\uB313\uAE00`, `\uB9AC\uD2B8\uC717`, `\uC778\uC6A9`, `\uC88B\uC544\uC694`, `\uBD81\uB9C8\uD06C` \uB4F1\uC744 \uC501\uB2C8\uB2E4.",
    "- `-` \uD55C \uC904 \uC544\uB798\uBD80\uD130\uB294 \uB2F5\uAE00\uC774\uACE0, \uB2F5\uAE00\uB9C8\uB2E4 `[\uC774\uB984 @\uC544\uC774\uB514]`\uB85C \uC2DC\uC791\uD569\uB2C8\uB2E4.",
    "",
    fence("mimic-twitter", [
      "[\uBBFC\uC9C0 @minji]",
      "\uC624\uB298 \uD559\uC2DD \uC2E4\uD654\uB0D0",
      "> [\uD559\uC0DD\uC2DD\uB2F9 @school_cafe]",
      "> \uC624\uB298\uC758 \uBA54\uB274: \uC218\uC81C \uB3C8\uAC00\uC2A4",
      "+ \uB313\uAE00 3 \uB9AC\uD2B8\uC717 12 \uC88B\uC544\uC694 240",
      "-",
      "[\uB3C4\uC724 @doyun]",
      "\uB098 \uC9C0\uAE08 \uC904 \uC11C\uB294 \uC911",
      "+ \uC88B\uC544\uC694 8"
    ].join("\n")),
    "",
    "## \uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5",
    "",
    "\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5\uC740 \uCF54\uB4DC\uBE14\uB85D \uC5C6\uC774 \uB178\uD2B8 \uC804\uCCB4\uB97C \uBC14\uAFC9\uB2C8\uB2E4. \uC124\uC815\uC758 \uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5 \uD0ED\uC5D0\uC11C `\uC801\uC6A9\uD560 \uACF3`\uC5D0 \uD3F4\uB354\uB098 \uB178\uD2B8\uB97C \uACE0\uB974\uBA74, \uADF8 \uC548\uC758 \uB178\uD2B8\uAC00 \uC77D\uAE30 \uBAA8\uB4DC\uC5D0\uC11C \uBA54\uBAA8\uC7A5\uCC98\uB7FC \uBCF4\uC785\uB2C8\uB2E4.",
    "",
    "- `[\uB0A0\uC9DC]`\uB294 \uB0A0\uC9DC, `\uC774\uB984: \uB0B4\uC6A9`\uC740 \uADF8 \uC0AC\uB78C, \uADF8\uB0E5 \uC4F4 \uC904\uC740 \uB0B4 \uB9D0\uC785\uB2C8\uB2E4.",
    "- `>`\uB85C \uC774\uC5B4\uC9C0\uB294 \uC904\uC740 \uBA54\uBAA8 \uC0C1\uC790 \uD558\uB098\uC785\uB2C8\uB2E4. \uCCAB \uC904\uC744 `> \uC774\uB984: \u2026`\uC73C\uB85C \uC4F0\uBA74 \uADF8 \uC0AC\uB78C\uC774 \uBCF4\uB0B8 \uBA54\uBAA8\uC785\uB2C8\uB2E4.",
    "",
    fence("text", [
      "[2026\uB144 12\uC6D4 8\uC77C \uD654\uC694\uC77C]",
      "\uBBFC\uC9C0: \uB0B4\uC77C \uC6B0\uC0B0 \uCC59\uACA8",
      "\uC54C\uACA0\uC5B4",
      "> \uBBFC\uC9C0: \uC7A5 \uBCFC \uAC83",
      "> \uC6B0\uC720, \uB2EC\uAC40"
    ].join("\n")),
    "",
    "## \uC0AC\uC9C4 \uB123\uAE30\xB7\uAC00\uC838\uC624\uAE30",
    "",
    "- \uBA85\uB839 \uD314\uB808\uD2B8\uC758 `Mimic: \uC0AC\uC9C4 \uB123\uAE30`\uB294 \uBCFC\uD2B8\uC758 \uC0AC\uC9C4\uC744 \uC791\uC740 \uADF8\uB9BC\uC73C\uB85C \uCD5C\uADFC \uAC83\uBD80\uD130 \uBCF4\uC5EC \uC90D\uB2C8\uB2E4. \uC704 \uCE78\uC5D0\uC11C \uD30C\uC77C \uC774\uB984\uC73C\uB85C \uCC3E\uAC70\uB098 \uD3F4\uB354\uB85C \uC881\uD799\uB2C8\uB2E4.",
    "- \uC0AC\uC9C4\uC744 \uB204\uB974\uB294 \uC21C\uC11C\uB300\uB85C 1, 2, 3 \uBC88\uD638\uAC00 \uBD99\uACE0, \uB2E4\uC2DC \uB204\uB974\uBA74 \uBE60\uC9D1\uB2C8\uB2E4. `\uB123\uAE30`\uB97C \uB204\uB974\uBA74 \uCEE4\uC11C \uC790\uB9AC\uC5D0 \uADF8 \uC21C\uC11C\uB300\uB85C \uC0AC\uC9C4 \uC904\uC774 \uB4E4\uC5B4\uAC00\uC11C \uD55C \uB369\uC5B4\uB9AC\uAC00 \uB429\uB2C8\uB2E4. \uB9C1\uD06C \uBAA8\uC591\uC740 \uC635\uC2DC\uB514\uC5B8\uC758 \uB9C1\uD06C \uC124\uC815\uC744 \uB530\uB985\uB2C8\uB2E4.",
    "- \uC124\uC815 \uC804\uCCB4 \uD0ED\uC5D0\uC11C `\uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354`\uB97C \uC815\uD558\uACE0 `\uAC00\uC838\uC624\uAE30`(\uB610\uB294 \uBA85\uB839 `Mimic: \uC0AC\uC9C4 \uAC00\uC838\uC624\uAE30`)\uB97C \uB204\uB974\uBA74 \uAE30\uAE30 \uC0AC\uC9C4\uC744 \uC5EC\uB7EC \uC7A5 \uD55C \uBC88\uC5D0 \uACE8\uB77C \uADF8 \uD3F4\uB354\uC5D0 \uB123\uC2B5\uB2C8\uB2E4. \uD3F0\uC5D0\uC11C\uB294 \uC0AC\uC9C4\uB9CC \uACE0\uB974\uB294 \uCC3D\uC774 \uB5A0\uC11C \uBCF4\uD1B5 \uAC24\uB7EC\uB9AC\uAC00 \uC5F4\uB9BD\uB2C8\uB2E4.",
    "- \uAC00\uC838\uC628 \uC0AC\uC9C4\uC740 \uC6D0\uB798 \uD30C\uC77C \uC774\uB984\uC73C\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. \uC774\uB984\uC774 \uACB9\uCE58\uBA74 \uBC88\uD638\uB97C \uBD99\uC774\uACE0, \uB0B4\uC6A9\uAE4C\uC9C0 \uAC19\uC740 \uC0AC\uC9C4\uC774 \uC774\uBBF8 \uC788\uC73C\uBA74 \uC0C8\uB85C \uB9CC\uB4E4\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    "- \uB178\uD2B8\uB97C \uD3B8\uC9D1\uD558\uB2E4\uAC00 \uBA85\uB839 `Mimic: \uC0AC\uC9C4 \uAC00\uC838\uC624\uAE30`\uB85C \uAC00\uC838\uC624\uBA74 \uC800\uC7A5\uD55C \uC0AC\uC9C4\uC774 \uACE0\uB978 \uC21C\uC11C\uB300\uB85C \uCEE4\uC11C \uC790\uB9AC\uC5D0 \uD55C \uB369\uC5B4\uB9AC\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. \uC124\uC815 \uD654\uBA74\uC758 `\uAC00\uC838\uC624\uAE30` \uBC84\uD2BC\uC740 \uD3F4\uB354\uC5D0 \uC800\uC7A5\uB9CC \uD569\uB2C8\uB2E4.",
    "",
    "# \uC124\uC815",
    "",
    "\uC124\uC815 > \uCEE4\uBBA4\uB2C8\uD2F0 \uD50C\uB7EC\uADF8\uC778 > \uBBF8\uBBF9\uC5D0\uC11C \uC5FD\uB2C8\uB2E4. \uB9E8 \uC704 \uD0ED\uC740 `\uC804\uCCB4`\uC640 \uD615\uC2DD \uB2E4\uC12F \uAC1C(\uCE74\uD1A1\xB7\uC5D0\uD0C0\xB7\uB514\uC528\xB7\uD2B8\uC704\uD130\xB7\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5)\uC785\uB2C8\uB2E4.",
    "",
    "## \uC804\uCCB4 \uD0ED",
    "",
    "\uC5EC\uAE30\uC11C \uBC14\uAFB8\uBA74 \uB2E4\uC12F \uD0ED\uC774 \uBAA8\uB450 \uAC19\uC740 \uAC12\uC73C\uB85C \uBC14\uB01D\uB2C8\uB2E4. \uADF8 \uB4A4\uC5D0 \uD0ED\uB9C8\uB2E4 \uB530\uB85C \uBC14\uAFC0 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "",
    "| \uC124\uC815 | \uD558\uB294 \uC77C |",
    "| --- | --- |",
    "| \uD14C\uB9C8 | \uC2DC\uC2A4\uD15C\xB7\uB77C\uC774\uD2B8\xB7\uB2E4\uD06C\uC640 `mimic-themes` \uD3F4\uB354\uC758 \uD14C\uB9C8 \uC911\uC5D0\uC11C \uACE0\uB985\uB2C8\uB2E4. |",
    "| \uAC00\uC838\uC624\uAE30\xB7\uB0B4\uBCF4\uB0B4\uAE30\xB7\uD14C\uB9C8 \uC0AD\uC81C\xB7\uCD08\uAE30\uD654 | \uD14C\uB9C8 \uD30C\uC77C\uC744 \uAC00\uC838\uC624\uAC70\uB098 \uB0B4\uBCF4\uB0B4\uAC70\uB098 \uC9C0\uC6B0\uACE0, \uBAA8\uC591\uC744 \uCC98\uC74C \uC0C1\uD0DC\uB85C \uB418\uB3CC\uB9BD\uB2C8\uB2E4. |",
    "| \uD14C\uB9C8\uB97C \uACE0\uB97C \uB54C \uB2F4\uAE34 \uC0AC\uB78C\uB3C4 \uB354\uD558\uAE30 | \uC0AC\uB78C\uC774 \uB2F4\uAE34 \uD14C\uB9C8\uB97C \uACE0\uB974\uBA74 \uADF8 \uC0AC\uB78C\uB4E4\uC744 \uD14C\uB9C8 \uC774\uB984\uC758 \uADF8\uB8F9\uC73C\uB85C \uC0AC\uB78C \uBAA9\uB85D\uC5D0 \uB354\uD569\uB2C8\uB2E4. \uB044\uBA74 \uAC89\uBAA8\uC591\uB9CC \uBC14\uB01D\uB2C8\uB2E4. |",
    "| \uC0AC\uC9C4 \uD3F4\uB354 | \uC815\uD574 \uB450\uBA74 \uC0AC\uC9C4 \uCE78\uC5D0 \uD30C\uC77C \uC774\uB984\uB9CC(\uD655\uC7A5\uC790 \uC5C6\uC774\uB3C4) \uC368\uB3C4 \uC774 \uD3F4\uB354\uC5D0\uC11C \uBA3C\uC800 \uCC3E\uACE0, \uC5C6\uC73C\uBA74 \uBCFC\uD2B8 \uC804\uCCB4\uC5D0\uC11C \uCC3E\uC2B5\uB2C8\uB2E4. \uAC00\uC838\uC628 \uC0AC\uC9C4\uB3C4 \uC5EC\uAE30\uC5D0 \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. \uBE44\uC6CC \uB450\uBA74 \uAC00\uC838\uC628 \uC0AC\uC9C4\uC740 `mimic-images` \uD3F4\uB354\uC5D0 \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. |",
    "| \uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354 | `\uAC00\uC838\uC624\uAE30`\uB85C \uACE0\uB978 \uAE30\uAE30 \uC0AC\uC9C4\uC744 \uB123\uC744 \uD3F4\uB354\uC785\uB2C8\uB2E4. \uC704 `\uC0AC\uC9C4 \uB123\uAE30\xB7\uAC00\uC838\uC624\uAE30`\uB97C \uBCF4\uC138\uC694. |",
    "| \uD0D0\uC0C9\uAE30\uC5D0\uC11C \uD3F4\uB354 \uC228\uAE30\uAE30 | \uD14C\uB9C8\xB7\uAE00\uAF34\xB7\uC0AC\uB78C\xB7\uBBF8\uBBF9 \uC0AC\uC9C4(`mimic-images`) \uD3F4\uB354\uB97C \uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C \uAC10\uCDA5\uB2C8\uB2E4. \uCC98\uC74C\uC5D4 \uB2E4 \uCF1C\uC838 \uC788\uC2B5\uB2C8\uB2E4. \uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354\uB3C4 \uAC10\uCD9C \uC218 \uC788\uACE0, \uC774\uAC83\uC740 \uCC98\uC74C\uC5D4 \uAEBC\uC838 \uC788\uC2B5\uB2C8\uB2E4. \uD30C\uC77C\uC740 \uADF8\uB300\uB85C \uC788\uC2B5\uB2C8\uB2E4. |",
    "| \uAE00\uAF34\xB7\uBC30\uACBD \uC5C6\uC74C\xB7\uB108\uBE44\xB7\uBC30\uC728 | \uB2E4\uC12F \uD0ED\uC758 \uBAA8\uC591\uC744 \uD55C\uAEBC\uBC88\uC5D0 \uBC14\uAFC9\uB2C8\uB2E4. |",
    "| \uAE00\uAF34 \uC9C0\uC6B0\uAE30 | `fonts` \uD3F4\uB354\uC758 \uAE00\uAF34 \uD30C\uC77C\uC744 \uACE8\uB77C \uD734\uC9C0\uD1B5\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uD14C\uB9C8\uC640 \uAC19\uC774 \uB4E4\uC5B4\uC628 \uAE00\uAF34\uB3C4 \uC5EC\uAE30\uC11C \uC9C0\uC6C1\uB2C8\uB2E4. \uD14C\uB9C8\uB97C \uC9C0\uC6CC\uB3C4 \uAE00\uAF34\uC740 \uB0A8\uC73C\uB2C8 \uB530\uB85C \uC9C0\uC6C1\uB2C8\uB2E4. |",
    "| \uC0AC\uC6A9\uBC95 \uB178\uD2B8 \uB9CC\uB4E4\uAE30 | \uC774 \uB178\uD2B8\uB97C \uB2E4\uC2DC \uB9CC\uB4ED\uB2C8\uB2E4. |",
    "| \uD14C\uB9C8 \uD30C\uC77C \uD2C0 \uB9CC\uB4E4\uAE30 | \uCE78\uB9C8\uB2E4 \uC124\uBA85\uC744 \uB2E8 \uD14C\uB9C8 \uD30C\uC77C\uC744 \uB77C\uC774\uD2B8\xB7\uB2E4\uD06C \uB450 \uAC1C \uB9CC\uB4ED\uB2C8\uB2E4. \uC544\uB798 `\uD14C\uB9C8 \uD30C\uC77C \uC9C1\uC811 \uB9CC\uB4E4\uAE30`\uB97C \uBCF4\uC138\uC694. |",
    "",
    "## \uD615\uC2DD \uD0ED",
    "",
    "| \uC124\uC815 | \uD558\uB294 \uC77C |",
    "| --- | --- |",
    "| \uD14C\uB9C8 | \uC774 \uD0ED\uC758 \uD14C\uB9C8\uB97C \uACE0\uB985\uB2C8\uB2E4. \uC606 \uBC84\uD2BC\uC73C\uB85C \uC9C0\uAE08 \uBAA8\uC591\uC744 \uD14C\uB9C8\uB85C \uC800\uC7A5\uD558\uAC70\uB098 \uC9C0\uC6C1\uB2C8\uB2E4. |",
    "| \uC801\uC6A9\uD560 \uACF3 | (\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5\uB9CC) \uBA54\uBAA8\uC7A5\uCC98\uB7FC \uBCF4\uC77C \uD3F4\uB354\uB098 \uB178\uD2B8\uB97C \uACE0\uB985\uB2C8\uB2E4. |",
    "| \uAE00\uAF34 | \uC9E4\uC758 \uAE00\uAF34\uC744 \uACE0\uB985\uB2C8\uB2E4. \uBCFC\uD2B8 \uB9E8 \uC704 `fonts` \uD3F4\uB354\uC5D0 \uAE00\uAF34 \uD30C\uC77C(.ttf .otf .woff .woff2)\uC744 \uB123\uAC70\uB098, CSS \uC2A4\uB2C8\uD3AB\uC5D0 `@font-face`\uB85C \uB123\uC740 \uAE00\uAF34\uB3C4 \uBAA9\uB85D\uC5D0 \uB098\uC635\uB2C8\uB2E4. |",
    "| \uBC30\uACBD\uC0C9\xB7\uBC30\uACBD \uC5C6\uC74C | \uC9E4\uC758 \uBC14\uD0D5\uC0C9\uC744 \uBC14\uAFB8\uAC70\uB098 \uBC14\uD0D5\uC744 \uC5C6\uC571\uB2C8\uB2E4. |",
    "| \uB108\uBE44 | \uC9E4\uC774 \uB113\uC5B4\uC9C8 \uC218 \uC788\uB294 \uCD5C\uB300 \uD3ED\uC785\uB2C8\uB2E4. \uB178\uD2B8 \uD3ED\uBCF4\uB2E4 \uB113\uC5B4\uC9C0\uC9C0\uB294 \uC54A\uC2B5\uB2C8\uB2E4. |",
    "| \uBC30\uC728 | \uAE00\uC790\xB7\uC0AC\uC9C4\xB7\uC5EC\uBC31\uC744 \uAC19\uC740 \uBE44\uC728\uB85C \uD0A4\uC6B0\uAC70\uB098 \uC904\uC785\uB2C8\uB2E4. \uBC30\uC728\uC744 \uC62C\uB9AC\uBA74 \uB108\uBE44\uB3C4 \uAC19\uC774 \uB113\uC5B4\uC9D1\uB2C8\uB2E4. |",
    "| \uB9D0\uD48D\uC120 \uBAA8\uC591\xB7\uC0C9 | (\uCE74\uD1A1\xB7\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5) \uB9D0\uD48D\uC120\uACFC \uBA54\uBAA8 \uC0C1\uC790\uC758 \uBAA8\uC591\uACFC \uC0C9\uC744 \uACE0\uB985\uB2C8\uB2E4. |",
    "| \uC0C1\uB300 \uD504\uB85C\uD544\xB7\uC774\uB984 \uBCF4\uC774\uAE30 | (\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5) \uC0C1\uB300\uAC00 \uBCF4\uB0B8 \uB9D0 \uC606\uC5D0 \uD504\uB85C\uD544 \uC0AC\uC9C4\uACFC \uC774\uB984\uC744 \uBCF4\uC785\uB2C8\uB2E4. |",
    "| \uAE30\uBCF8 \uD504\uB85C\uD544 \uC0AC\uC9C4 | (\uB514\uC528 \uBE7C\uACE0) \uC0AC\uB78C \uBAA9\uB85D\uC5D0 \uC5C6\uB294 \uC774\uB984\uC5D0 \uC4F0\uB294 \uC0AC\uC9C4\uC785\uB2C8\uB2E4. \uBE44\uC6B0\uBA74 \uC0AC\uB78C \uBAA8\uC591\uC774 \uB098\uC635\uB2C8\uB2E4. |",
    "| \uCD94\uAC00 CSS | \uC774 \uD0ED \uC9E4 \uC548\uC5D0\uB9CC \uC801\uC6A9\uB418\uB294 CSS\uC785\uB2C8\uB2E4. |",
    "| \uC2DC\uAC04 \uD615\uC2DD | (\uCE74\uD1A1\xB7\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5) `{\uC2DC\uAC04}`\uC744 12\uC2DC\uAC04\uC774\uB098 24\uC2DC\uAC04\uC73C\uB85C \uC501\uB2C8\uB2E4. |",
    "| \uB0B4 \uD2C0 | \uD2C0 \uB123\uAE30 \uBA85\uB839\uC73C\uB85C \uB4E4\uC5B4\uAC00\uB294 \uAE00\uC785\uB2C8\uB2E4. \uC544\uB798 `\uD2C0\uC5D0 \uC4F0\uB294 \uCE78`\uC744 \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4. |",
    "| \uD504\uB85C\uD544 \uC0AC\uC9C4\xB7\uC0AC\uB78C | (\uB514\uC528 \uBE7C\uACE0) \uC774\uB984\uACFC \uC0AC\uC9C4\uC744 \uC9DD\uC9C0\uC5B4 \uB461\uB2C8\uB2E4. \uC544\uB798 `\uC0AC\uB78C\uACFC \uD504\uB85C\uD544 \uC0AC\uC9C4`\uC744 \uBCF4\uC138\uC694. |",
    "",
    "## \uD2C0\uC5D0 \uC4F0\uB294 \uCE78",
    "",
    "`\uB0B4 \uD2C0`\uC5D0 \uC544\uB798 \uCE78\uC744 \uC4F0\uBA74 \uD2C0\uC744 \uB123\uB294 \uC21C\uAC04\uC758 \uAC12\uC73C\uB85C \uBC14\uB01D\uB2C8\uB2E4. \uC608\uB294 \uBAA8\uB450 2026\uB144 3\uC6D4 9\uC77C \uC6D4\uC694\uC77C \uC624\uC804 7\uC2DC 5\uBD84\uC5D0 \uB123\uC5C8\uC744 \uB54C\uC785\uB2C8\uB2E4.",
    "",
    "| \uCE78 | \uBC14\uB00C\uB294 \uAC12 | \uC608 |",
    "| --- | --- | --- |",
    "| `{\uB0A0\uC9DC}` | \uB0A0\uC9DC | 2026\uB144 3\uC6D4 9\uC77C \uC6D4\uC694\uC77C |",
    "| `{\uC2DC\uAC04}` | \uC2DC\uAC04 | \uC624\uC804 7:05 (24\uC2DC\uAC04\uC774\uBA74 07:05) |",
    "| `{\uC694\uC77C}` | \uC694\uC77C | \uC6D4\uC694\uC77C |",
    "| `{date}` | \uC601\uC5B4 \uB0A0\uC9DC | Monday, March 9, 2026 |",
    "| `{time}` | \uC601\uC5B4 \uC2DC\uAC04 | 7:05 AM (24\uC2DC\uAC04\uC774\uBA74 07:05) |",
    "| `{day}` | \uC601\uC5B4 \uC694\uC77C | Monday |",
    "| `{YYYY}` | \uC5F0\uB3C4 \uB124 \uC790\uB9AC | 2026 |",
    "| `{YY}` | \uC5F0\uB3C4 \uB450 \uC790\uB9AC | 26 |",
    "| `{MM}` | \uC6D4 \uB450 \uC790\uB9AC | 03 |",
    "| `{M}` | \uC6D4 | 3 |",
    "| `{DD}` | \uC77C \uB450 \uC790\uB9AC | 09 |",
    "| `{D}` | \uC77C | 9 |",
    "| `{HH}` | \uC2DC \uB450 \uC790\uB9AC (24\uC2DC\uAC04) | 07 |",
    "| `{H}` | \uC2DC (24\uC2DC\uAC04) | 7 |",
    "| `{mm}` | \uBD84 \uB450 \uC790\uB9AC | 05 |",
    "",
    "## \uC0AC\uB78C\uACFC \uD504\uB85C\uD544 \uC0AC\uC9C4",
    "",
    "\uCE74\uD1A1\xB7\uC5D0\uD0C0\xB7\uD2B8\uC704\uD130\xB7\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5 \uD0ED\uC5D0\uC11C \uC774\uB984\uACFC \uC0AC\uC9C4\uC744 \uC9DD\uC9C0\uC5B4 \uB461\uB2C8\uB2E4.",
    "",
    "- \uCE74\uD1A1\xB7\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5\uC740 \uC774\uB984\uC73C\uB85C \uCC3E\uC2B5\uB2C8\uB2E4. \uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5\uC740 \uC0AC\uB78C\uB9C8\uB2E4 \uB9D0\uD48D\uC120 \uC0C9\uB3C4 \uC815\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "- \uD2B8\uC704\uD130\uB294 \uC774\uB984\uACFC \uC544\uC774\uB514\uB97C \uAC19\uC774 \uC801\uC5B4 \uB461\uB2C8\uB2E4(@\uB294 \uC788\uB4E0 \uC5C6\uB4E0 \uAC19\uC2B5\uB2C8\uB2E4). \uC9E4\uC5D0 `[@minji]`\uCC98\uB7FC \uC544\uC774\uB514\uB9CC \uC4F0\uBA74 \uB4F1\uB85D\uD55C \uC774\uB984\uC774, `[\uBBFC\uC9C0]`\uCC98\uB7FC \uC774\uB984\uB9CC \uC4F0\uBA74 \uB4F1\uB85D\uD55C \uC544\uC774\uB514\uAC00 \uCC44\uC6CC\uC9D1\uB2C8\uB2E4.",
    "- \uC5D0\uD0C0\uB294 \uC9E4\uC5D0 \uBCF4\uC774\uB294 \uC774\uB984(`\uC775\uBA85`, `\uC775\uBA851`, `\uC775\uBA852`\u2026)\uC73C\uB85C \uCC3E\uC2B5\uB2C8\uB2E4. \uAE00\uC4F4\uC774 \uB313\uAE00\uC740 `\uAE00\uC4F4\uC774`\uB85C \uC801\uC2B5\uB2C8\uB2E4.",
    `- \uC0AC\uB78C\uC740 \uADF8\uB8F9\uC73C\uB85C \uBB36\uC744 \uC218 \uC788\uACE0, \uADF8\uB8F9\uB9C8\uB2E4 \uBCFC\uD2B8\uC758 \`${PEOPLE_FOLDER}\` \uD3F4\uB354\uC5D0 \uD30C\uC77C\uB85C \uC800\uC7A5\uB418\uC5B4 \uAE30\uAE30\uB07C\uB9AC \uB3D9\uAE30\uD654\uB429\uB2C8\uB2E4.`,
    "- \uAC19\uC740 \uC774\uB984\uC774 \uC5EC\uB7EC \uADF8\uB8F9\uC5D0 \uC788\uC73C\uBA74 \uC704\uCABD \uADF8\uB8F9\uC758 \uC0AC\uB78C\uC774 \uC4F0\uC785\uB2C8\uB2E4.",
    "- \uADF8\uB8F9\uC740 \uC0AC\uB78C \uC81C\uBAA9 \uC904\uC758 `\uADF8\uB8F9 \uCD94\uAC00`\uB85C \uB9CC\uB4E4\uACE0, \uADF8\uB8F9 \uC774\uB984 \uC904\uC758 \uBC84\uD2BC\uC73C\uB85C \uC811\uAE30\xB7\uC774\uB984 \uBC14\uAFB8\uAE30\xB7\uC0AD\uC81C\uB97C \uD569\uB2C8\uB2E4.",
    "- \uC0AC\uC9C4 \uCE78\uC5D0\uB294 \uBCFC\uD2B8 \uC548 \uACBD\uB85C\uB098 `[[\uB9C1\uD06C]]`\uB97C \uC4F0\uAC70\uB098, \uC606 \uBC84\uD2BC\uC73C\uB85C \uAE30\uAE30\uC758 \uC0AC\uC9C4\uC744 \uAC00\uC838\uC624\uAC70\uB098, \uC0AC\uC9C4\uC744 \uB04C\uC5B4\uB2E4 \uB193\uC2B5\uB2C8\uB2E4. \uC0AC\uC9C4 \uD3F4\uB354\uB97C \uC815\uD574 \uB450\uBA74 \uD30C\uC77C \uC774\uB984\uB9CC \uC368\uB3C4 \uB429\uB2C8\uB2E4.",
    "",
    "## \uC0AC\uB78C\uB9C8\uB2E4 \uAFB8\uBBF8\uAE30 (\uCD94\uAC00 CSS)",
    "",
    '\uC9E4 \uC548\uC758 \uC0AC\uB78C\uB9C8\uB2E4 `data-name="\uC774\uB984"` \uD45C\uC2DC\uAC00 \uBD99\uC2B5\uB2C8\uB2E4. \uD2B8\uC704\uD130\uB294 `data-handle="\uC544\uC774\uB514"`\uB3C4 \uBD99\uACE0, \uC778\uC6A9 \uC0C1\uC790(`.mimic-tw-quote`)\uC5D0\uB3C4 \uBD99\uC2B5\uB2C8\uB2E4. \uC0AC\uB78C \uBAA9\uB85D\uC73C\uB85C \uCC44\uC6CC\uC9C4 \uC774\uB984\xB7\uC544\uC774\uB514\uB3C4 \uD45C\uC2DC\uC5D0 \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. \uD0ED\uC758 `\uCD94\uAC00 CSS`\uC5D0\uC11C \uC774 \uD45C\uC2DC\uB85C \uC0AC\uB78C\uB9C8\uB2E4 \uB2E4\uB974\uAC8C \uAFB8\uBC00 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uC5D0\uD0C0\uB294 \uC9E4\uC5D0 \uBCF4\uC774\uB294 \uC774\uB984 \uADF8\uB300\uB85C(`\uC775\uBA851`, `\uC775\uBA85(\uAE00\uC4F4\uC774)`) \uC501\uB2C8\uB2E4.',
    "",
    fence("css", [
      '[data-name="\uBBFC\uC9C0"] .mimic-kakao-bubble { background: #ffd6e0; }',
      '[data-name="\uC775\uBA85(\uAE00\uC4F4\uC774)"] .mimic-eta-comment-text { color: #c62917; }',
      '[data-handle="minji"] .mimic-tw-name { color: #1d9bf0; }'
    ].join("\n")),
    "",
    "\uB2E4\uD06C\uC77C \uB54C\uB9CC \uBC14\uAFB8\uB824\uBA74 `&`(\uC9E4 \uBC14\uAE65 \uC0C1\uC790)\uB97C \uC368\uC11C \uC544\uB798\uCC98\uB7FC \uB450 \uC904\uC744 \uC27C\uD45C\uB85C \uAC19\uC774 \uC501\uB2C8\uB2E4. \uC55E\uCABD\uC740 \uD14C\uB9C8\uAC00 `\uC2DC\uC2A4\uD15C`\uC774\uACE0 \uC635\uC2DC\uB514\uC5B8\uC774 \uB2E4\uD06C\uC77C \uB54C, \uB4A4\uCABD\uC740 \uD14C\uB9C8\uB97C `\uB2E4\uD06C`\uB85C \uACE0\uC815\uD588\uC744 \uB54C\uC785\uB2C8\uB2E4. `.is-dark .mimic-kakao-bubble`\uCC98\uB7FC `&` \uC5C6\uC774 \uC4F0\uBA74 \uBA39\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    "",
    fence("css", [
      ".theme-dark &:not(.is-light) .mimic-kakao-bubble, &.is-dark .mimic-kakao-bubble { background: #3a3050; }"
    ].join(String.fromCharCode(10))),
    "",
    "## \uD14C\uB9C8 \uB098\uB204\uAE30",
    "",
    "- \uD14C\uB9C8\uB294 \uBCFC\uD2B8 `mimic-themes` \uD3F4\uB354 \uBC14\uB85C \uC548\uC758 .json \uD30C\uC77C \uD558\uB098\uD558\uB098\uC785\uB2C8\uB2E4. \uC774 \uD3F4\uB354\uC5D0 \uD30C\uC77C\uC744 \uB123\uC73C\uBA74 \uD14C\uB9C8 \uBAA9\uB85D\uC5D0 \uB098\uC624\uACE0, \uD30C\uC77C\uC744 \uACE0\uCE58\uBA74 \uADF8 \uD14C\uB9C8\uB97C \uC4F0\uB294 \uD0ED\uB3C4 \uBC14\uB85C \uBC14\uB01D\uB2C8\uB2E4. \uD30C\uC77C\uC744 \uC9C0\uC6B0\uAC70\uB098 \uC774\uB984\uC744 \uBC14\uAFD4\uB3C4 \uB530\uB77C\uAC11\uB2C8\uB2E4. \uB2E4\uB978 \uAE30\uAE30\uC5D0\uB294 \uD30C\uC77C\uC774 \uB3D9\uAE30\uD654\uB418\uBA74 \uB530\uB77C\uAC11\uB2C8\uB2E4.",
    "- \uD14C\uB9C8 \uD30C\uC77C \uC18D \uAE00\uAF34\xB7\uC0AC\uC9C4\uC740 \uBCFC\uD2B8 \uACBD\uB85C\uB85C \uC801\uC2B5\uB2C8\uB2E4. \uAE00\uAF34\uC740 `fonts` \uD3F4\uB354, \uC0AC\uC9C4\uC740 \uC0AC\uC9C4 \uD3F4\uB354(\uC548 \uC815\uD588\uC73C\uBA74 `mimic-images`)\uC758 \uD30C\uC77C\uC744 \uAC00\uB9AC\uD0B5\uB2C8\uB2E4.",
    "- \uD14C\uB9C8 \uCE78 \uC606 \uC800\uC7A5 \uBC84\uD2BC\uC73C\uB85C \uC9C0\uAE08 \uBAA8\uC591\uC744 \uD14C\uB9C8\uB85C \uC800\uC7A5\uD569\uB2C8\uB2E4. \uC0AC\uB78C \uBAA9\uB85D\uB3C4 \uD568\uAED8 \uB2F4\uC744 \uC218 \uC788\uACE0, \uADF8 \uD14C\uB9C8\uB97C \uACE0\uB974\uBA74 \uB2F4\uC544 \uB454 \uC0AC\uB78C\uB4E4\uC774 \uD14C\uB9C8 \uC774\uB984\uC758 \uADF8\uB8F9\uC73C\uB85C \uB354\uD574\uC9D1\uB2C8\uB2E4. \uC804\uCCB4 \uD0ED\uC758 `\uD14C\uB9C8\uB97C \uACE0\uB97C \uB54C \uB2F4\uAE34 \uC0AC\uB78C\uB3C4 \uB354\uD558\uAE30`\uB97C \uB044\uBA74 \uAC89\uBAA8\uC591\uB9CC \uBC14\uB01D\uB2C8\uB2E4.",
    "- \uAE30\uBCF8 \uD504\uB85C\uD544 \uC0AC\uC9C4\uC740 \uC9C1\uC811 \uACE0\uB978 \uAC83\uC744 \uB530\uB85C \uAE30\uC5B5\uD569\uB2C8\uB2E4. \uC0AC\uC9C4\uC774 \uC5C6\uB294 \uD14C\uB9C8\uB97C \uACE0\uB974\uBA74 \uB0B4 \uC0AC\uC9C4\uC744 \uADF8\uB300\uB85C \uC4F0\uACE0, \uD14C\uB9C8\uC5D0\uC11C \uC2DC\uC2A4\uD15C\xB7\uB77C\uC774\uD2B8\xB7\uB2E4\uD06C\uB85C \uB3CC\uC544\uC624\uBA74 \uB0B4 \uC0AC\uC9C4\uC73C\uB85C \uB3CC\uC544\uC635\uB2C8\uB2E4.",
    "- \uB0B4\uBCF4\uB0B4\uAE30\uB294 \uAC89\uBAA8\uC591\xB7\uC0AC\uB78C\xB7\uD2C0\xB7\uAE00\uAF34 \uC911\uC5D0\uC11C \uACE8\uB77C \uD30C\uC77C \uD558\uB098\uC5D0 \uB2F4\uC2B5\uB2C8\uB2E4. \uC0AC\uB78C \uBAA9\uB85D\uC744 \uCF1C\uBA74 \uADF8\uB8F9\uC774\uB098 \uC0AC\uB78C\uC744 \uD558\uB098\uC529 \uACE8\uB77C \uB2F4\uC744 \uC218 \uC788\uC2B5\uB2C8\uB2E4. \uBCFC\uD2B8\uC758 `mimic-themes/\uB0B4\uBCF4\uB0B4\uAE30` \uD3F4\uB354\uC5D0 \uC800\uC7A5\uD558\uAC70\uB098 \uACF5\uC720 \uCC3D\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uB0B4\uBCF4\uB0B8 \uD30C\uC77C\uC740 \uD14C\uB9C8 \uBAA9\uB85D\uC5D0 \uACB9\uCCD0 \uB098\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    "- \uAC00\uC838\uC624\uAE30\uB294 \uBCFC\uD2B8 \uC548\uC774\uB098 \uAE30\uAE30\uC758 .json \uD30C\uC77C\uC744 \uACE0\uB974\uAC70\uB098, \uBC1B\uC740 \uB0B4\uC6A9\uC744 \uBD99\uC5EC \uB123\uC2B5\uB2C8\uB2E4. \uC5EC\uB7EC \uD30C\uC77C\uC744 \uCCB4\uD06C\uD574\uC11C \uD55C \uBC88\uC5D0 \uAC00\uC838\uC62C \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "- \uAC00\uC838\uC624\uBA74 \uAC89\uBAA8\uC591\uC740 `mimic-themes` \uD3F4\uB354\uC5D0 \uD14C\uB9C8 \uD30C\uC77C\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. \uD30C\uC77C\uC5D0 \uB2F4\uACA8 \uC628 \uAE00\uAF34\uC740 `fonts` \uD3F4\uB354, \uAE30\uBCF8 \uD504\uB85C\uD544 \uC0AC\uC9C4\uC740 \uC0AC\uC9C4 \uD3F4\uB354\uC5D0 \uB530\uB85C \uD480\uACE0, \uD14C\uB9C8 \uD30C\uC77C\uC5D0\uB294 \uADF8 \uACBD\uB85C\uB9CC \uC801\uC2B5\uB2C8\uB2E4. \uADF8\uB798\uC11C \uD14C\uB9C8 \uD30C\uC77C\uC740 \uAC00\uBCCD\uAC8C \uB0A8\uC2B5\uB2C8\uB2E4.",
    "- \uAC19\uC740 \uD30C\uC77C \uC774\uB984\uC5D0 \uAC19\uC740 \uD14C\uB9C8\uB97C \uB2E4\uC2DC \uAC00\uC838\uC624\uBA74 \uADF8 \uD14C\uB9C8 \uD30C\uC77C\uC744 \uC0C8 \uB0B4\uC6A9\uC73C\uB85C \uBC14\uAFC9\uB2C8\uB2E4. \uC774\uB984\uC774 \uAC19\uC544\uB3C4 \uB2E4\uB978 \uD14C\uB9C8\uBA74 \uBC88\uD638\uB97C \uBD99\uC5EC \uB530\uB85C \uB461\uB2C8\uB2E4.",
    "- \uD14C\uB9C8\uB97C \uC9C0\uC6B0\uB824\uBA74 `\uD14C\uB9C8 \uC0AD\uC81C`\uC5D0\uC11C \uCCB4\uD06C\uD569\uB2C8\uB2E4. \uADF8 \uD14C\uB9C8 \uD30C\uC77C\uC774 \uD734\uC9C0\uD1B5\uC73C\uB85C \uAC00\uACE0 \uBAA8\uB4E0 \uD0ED\uC758 \uBAA9\uB85D\uC5D0\uC11C \uBE60\uC9D1\uB2C8\uB2E4(\uD3F0 \uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C .json \uD30C\uC77C\uC774 \uC548 \uBCF4\uC5EC\uB3C4 \uAD1C\uCC2E\uC2B5\uB2C8\uB2E4). \uD14C\uB9C8\uC5D0 \uC4F0\uC778 \uAE00\uAF34\uC740 `\uAE00\uAF34 \uC9C0\uC6B0\uAE30`\uC5D0\uC11C \uB530\uB85C \uC9C0\uC6C1\uB2C8\uB2E4.",
    "- \uC5EC\uB7EC \uD30C\uC77C\uC744 \uD55C \uBC88\uC5D0 \uAC00\uC838\uC624\uBA74 \uAC89\uBAA8\uC591\xB7\uAE00\uAF34\xB7\uC0AC\uB78C\uB9CC \uB4E4\uC5B4\uC635\uB2C8\uB2E4. \uD2C0\xB7\uC2DC\uAC04 \uD615\uC2DD\uC740 \uD558\uB098\uC529 \uAC00\uC838\uC62C \uB54C \uCF1C\uC57C \uBC14\uB01D\uB2C8\uB2E4.",
    "- \uAC00\uC838\uC628 \uD14C\uB9C8\uB97C \uC4F0\uB2E4\uAC00 \uC2DC\uC2A4\uD15C\xB7\uB77C\uC774\uD2B8\xB7\uB2E4\uD06C\uB97C \uACE0\uB974\uBA74 \uADF8 \uD14C\uB9C8\uC758 \uAE00\uAF34\xB7\uB9D0\uD48D\uC120 \uBAA8\uC591\xB7\uCD94\uAC00 CSS\xB7\uC0C9\uC740 \uAE30\uBCF8\uC73C\uB85C \uB3CC\uC544\uAC11\uB2C8\uB2E4. \uAE30\uBCF8 \uD504\uB85C\uD544 \uC0AC\uC9C4\uC740 \uB0B4\uAC00 \uACE0\uB978 \uC0AC\uC9C4\uC73C\uB85C \uB3CC\uC544\uAC00\uACE0, \uBC30\uC728\xB7\uBC30\uACBD \uC5C6\uC74C\xB7\uB108\uBE44\xB7\uC0C1\uB300 \uD504\uB85C\uD544\xB7\uC774\uB984 \uBCF4\uC774\uAE30\uB294 \uADF8\uB300\uB85C\uC785\uB2C8\uB2E4. \uD14C\uB9C8 \uD30C\uC77C\uC740 \uADF8\uB300\uB85C\uB77C \uB2E4\uC2DC \uACE0\uB974\uBA74 \uB3CC\uC544\uC635\uB2C8\uB2E4.",
    "- 2.7\uAE4C\uC9C0 \uC124\uC815 \uC548\uC5D0 \uC788\uB358 \uD14C\uB9C8\uB294 \uCC98\uC74C \uCF24 \uB54C `mimic-themes` \uD3F4\uB354\uC758 \uD30C\uC77C\uB85C \uC62E\uACA8\uC9D1\uB2C8\uB2E4.",
    "",
    "## \uD14C\uB9C8 \uD30C\uC77C \uC9C1\uC811 \uB9CC\uB4E4\uAE30",
    "",
    "\uBA85\uB839 \uD314\uB808\uD2B8\uC758 `Mimic: \uD14C\uB9C8 \uD30C\uC77C \uD2C0 \uB9CC\uB4E4\uAE30`\uB098 \uC804\uCCB4 \uD0ED\uC758 `\uD14C\uB9C8 \uD30C\uC77C \uD2C0 \uB9CC\uB4E4\uAE30` \uBC84\uD2BC\uC744 \uB204\uB974\uBA74 `mimic-themes` \uD3F4\uB354\uC5D0 `\uD14C\uB9C8 \uD2C0 \uB77C\uC774\uD2B8.json`\uACFC `\uD14C\uB9C8 \uD2C0 \uB2E4\uD06C.json` \uB450 \uD30C\uC77C\uC774 \uC0DD\uAE41\uB2C8\uB2E4. \uCE78\uB9C8\uB2E4 \uBB34\uC5C7\uC744 \uC4F0\uB294\uC9C0 \uC8FC\uC11D\uC73C\uB85C \uC801\uD600 \uC788\uC2B5\uB2C8\uB2E4.",
    "- \uB77C\uC774\uD2B8 \uD14C\uB9C8\uC640 \uB2E4\uD06C \uD14C\uB9C8\uB294 \uB530\uB85C \uB9CC\uB4ED\uB2C8\uB2E4. \uB450 \uD30C\uC77C\uC740 \uB9CC\uB4E4\uC790\uB9C8\uC790 \uD14C\uB9C8 \uBAA9\uB85D\uC5D0 `\uB0B4 \uD14C\uB9C8 \uB77C\uC774\uD2B8`\xB7`\uB0B4 \uD14C\uB9C8 \uB2E4\uD06C`\uB85C \uB098\uC635\uB2C8\uB2E4. \uD14C\uB9C8 \uCE78\uC5D0\uC11C \uC6D0\uD558\uB294 \uCABD\uC744 \uACE0\uB974\uACE0, \uB2E4\uB978 \uD3B8\uC9D1\uAE30\uB85C \uACE0\uCCD0 \uC800\uC7A5\uD558\uBA74 \uBC14\uB85C \uBC14\uB01D\uB2C8\uB2E4. \uD55C\uCABD\uB9CC \uC368\uB3C4 \uB418\uACE0, \uC548 \uC4F0\uB294 \uCABD\uC740 \uC9C0\uC6CC\uB3C4 \uB429\uB2C8\uB2E4.",
    "- `//`\uB098 `/* */` \uC8FC\uC11D\uACFC \uB05D \uC27C\uD45C\uB294 \uC788\uC5B4\uB3C4 \uB429\uB2C8\uB2E4. \uCE78\uC740 \uBE7C\uB3C4 \uB418\uACE0, \uBE60\uC9C4 \uCE78\uC740 \uAE30\uBCF8\uAC12\uC774 \uB429\uB2C8\uB2E4.",
    '- \uC9E4 CSS\uB97C \uD1B5\uC9F8\uB85C \uBC14\uAFB8\uB824\uBA74 \uD0ED\uB9C8\uB2E4 `css` \uCE78\uC5D0 \uC501\uB2C8\uB2E4. \uC904\uBC14\uAFC8\uC740 `\\n`, \uD070\uB530\uC634\uD45C\uB294 `\\"`\uB85C \uC501\uB2C8\uB2E4. \uC124\uC815\uC758 `\uCD94\uAC00 CSS`\uC5D0 \uC4F0\uACE0 \uB0B4\uBCF4\uB0B8 \uB4A4 \uACE0\uCE58\uBA74 \uB354 \uD3B8\uD569\uB2C8\uB2E4.',
    ""
  ].join("\n");
}

// src/theme-template.ts
var THEME_TEMPLATE_NAME = "\uD14C\uB9C8 \uD2C0";
var BRIGHT = { light: "\uB77C\uC774\uD2B8", dark: "\uB2E4\uD06C" };
function themeTemplateName(mode) {
  return `${THEME_TEMPLATE_NAME} ${BRIGHT[mode]}`;
}
function themeTemplate(mode) {
  const other = mode === "light" ? "dark" : "light";
  return BASE.split("{MODE}").join(mode).split("{BRIGHT}").join(BRIGHT[mode]).split("{OTHER}").join(BRIGHT[other]);
}
var BASE = String.raw`// ─────────────────────────────────────────────────────────────
// 미믹 테마 파일 틀 ({BRIGHT})
//
// 이 파일은 {BRIGHT} 테마 틀입니다. {OTHER} 테마는 같이 생긴 '테마 틀 {OTHER}' 파일을 고칩니다.
// 두 파일을 고친 뒤 가져오기에서 같이 체크해 가져오면 테마 목록에 둘 다 들어가고,
// 테마 칸에서 원하는 쪽을 고르면 됩니다. 한쪽만 써도 됩니다.
//
// 이 파일을 고쳐서 설정 > 미믹 > 가져오기로 고르면 테마 목록에 들어갑니다.
// - // 로 시작하는 줄과 /* */ 사이는 주석이라 미믹이 읽지 않습니다. 지워도 됩니다.
// - 칸은 다 빼도 됩니다. 빠졌거나 형식이 틀린 칸은 기본값이 됩니다.
// - 글자는 늘 "큰따옴표" 안에 씁니다. 줄바꿈은 \n, 큰따옴표는 \", 역슬래시는 \\ 로 씁니다.
// - 색은 "#rrggbb" 모양(예: "#ffd6e0")이고, ""(빈칸)으로 두면 {BRIGHT} 기본색입니다.
// ─────────────────────────────────────────────────────────────
{
  // 꼭 이 값이어야 미믹 파일로 읽습니다. 고치지 마세요.
  "type": "mimic-theme",
  "version": 2,

  // 테마 목록에 보일 이름. 비우면 파일 이름을 씁니다.
  "name": "내 테마 {BRIGHT}",

  // ── 탭마다 겉모양 ─────────────────────────────────────────
  // 탭 이름: kakao(카톡) eta(에타) dc(디씨) twitter(트위터) memo(사과의 메모장)
  // 넣은 탭에만 이 테마가 생깁니다. 안 쓸 탭은 통째로 지우세요.
  "skins": {

    // ── 카톡 ──
    "kakao": {
      // 밝기: 이 틀은 "{MODE}"({BRIGHT})입니다. 아래 색·CSS도 {BRIGHT} 화면에 맞춰 씁니다.
      //      "light"(늘 밝게) "dark"(늘 어둡게) "system"(옵시디언 밝기를 따라감)
      "mode": "{MODE}",

      // 글꼴: ""(시스템) "@mimic"(미믹 고딕)
      //      "name:글꼴이름"(기기에 깔린 글꼴이나 스니펫의 @font-face 이름)
      //      "file:fonts/글꼴.ttf"(볼트의 fonts 폴더 안 글꼴 파일)
      "font": "",

      // 바탕색. ""이면 기본
      "bg": "",
      // true면 바탕을 없앱니다(노트 배경이 비침)
      "transparent": false,

      // 짤 최대 너비: ""(기본 400px) "500" "600" "800" 같은 숫자(px) "full"(꽉 차게)
      "width": "",
      // 배율(%): 50~200. 글자·사진·여백이 같이 커지고 작아집니다
      "scale": 100,

      // 사람 목록에 없는 이름에 쓰는 기본 프로필 사진.
      // 볼트 안 경로(예: "사진/기본.png")나 "data:image/png;base64,..." 그림 주소. ""이면 사람 모양
      "avatar": "",

      // 말풍선 모양: "fill"(채움) "outline"(테두리만)
      "bubble": "fill",
      // 내 말풍선 색 / 상대 말풍선 색
      "mine": "",
      "other": "",

      // 추가 CSS: 이 탭 짤 안에만 적용됩니다. 한 줄로 쓰거나 \n 으로 줄을 나눕니다.
      // 사람마다: [data-name=\"민지\"] .mimic-kakao-bubble { ... }
      // 쓸 수 있는 변수: --mimic-bg --mimic-text --mimic-avatar-bg --mimic-avatar-fg
      // 주요 클래스: .mimic-kakao .mimic-kakao-row(.is-mine/.is-other) .mimic-kakao-bubble
      //            .mimic-kakao-name .mimic-kakao-time .mimic-kakao-unread .mimic-kakao-date .mimic-kakao-notice .mimic-kakao-avatar
      // 중괄호가 안 맞거나 @import가 있으면 이 탭 CSS는 통째로 적용하지 않습니다.
      "css": ""
    },

    // ── 에타 ──
    "eta": {
      "mode": "{MODE}",
      "font": "",
      "bg": "",
      "transparent": false,
      "width": "",
      "scale": 100,
      // 사람 목록에 없는 익명에게 쓰는 사진
      "avatar": "",
      // 주요 클래스: .mimic-eta .mimic-eta-head .mimic-eta-title .mimic-eta-body .mimic-eta-counts
      //            .mimic-eta-comment(.is-reply) .mimic-eta-name(.is-writer) .mimic-eta-comment-text .mimic-eta-avatar
      // 사람마다: [data-name=\"익명1\"]  글쓴이: [data-name=\"익명(글쓴이)\"]
      "css": ""
    },

    // ── 디씨 ── (프로필 사진·말풍선 칸 없음)
    "dc": {
      "mode": "{MODE}",
      "font": "",
      "bg": "",
      "transparent": false,
      "width": "",
      "scale": 100,
      // 주요 클래스: .mimic-dc .mimic-dc-title .mimic-dc-body .mimic-dc-vote-key .mimic-dc-view .mimic-dc-comments-head
      "css": ""
    },

    // ── 트위터 ──
    "twitter": {
      "mode": "{MODE}",
      "font": "",
      "bg": "",
      "transparent": false,
      "width": "",
      "scale": 100,
      "avatar": "",
      // 주요 클래스: .mimic-tw-tweet(.is-main/.is-reply) .mimic-tw-name .mimic-tw-handle .mimic-tw-body
      //            .mimic-tw-quote .mimic-tw-quote-body .mimic-tw-counts .mimic-tw-avatar
      // 사람마다: [data-handle=\"아이디\"] 또는 [data-name=\"이름\"]  (인용 상자 .mimic-tw-quote 에도 붙음)
      "css": ""
    },

    // ── 사과의 메모장 ──
    "memo": {
      "mode": "{MODE}",
      "font": "",
      "bg": "",
      "transparent": false,
      "width": "",
      "scale": 100,
      "avatar": "",
      // 말풍선 모양: "round"(기본) "outline"(테두리) "folded"(접힌 네모). 메모장 상자도 따라갑니다
      "bubble": "round",
      // 내 말풍선 색 / 상대 말풍선 기본색(사람마다 색은 사람 목록에서)
      "mine": "",
      "other": "",
      // 메모장 상자 색 / 메모장 줄 색
      "memo": "",
      "rule": "",
      // true면 상대 프로필 사진·이름을 보입니다
      "showOthers": false,
      // 주요 클래스: .mimic-memo-row .mimic-memo-bubble .mimic-memo-name .mimic-memo-time
      //            .mimic-memo-date .mimic-memo-note .mimic-memo-note-text .mimic-memo-avatar
      // 내 말: [data-name=\"나\"]
      "css": ""
    }
  }

  // ── 같이 담을 수 있는 것 (쓰려면 앞의 // 를 지우세요) ───────────
  // 지울 때는 위 "skins": { ... } 끝의 } 뒤에 쉼표(,)를 붙여야 합니다.

  // 사람 목록: 탭마다 [ { 이름, 사진, 색 } ... ]
  //   name: 카톡·메모장은 이름, 에타는 "익명1" "글쓴이" 같은 짤 속 이름, 트위터는 표시 이름
  //   handle: 트위터 아이디(@ 빼고). 다른 탭은 안 씀
  //   image: 볼트 안 경로나 "data:image/...;base64,..." 그림 주소
  //   color: 메모장 말풍선 색(다른 탭은 "")
  // 겉모양과 함께 가져오면 이 테마를 고를 때 사람들이 테마 이름의 그룹으로 더해집니다.
  // "people": {
  //   "kakao": [ { "name": "민지", "image": "사진/민지.png", "color": "" } ],
  //   "eta": [ { "name": "글쓴이", "image": "", "color": "" } ],
  //   "twitter": [ { "name": "민지", "handle": "minji", "image": "", "color": "" } ],
  //   "memo": [ { "name": "민지", "image": "", "color": "#ffd6e0" } ]
  // },

  // 내 틀: 틀 넣기 명령으로 들어가는 글. 줄바꿈은 \n
  //   {날짜} {시간} {요일} {date} {time} {day} {YYYY} {YY} {MM} {M} {DD} {D} {HH} {H} {mm}
  // "templates": {
  //   "kakao": "[{날짜}]\n민지: 내용 ({시간})\n나: 내용 ({시간})"
  // },

  // 시간 형식: "12"(오후 3:12) 또는 "24"(15:12). 카톡·메모장만
  // "clocks": { "kakao": "24", "memo": "12" },

  // 메모장으로 볼 폴더·노트 경로. 지금 목록에 더해집니다
  // "memoScope": [ "메모장", "일기/2026" ],

  // 글꼴 파일: 위 font 칸에 쓴 값 → 담긴 글꼴. font에서 쓰는 값만 받아들입니다
  //   name: 풀어 둘 파일 이름(확장자 빼고), data: "data:font/ttf;base64,..."
  // "fonts": {
  //   "file:fonts/내글꼴.ttf": { "name": "내글꼴", "data": "data:font/ttf;base64,..." }
  // }
}
`;

// src/render.ts
function el(parent, tag, cls = "", text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== void 0) e.textContent = text;
  parent?.appendChild(e);
  return e;
}
var SVG_NS = "http://www.w3.org/2000/svg";
function svg(parent, cls, inner, fill = false) {
  const s = document.createElementNS(SVG_NS, "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("class", cls);
  s.setAttribute("aria-hidden", "true");
  s.setAttribute("fill", fill ? "currentColor" : "none");
  s.setAttribute("stroke", fill ? "none" : "currentColor");
  s.setAttribute("stroke-width", "1.8");
  s.setAttribute("stroke-linecap", "round");
  s.setAttribute("stroke-linejoin", "round");
  s.innerHTML = inner;
  parent.appendChild(s);
  return s;
}
var ICONS = {
  like: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  comment: '<path d="M4 5h16v11H9l-5 4z"/>',
  quote: '<path d="M4 20l1-4L16 5l3 3L8 19z"/><path d="M14 7l3 3"/>',
  repost: '<path d="M7 7h10l-3-3M17 17H7l3 3"/><path d="M17 7v5M7 17v-5"/>',
  scrap: '<path d="M12 3l2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>',
  view: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  dislike: '<path d="M7 4h9l3 8h-6l1 6-2 2-5-8V4z"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>'
};
var THUMB_UP = '<path d="M7 11v9H3.5v-9z"/><path d="M7 11l3.6-7c1.5 0 2.6 1.1 2.3 2.6L12.4 10h6a2 2 0 0 1 2 2.4l-1.2 6A2 2 0 0 1 17.2 20H7"/>';
var PERSON = '<circle cx="12" cy="9.2" r="4.2"/><path d="M3.6 22.5c.6-5 4.1-8 8.4-8s7.8 3 8.4 8z"/>';
function avatar(parent, cls, url) {
  const box = el(parent, "div", `mimic-avatar ${cls}`);
  if (url) {
    const img = el(box, "img");
    img.src = url;
    img.alt = "";
  } else {
    box.classList.add("is-default");
    svg(box, "mimic-person", PERSON, true);
  }
  return box;
}
function named(e, name, handle = "") {
  if (name) e.setAttribute("data-name", name);
  if (handle) e.setAttribute("data-handle", handle);
}
function textBlock(parent, cls, lines) {
  return el(parent, "div", cls, lines.join("\n"));
}
function photoGroup(parent, links, ctx) {
  const box = el(parent, "div", "mimic-photos");
  box.setAttribute("data-count", String(links.length));
  for (const link of links) {
    const url = ctx.photo?.(link) ?? null;
    if (url) {
      const img = el(box, "img", "mimic-photo");
      img.src = url;
      img.alt = "";
      img.setAttribute("data-link", link);
    } else {
      el(box, "div", "mimic-photo is-missing", link);
    }
  }
  return box;
}
function photoPieces(lines, ctx) {
  if (!ctx.photo) return null;
  const pieces = splitPhotos(lines).filter((p) => p.kind === "photos" || p.lines.join("").trim());
  return pieces.some((p) => p.kind === "photos") ? pieces : null;
}
function richText(parent, cls, lines, ctx) {
  const pieces = photoPieces(lines, ctx);
  if (!pieces) return textBlock(parent, cls, lines);
  const box = el(parent, "div", `${cls} has-photos`);
  for (const p of pieces) {
    if (p.kind === "text") el(box, "div", "mimic-text-part", p.lines.join("\n"));
    else photoGroup(box, p.links, ctx);
  }
  return box;
}
function countRow(parent, cls, counts, icons = {}) {
  if (!counts.length) return null;
  const row = el(parent, "div", `mimic-counts ${cls}`);
  for (const c of counts) {
    const item = el(row, "span", `mimic-count is-${c.kind}`);
    if (c.kind === "text") el(item, "span", "mimic-count-key", c.key);
    else svg(item, "mimic-icon", icons[c.kind] ?? ICONS[c.kind]);
    el(item, "span", "mimic-count-value", c.value);
  }
  return row;
}
function renderKakao(items, ctx) {
  const root = el(null, "div", "mimic mimic-kakao");
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.kind === "date") {
      el(el(root, "div", "mimic-kakao-date"), "span", "", it.text);
      continue;
    }
    if (it.kind === "notice") {
      el(el(root, "div", "mimic-kakao-notice"), "span", "", it.text);
      continue;
    }
    const prev = items[i - 1];
    const next = items[i + 1];
    const sameAsPrev = prev?.kind === "msg" && prev.name === it.name;
    const sameAsNext = next?.kind === "msg" && next.name === it.name;
    const showTime = !!it.time && !(sameAsNext && next.kind === "msg" && (next.time === it.time || !next.time));
    const row = el(root, "div", `mimic-kakao-row ${it.mine ? "is-mine" : "is-other"}${sameAsPrev ? " is-cont" : " is-first"}`);
    named(row, it.name);
    if (!it.mine) {
      if (sameAsPrev) el(row, "div", "mimic-avatar-space");
      else avatar(row, "mimic-kakao-avatar", ctx.avatar(it.name));
    }
    const col = el(row, "div", "mimic-kakao-col");
    if (!it.mine && !sameAsPrev) el(col, "div", "mimic-kakao-name", it.name);
    const line = el(col, "div", "mimic-kakao-line");
    const pieces = photoPieces(it.lines, ctx);
    if (pieces) {
      const stack = el(line, "div", "mimic-kakao-stack");
      for (const p of pieces) {
        if (p.kind === "text") textBlock(stack, "mimic-kakao-bubble", p.lines);
        else photoGroup(stack, p.links, ctx);
      }
    } else textBlock(line, "mimic-kakao-bubble", it.lines);
    if (it.unread) {
      const meta = el(line, "span", "mimic-kakao-meta");
      el(meta, "span", "mimic-kakao-unread", String(it.unread));
      if (showTime) el(meta, "span", "mimic-kakao-time", it.time);
    } else if (showTime) el(line, "span", "mimic-kakao-time", it.time);
  }
  return root;
}
function fakeIp(seed) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  return `${1 + h % 223}.${(h >>> 8) % 256}`;
}
function etaComment(parent, c, label, reply, ctx) {
  const box = el(parent, "div", `mimic-eta-comment${reply ? " is-reply" : ""}`);
  named(box, label);
  if (reply) svg(box, "mimic-eta-reply-arrow", '<path d="M6 4v8h12M14 8l4 4-4 4"/>');
  const inner = el(box, "div", "mimic-eta-comment-inner");
  const head = el(inner, "div", "mimic-eta-comment-head");
  avatar(head, "mimic-eta-avatar is-small", ctx.avatar(label));
  el(head, "span", `mimic-eta-name${c.writer ? " is-writer" : ""}`, label);
  richText(inner, "mimic-eta-comment-text", c.text.split("\n"), ctx);
  countRow(inner, "mimic-eta-counts is-small", c.counts, { like: THUMB_UP });
}
function renderEta(p, ctx) {
  const root = el(null, "div", "mimic mimic-eta");
  const head = el(root, "div", "mimic-eta-head");
  named(head, "\uC775\uBA85");
  avatar(head, "mimic-eta-avatar", ctx.avatar("\uC775\uBA85"));
  el(head, "span", "mimic-eta-name", "\uC775\uBA85");
  if (p.title) el(root, "div", "mimic-eta-title", p.title);
  if (p.body.length) richText(root, "mimic-eta-body", p.body, ctx);
  countRow(root, "mimic-eta-counts", p.counts, { like: THUMB_UP });
  if (p.comments.length) {
    const list = el(root, "div", "mimic-eta-comments");
    let n = 0;
    const label = (c) => c.writer ? "\uC775\uBA85(\uAE00\uC4F4\uC774)" : `\uC775\uBA85${++n}`;
    for (const c of p.comments) {
      etaComment(list, c, label(c), false, ctx);
      for (const r of c.replies) etaComment(list, r, label(r), true, ctx);
    }
  }
  return root;
}
function dcComment(parent, c, reply, ctx) {
  const box = el(parent, "div", `mimic-dc-comment${reply ? " is-reply" : ""}`);
  const head = el(box, "div", "mimic-dc-comment-head");
  el(head, "span", "mimic-dc-nick", "\u3147\u3147");
  el(head, "span", "mimic-dc-ip", `(${fakeIp(c.text)})`);
  if (c.writer) el(head, "span", "mimic-dc-writer", "\uAE00\uC4F4\uC774");
  richText(box, "mimic-dc-comment-text", c.text.split("\n"), ctx);
  countRow(box, "mimic-dc-counts is-small", c.counts);
}
function renderDc(p, ctx) {
  const root = el(null, "div", "mimic mimic-dc");
  const top = el(root, "div", "mimic-dc-top");
  el(top, "div", "mimic-dc-title", p.title || " ");
  const meta = el(top, "div", "mimic-dc-meta");
  el(meta, "span", "mimic-dc-nick", "\u3147\u3147");
  el(meta, "span", "mimic-dc-ip", `(${fakeIp(p.title + p.body.join(""))})`);
  const view = p.counts.find((c) => c.kind === "view");
  if (view) el(meta, "span", "mimic-dc-view", `\uC870\uD68C ${view.value}`);
  if (p.body.length) richText(root, "mimic-dc-body", p.body, ctx);
  const votes = p.counts.filter((c) => c.kind !== "view");
  if (votes.length) {
    const box = el(root, "div", "mimic-dc-votes");
    for (const c of votes) {
      const v = el(box, "div", `mimic-dc-vote is-${c.kind}`);
      el(v, "div", "mimic-dc-vote-value", c.value);
      el(v, "div", "mimic-dc-vote-key", c.key);
    }
  }
  if (p.comments.length) {
    const total = p.comments.reduce((n, c) => n + 1 + c.replies.length, 0);
    const list = el(root, "div", "mimic-dc-comments");
    el(list, "div", "mimic-dc-comments-head", `\uC804\uCCB4 \uB313\uAE00 ${total}\uAC1C`);
    for (const c of p.comments) {
      dcComment(list, c, false, ctx);
      for (const r of c.replies) dcComment(list, r, true, ctx);
    }
  }
  return root;
}
function whoAvatar(who, ctx) {
  return who.handle && ctx.avatar("@" + who.handle) || who.handle && ctx.avatar(who.handle) || who.name && ctx.avatar(who.name) || null;
}
function whoLine(parent, who) {
  const line = el(parent, "div", "mimic-tw-who");
  if (who.name) el(line, "span", "mimic-tw-name", who.name);
  if (who.handle) el(line, "span", "mimic-tw-handle", "@" + who.handle);
}
function tweet(parent, tw, main, ctx) {
  const fill = (w) => ctx.who ? ctx.who(w) : w;
  const who = fill(tw.who);
  const box = el(parent, "div", `mimic-tw-tweet${main ? " is-main" : " is-reply"}`);
  named(box, who.name, who.handle);
  avatar(box, "mimic-tw-avatar", whoAvatar(who, ctx));
  const col = el(box, "div", "mimic-tw-col");
  whoLine(col, who);
  if (tw.body.length) richText(col, "mimic-tw-body", tw.body, ctx);
  if (tw.quote) {
    const q = el(col, "div", "mimic-tw-quote");
    if (tw.quote.who) {
      const qw = fill(tw.quote.who);
      named(q, qw.name, qw.handle);
      const qh = el(q, "div", "mimic-tw-quote-head");
      avatar(qh, "mimic-tw-avatar is-tiny", whoAvatar(qw, ctx));
      whoLine(qh, qw);
    }
    if (tw.quote.body.length) richText(q, "mimic-tw-quote-body", tw.quote.body, ctx);
  }
  countRow(col, "mimic-tw-counts", tw.counts);
}
function renderTwitter(th, ctx) {
  const root = el(null, "div", "mimic mimic-twitter");
  if (th.main) tweet(root, th.main, true, ctx);
  for (const r of th.replies) tweet(root, r, false, ctx);
  return root;
}
function renderMemo(items, prev, ctx, look) {
  const root = el(null, "div", "mimic mimic-memo");
  const who = (it) => it && it.kind !== "date" ? it.name ?? "\0\uB098" : null;
  let before = prev;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.kind === "date") {
      el(el(root, "div", "mimic-memo-date"), "span", "", it.text);
      before = it;
      continue;
    }
    const mine = it.name === null;
    const first = who(before) !== who(it);
    const row = el(root, "div", `mimic-memo-row ${mine ? "is-mine" : "is-other"}${first ? " is-first" : ""}${it.kind === "memo" ? " is-memo" : ""}`);
    named(row, it.name ?? "\uB098");
    if (!mine && look.showOthers) {
      if (first) avatar(row, "mimic-memo-avatar", ctx.avatar(it.name));
      else el(row, "div", "mimic-memo-avatar-space");
    }
    const col = el(row, "div", "mimic-memo-col");
    if (!mine && look.showOthers && first) el(col, "div", "mimic-memo-name", it.name);
    if (it.kind === "memo") {
      const box = el(col, "div", "mimic-memo-note");
      richText(box, "mimic-memo-note-text", it.lines, ctx);
      el(col, "div", "mimic-memo-shared", "\uAE00\uC774 \uACF5\uC720\uB418\uC5C8\uC2B5\uB2C8\uB2E4");
    } else if (ctx.photo && photoLinks(it.text)) {
      const links = [...photoLinks(it.text)];
      let last = it;
      while (i + 1 < items.length) {
        const nx = items[i + 1];
        const more = nx.kind === "msg" && nx.name === it.name && nx.line === last.line + 1 ? photoLinks(nx.text) : null;
        if (!more || nx.kind !== "msg") break;
        links.push(...more);
        last = nx;
        i++;
      }
      const line = el(col, "div", "mimic-memo-line");
      photoGroup(line, links, ctx);
      if (last.time) el(line, "span", "mimic-memo-time", last.time);
    } else {
      const line = el(col, "div", "mimic-memo-line");
      const b = textBlock(line, "mimic-memo-bubble", [it.text]);
      const color = !mine ? look.people?.[it.name] : void 0;
      if (color) {
        b.style.setProperty("--mm-c", color);
        b.style.setProperty("--mm-t", textOn(color));
      }
      if (it.time) el(line, "span", "mimic-memo-time", it.time);
    }
    before = it;
  }
  return root;
}
function textOn(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return "#111111";
  const n = parseInt(m[1], 16);
  const lin = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const L = 0.2126 * lin(n >> 16) + 0.7152 * lin(n >> 8 & 255) + 0.0722 * lin(n & 255);
  return L > 0.4 ? "#111111" : "#ffffff";
}
function frame(skin, card, look) {
  const wrap = el(null, "div", `mimic-block mimic-block-${skin}`);
  if (look.mode === "light") wrap.classList.add("is-light");
  if (look.mode === "dark") wrap.classList.add("is-dark");
  if (look.transparent) wrap.classList.add("is-transparent");
  if (skin === "kakao" && look.bubble === "outline") wrap.classList.add("is-outline");
  if (skin === "memo") wrap.classList.add(`is-${look.bubble || "round"}`);
  if (look.bg) card.style.setProperty("--mimic-bg-user", look.bg);
  if (look.font) card.style.setProperty("--mimic-font", look.font);
  if (look.width === "full") card.style.setProperty("--mimic-width", "100%");
  else if (look.width && /^\d+$/.test(look.width)) card.style.setProperty("--mimic-width", `${look.width}px`);
  if (look.scale && look.scale !== 100) card.style.zoom = String(look.scale / 100);
  const pre = skin === "kakao" ? "--mk" : skin === "memo" ? "--mm" : "";
  if (pre && look.mine) {
    card.style.setProperty(`${pre}-mine`, look.mine);
    card.style.setProperty(`${pre}-mine-text`, textOn(look.mine));
    card.style.setProperty(`${pre}-mine-line`, look.mine);
  }
  if (pre && look.other) {
    card.style.setProperty(`${pre}-other`, look.other);
    card.style.setProperty(`${pre}-other-text`, textOn(look.other));
    if (skin === "kakao") card.style.setProperty("--mk-line", look.other);
    if (skin === "memo") card.style.setProperty("--mm-other-line", look.other);
  }
  if (skin === "memo" && look.memo) {
    card.style.setProperty("--mm-memo", look.memo);
    card.style.setProperty("--mm-memo-text", textOn(look.memo));
    card.style.setProperty("--mm-memo-line", look.memo);
  }
  if (skin === "memo" && look.rule) card.style.setProperty("--mm-rule", look.rule);
  else if (skin === "memo" && look.memo) {
    const toward = textOn(look.memo) === "#111111" ? "#000000" : "#ffffff";
    card.style.setProperty("--mm-rule", `color-mix(in srgb, ${look.memo} 82%, ${toward})`);
  }
  wrap.appendChild(card);
  return wrap;
}
function renderBlock(skin, source, ctx, look = {}) {
  const wrap = frame(skin, render(skin, source, ctx), look);
  el(wrap, "pre", "mimic-raw", source.replace(/\n$/, ""));
  return wrap;
}
function renderMemoSection(items, prev, ctx, look = {}) {
  return frame("memo", renderMemo(items, prev, ctx, look), look);
}
function render(skin, source, ctx) {
  switch (skin) {
    case "kakao":
      return renderKakao(parseKakao(source), ctx);
    case "eta":
      return renderEta(parseBoard(source), ctx);
    case "dc":
      return renderDc(parseBoard(source), ctx);
    case "twitter":
      return renderTwitter(parseTwitter(source), ctx);
  }
}

// src/main.ts
var THEME_FOLDER = "mimic-themes";
var EXPORT_FOLDER = `${THEME_FOLDER}/\uB0B4\uBCF4\uB0B4\uAE30`;
var isThemePath = (p) => p.startsWith(THEME_FOLDER + "/") && !p.slice(THEME_FOLDER.length + 1).includes("/") && /\.json$/i.test(p);
var IMAGE_FALLBACK_FOLDER = "mimic-images";
var ICON_ID = "mimic-box";
var ICON_SVG = `<g transform="scale(4.1667)" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13V8.5A3 3 0 0 1 6 5.5h12a3 3 0 0 1 3 3V13"/><path d="M3 13h18v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M6.9 13l1.3 2.2 1.3-2.2M14.5 13l1.3 2.2 1.3-2.2"/><rect x="8" y="9.3" width="1.8" height="1.8" fill="currentColor" stroke="none"/><rect x="14.2" y="9.3" width="1.8" height="1.8" fill="currentColor" stroke="none"/><path d="M12 5.5c0-1.3.4-2.4 1.3-3.3"/></g>`;
var THANKS = "\uC288\uD06C\uB9BC / \uC288\uC96C / \uB0B4 3\uBC88 \uC790\uC544 / \uBCF4\uB77C\uAD34\uBB3C";
var FONT_FOLDER = "fonts";
var skinDefaults = (skin) => ({ look: defaultLook(skin), theme: "system", template: "", clock: "12", ownAvatar: "" });
var PRESETS = [
  { id: "system", label: "\uC2DC\uC2A4\uD15C" },
  { id: "light", label: "\uB77C\uC774\uD2B8" },
  { id: "dark", label: "\uB2E4\uD06C" }
];
var isPreset = (id) => id === "system" || id === "light" || id === "dark";
var COLOR_KEYS = ["bg", "mine", "other", "memo", "rule"];
var noColors = (l) => COLOR_KEYS.every((k) => !l[k]);
var presetOf = (l) => noColors(l) ? l.mode : "custom";
function defaults() {
  const skins = {};
  for (const { id } of SKINS) skins[id] = skinDefaults(id);
  return { tab: "kakao", skins, legacyThemes: [], memoScope: [], imageFolder: "", hideThemeFolder: true, hideFontFolder: true, hidePeopleFolder: true, hideImageFolder: true, photoFolder: "", hidePhotoFolder: false, themePeople: true, legacyPeople: {} };
}
var people = cleanPeople;
function loadSettings(saved) {
  const s = defaults();
  if (!saved || typeof saved !== "object") return s;
  if (saved.tab === "all" || SKINS.some(({ id }) => id === saved.tab)) s.tab = saved.tab;
  if (Array.isArray(saved.memoScope)) s.memoScope = saved.memoScope.filter((x) => typeof x === "string");
  if (typeof saved.imageFolder === "string") s.imageFolder = saved.imageFolder;
  if (typeof saved.hideThemeFolder === "boolean") s.hideThemeFolder = saved.hideThemeFolder;
  if (typeof saved.hideFontFolder === "boolean") s.hideFontFolder = saved.hideFontFolder;
  if (typeof saved.hidePeopleFolder === "boolean") s.hidePeopleFolder = saved.hidePeopleFolder;
  if (typeof saved.hideImageFolder === "boolean") s.hideImageFolder = saved.hideImageFolder;
  if (typeof saved.photoFolder === "string") s.photoFolder = saved.photoFolder;
  if (typeof saved.hidePhotoFolder === "boolean") s.hidePhotoFolder = saved.hidePhotoFolder;
  if (typeof saved.themePeople === "boolean") s.themePeople = saved.themePeople;
  const keepOld = (id, list) => {
    if (list.length) s.legacyPeople[id] = list;
  };
  for (const { id } of SKINS) keepOld(id, people(saved.legacyPeople?.[id], id));
  const oldThemes = Array.isArray(saved.legacyThemes) ? saved.legacyThemes : saved.themes;
  if (Array.isArray(oldThemes)) {
    for (const t of oldThemes) {
      if (!t || typeof t.id !== "string" || typeof t.name !== "string") continue;
      const skins = {};
      const ppl = {};
      for (const { id } of SKINS) {
        if (t.skins?.[id]) skins[id] = cleanLook(id, t.skins[id]);
        const list = people(t.people?.[id], id);
        if (list.length) ppl[id] = list;
      }
      const theme = { id: t.id, name: t.name, file: typeof t.file === "string" ? t.file : "", skins };
      if (Object.keys(ppl).length) theme.people = ppl;
      s.legacyThemes.push(theme);
    }
  }
  const isNew = SKINS.some(({ id }) => saved.skins?.[id]?.look);
  for (const { id } of SKINS) {
    const k = s.skins[id];
    const old = saved.skins?.[id] ?? {};
    if (isNew) {
      k.look = cleanLook(id, old.look);
      k.theme = typeof old.theme === "string" ? old.theme : "";
      if (k.theme === "") k.theme = presetOf(k.look);
      else if (!isPreset(k.theme) && k.theme !== "custom" && !isThemePath(k.theme) && !s.legacyThemes.some((t) => t.id === k.theme && t.skins[id])) k.theme = "custom";
      k.template = typeof old.template === "string" ? old.template : "";
      k.ownAvatar = typeof old.ownAvatar === "string" ? old.ownAvatar : isPreset(k.theme) || k.theme === "custom" ? k.look.avatar : "";
      k.clock = old.clock === "24" ? "24" : "12";
      keepOld(id, people(old.people));
      continue;
    }
    const l = k.look;
    if (saved.mode === "light" || saved.mode === "dark") l.mode = saved.mode;
    if (typeof old.bg === "string") l.bg = old.bg;
    else if (typeof saved.bg?.[id] === "string") l.bg = saved.bg[id];
    if (typeof old.transparent === "boolean") l.transparent = old.transparent;
    if (typeof old.template === "string") k.template = old.template;
    if (id === "kakao") {
      if (saved.kakaoBubble === "outline") l.bubble = "outline";
      if (typeof saved.kakaoMine === "string") l.mine = saved.kakaoMine;
      if (typeof saved.kakaoOther === "string") l.other = saved.kakaoOther;
      if (saved.clock === "24") k.clock = "24";
    }
    if (id === "eta" && typeof old.image === "string") l.avatar = old.image;
    if (id === "kakao" || id === "twitter") keepOld(id, people(old.profiles ?? saved.profiles, id));
    k.theme = presetOf(l);
  }
  return s;
}
function isMimicData(o) {
  if (!o || typeof o !== "object") return false;
  if (o.skins && typeof o.skins === "object" && ["kakao", "eta", "dc", "twitter"].some((k) => k in o.skins)) return true;
  return "kakaoBubble" in o || "profiles" in o && "bg" in o;
}
function explorerHideCss(folder) {
  const p = folder.replace(/["\\\n]/g, "");
  return `.nav-folder:has(> .nav-folder-title[data-path="${p}"]) { display: none; }
.nav-folder-title[data-path="${p}"] { display: none; }`;
}
function toggleScope(list, path, on) {
  const rest = list.filter((x) => x.replace(/\/$/, "") !== path);
  return on ? [...rest, path] : rest;
}
var hiddenPath = (p) => p.split("/").some((x) => x.startsWith("."));
var photoTime = (f) => Math.max(f.stat?.ctime ?? 0, f.stat?.mtime ?? 0);
function photoChoices(files, folder, query) {
  const q = query.trim().toLowerCase();
  const dir = folder.replace(/^\/+|\/+$/g, "");
  return files.filter((f) => IMAGE_EXT.test(f.name) && !hiddenPath(f.path)).filter((f) => !dir || f.path.startsWith(dir + "/")).filter((f) => !q || f.name.toLowerCase().includes(q)).sort((a, b) => photoTime(b) - photoTime(a) || a.path.localeCompare(b.path, "ko", { numeric: true }));
}
function photoFolders(files) {
  const out = /* @__PURE__ */ new Set();
  for (const f of files) {
    if (!IMAGE_EXT.test(f.name) || hiddenPath(f.path)) continue;
    const parts = f.path.split("/").slice(0, -1);
    for (let i = 1; i <= parts.length; i++) out.add(parts.slice(0, i).join("/"));
  }
  return [...out].sort((a, b) => a.localeCompare(b, "ko", { numeric: true }));
}
function togglePick(list, path) {
  return list.includes(path) ? list.filter((x) => x !== path) : [...list, path];
}
function movedPath(p, oldPath, newPath) {
  const q = p.replace(/\/$/, "");
  if (q === oldPath) return newPath;
  if (q.startsWith(oldPath + "/")) return newPath + q.slice(oldPath.length);
  return p;
}
function gonePath(p, deleted) {
  const q = p.replace(/\/$/, "");
  return q === deleted || q.startsWith(deleted + "/");
}
function scopeSummary(list) {
  const files = list.filter((x) => /\.md$/i.test(x.trim())).length;
  const folders = list.filter((x) => x.trim() && !/\.md$/i.test(x.trim())).length;
  const parts = [];
  if (folders) parts.push(`\uD3F4\uB354 ${folders}\uAC1C`);
  if (files) parts.push(`\uD30C\uC77C ${files}\uAC1C`);
  return parts.length ? parts.join(", ") : "\uACE0\uB978 \uACF3 \uC5C6\uC74C";
}
var Mimic = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    /** 테마 폴더의 테마 파일들 (볼트에서 읽음) */
    this.themes = [];
    this.themesReady = false;
    /** 내가 테마 폴더에 쓴 글. 바뀌었다는 알림이 이것과 같으면 다시 읽지 않음 */
    this.themeWrites = /* @__PURE__ */ new Map();
    this.settingTab = null;
    this.installedFonts = [];
    // 컴퓨터에 설치된 글꼴 (불러왔을 때만)
    this.snippetFontList = [];
    // 스니펫 CSS의 @font-face (설정 화면을 열 때 읽음)
    this.styleEl = null;
    this.loadedFonts = /* @__PURE__ */ new Set();
    this.memoCache = null;
  }
  async onload() {
    this.settings = loadSettings(await this.loadData() ?? await this.oldData());
    this.people = new PeopleStore(this.peopleIO());
    this.settingTab = new MimicSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);
    (0, import_obsidian.addIcon)(ICON_ID, ICON_SVG);
    this.addRibbonIcon(ICON_ID, "\uBBF8\uBBF9", () => this.openSettings());
    if (typeof document !== "undefined" && document.head) {
      this.styleEl = document.createElement("style");
      this.styleEl.id = "mimic-user-css";
      document.head.appendChild(this.styleEl);
    }
    this.updateCss();
    void this.loadFonts();
    for (const { id, label } of BLOCK_SKINS) {
      this.registerMarkdownCodeBlockProcessor(blockName(id), (source, el2, ctx) => {
        const block = renderBlock(id, source, { avatar: (key) => this.avatarUrl(id, key, ctx.sourcePath), who: (w) => this.fillWho(w), photo: (link) => this.photoUrl(link, ctx.sourcePath) }, this.look(id));
        block.querySelector(".mimic-raw")?.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          this.editBlock(el2, ctx, id, source);
        });
        el2.appendChild(block);
      });
      this.addCommand({
        id: `insert-${id}`,
        name: `${label} \uD2C0 \uB123\uAE30`,
        editorCallback: (editor) => insertText(editor, this.template(id))
      });
    }
    const ws = this.app.workspace;
    const ready = async () => {
      await this.loadPeople();
      try {
        await this.loadThemes();
        await this.migrateThemes();
      } catch (e) {
        console.error("[\uBBF8\uBBF9] \uD14C\uB9C8 \uD3F4\uB354\uB97C \uBABB \uC77D\uC74C", e);
      }
      this.themesReady = true;
      this.settingTab?.refreshIfOpen();
    };
    if (ws.onLayoutReady) ws.onLayoutReady(() => void ready());
    else await ready();
    const vault = this.app.vault;
    if (vault.on) {
      const watch = (f, old) => {
        const path = f.path;
        if (old) this.pathRenamed(old, path);
        if (isPeoplePath(path) || old && isPeoplePath(old)) void this.peopleFileChanged(f, old);
        if (isThemePath(path) || old && isThemePath(old)) void this.themeFileChanged(f, old);
      };
      for (const ev of ["create", "modify", "delete"]) this.registerEvent(vault.on(ev, (f) => {
        if (ev === "delete") this.pathDeleted(f.path);
        watch(f);
      }));
      this.registerEvent(vault.on("rename", (f, old) => watch(f, old)));
    }
    this.registerMarkdownPostProcessor((el2, ctx) => this.memoSection(el2, ctx));
    this.addCommand({
      id: "insert-memo",
      name: "\uC0AC\uACFC\uC758 \uBA54\uBAA8\uC7A5 \uD2C0 \uB123\uAE30",
      editorCallback: (editor) => insertText(editor, this.template("memo"))
    });
    this.addCommand({
      id: "make-guide",
      name: "\uC0AC\uC6A9\uBC95 \uB178\uD2B8 \uB9CC\uB4E4\uAE30",
      callback: () => void this.makeGuide()
    });
    this.addCommand({
      id: "pick-photos",
      name: "\uC0AC\uC9C4 \uB123\uAE30",
      editorCallback: (editor, view) => new PhotoPickModal(this.app, editor, view?.file?.path ?? "").open()
    });
    this.addCommand({
      id: "import-photos",
      name: "\uC0AC\uC9C4 \uAC00\uC838\uC624\uAE30",
      callback: () => {
        const view = this.app.workspace.getActiveViewOfType?.(import_obsidian.MarkdownView);
        const editing = view && view.getMode?.() === "source" ? view : null;
        void this.pickAndImportPhotos(editing?.editor ?? null, editing?.file?.path ?? "");
      }
    });
    this.addCommand({
      id: "make-theme-template",
      name: "\uD14C\uB9C8 \uD30C\uC77C \uD2C0 \uB9CC\uB4E4\uAE30",
      callback: () => void this.makeThemeTemplate()
    });
  }
  /**
   * 칸마다 주석을 단 테마 파일 틀을 라이트·다크 두 파일로 테마 폴더에 만듦.
   * 둘 중 하나라도 이름이 겹치면 두 파일에 같은 번호를 붙임 (짝이 맞게)
   */
  async makeThemeTemplate() {
    await this.ensureFolder(THEME_FOLDER);
    const modes = ["light", "dark"];
    const at = (mode, n2) => (0, import_obsidian.normalizePath)(`${THEME_FOLDER}/${themeTemplateName(mode)}${n2 > 1 ? ` ${n2}` : ""}.json`);
    let n = 1;
    while (modes.some((m) => this.app.vault.getAbstractFileByPath(at(m, n)))) n++;
    const paths = [];
    for (const m of modes) {
      await this.app.vault.create(at(m, n), themeTemplate(m));
      paths.push(at(m, n));
    }
    new import_obsidian.Notice(`\uD14C\uB9C8 \uD30C\uC77C \uD2C0\uC744 \uB9CC\uB4E4\uC5C8\uC2B5\uB2C8\uB2E4: ${paths.join(", ")}
\uD14C\uB9C8 \uBAA9\uB85D\uC5D0 \uBC14\uB85C \uB098\uC635\uB2C8\uB2E4. \uB2E4\uB978 \uD3B8\uC9D1\uAE30\uB85C \uACE0\uCCD0 \uC800\uC7A5\uD558\uBA74 \uADF8 \uD14C\uB9C8\uB3C4 \uBC14\uB01D\uB2C8\uB2E4.`, 1e4);
    if (this.themesReady) {
      await this.syncThemes({ changed: paths });
      this.settingTab?.refreshIfOpen();
    }
    return paths;
  }
  /** 예시가 든 사용법 노트를 볼트 맨 위에 만들고 엶 (같은 이름이 있으면 번호) */
  async makeGuide() {
    let path = `${GUIDE_NAME}.md`;
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = `${GUIDE_NAME} ${n}.md`;
    await this.app.vault.create(path, guideText());
    const file = this.app.vault.getAbstractFileByPath(path);
    const leaf = this.app.workspace.getLeaf?.(true);
    if (leaf && file instanceof import_obsidian.TFile) await leaf.openFile(file, { state: { mode: "preview" } });
    this.app.setting?.close?.();
    return path;
  }
  openSettings() {
    const setting = this.app.setting;
    setting?.open();
    setting?.openTabById(this.manifest?.id ?? "mimic-style");
  }
  /**
   * 1.4.0까지는 id가 mimic이라 설정이 plugins/mimic/data.json에 있었음. 새 폴더에 설정이 없을 때 한 번 읽어 옴.
   * 같은 id를 쓰는 남의 플러그인 설정일 수 있어서, 미믹 설정 모양일 때만 씀
   */
  async oldData() {
    try {
      const vault = this.app.vault;
      const path = (0, import_obsidian.normalizePath)(`${vault.configDir ?? ".obsidian"}/plugins/mimic/data.json`);
      if (!await vault.adapter?.exists(path)) return null;
      const o = JSON.parse(await vault.adapter.read(path));
      return isMimicData(o) ? o : null;
    } catch {
      return null;
    }
  }
  onunload() {
    this.styleEl?.remove();
  }
  // ── 사람 그룹 ───────────────────────────────────────
  peopleIO() {
    const vault = this.app.vault;
    const file = (path) => {
      const f = vault.getAbstractFileByPath((0, import_obsidian.normalizePath)(path));
      return f instanceof import_obsidian.TFile ? f : null;
    };
    return {
      list: async () => {
        const out = [];
        for (const f of vault.getFiles()) if (isPeoplePath(f.path)) out.push({ path: f.path, text: await vault.read(f) });
        return out;
      },
      write: async (path, text) => {
        const f = file(path);
        if (f) await vault.modify(f, text);
        else {
          await this.ensureFolder(PEOPLE_FOLDER);
          await vault.create((0, import_obsidian.normalizePath)(path), text);
        }
      },
      rename: async (from, to) => {
        const f = file(from);
        if (!f) return;
        const fm = this.app.fileManager;
        if (fm?.renameFile) await fm.renameFile(f, (0, import_obsidian.normalizePath)(to));
        else await vault.rename(f, (0, import_obsidian.normalizePath)(to));
      },
      remove: async (path) => {
        const f = file(path);
        if (!f) return;
        const fm = this.app.fileManager;
        if (fm?.trashFile) await fm.trashFile(f);
        else await vault.trash(f, true);
      },
      exists: (path) => !!vault.getAbstractFileByPath((0, import_obsidian.normalizePath)(path))
    };
  }
  /** 사람 그룹 읽기. 옛 설정 속 사람이 남아 있으면 '기본' 그룹으로 옮김 */
  async loadPeople() {
    try {
      await this.people.load();
      const old = this.settings.legacyPeople;
      const skins = Object.keys(old).filter((x) => old[x]?.length);
      if (!skins.length) return;
      for (const x of skins) await this.people.merge(x, old[x], DEFAULT_GROUP);
      this.settings.legacyPeople = {};
      await this.saveData(this.settings);
    } catch (e) {
      console.error("[\uBBF8\uBBF9] \uC0AC\uB78C \uD3F4\uB354\uB97C \uBABB \uC77D\uC74C", e);
    } finally {
      this.rerender();
    }
  }
  /** 사람 파일이 바뀌었다는 알림 (내가 쓴 것이면 무시) */
  async peopleFileChanged(f, old) {
    const path = f.path;
    const gone = !this.app.vault.getAbstractFileByPath(path);
    const text = !gone && f instanceof import_obsidian.TFile ? await this.app.vault.read(f) : null;
    let changed = await this.people.changed(old ?? path, old ? null : text);
    if (!changed && old) changed = await this.people.changed(path, text);
    if (!changed) return;
    this.rerender();
    this.settingTab?.refreshIfOpen();
  }
  // ── 그리기 ─────────────────────────────────────────
  template(skin, now = /* @__PURE__ */ new Date()) {
    const k = this.settings.skins[skin];
    return templateInsert(skin, k.template, now, k.clock);
  }
  look(skin) {
    const k = this.settings.skins[skin];
    const l = k.look;
    const people2 = {};
    for (const p of this.people.list(skin)) if (p.color) people2[p.name.trim()] = p.color;
    return {
      mode: l.mode,
      font: fontCss(l.font),
      bg: l.bg,
      transparent: l.transparent,
      bubble: l.bubble,
      mine: l.mine,
      other: l.other,
      memo: l.memo,
      rule: l.rule,
      showOthers: l.showOthers,
      people: people2,
      width: l.width,
      scale: l.scale
    };
  }
  inMemoScope(path) {
    return this.settings.memoScope.some((raw) => {
      const p = (0, import_obsidian.normalizePath)(raw.trim()).replace(/\/$/, "");
      if (!p || p === "/") return false;
      return path === p || path === p + ".md" || path.startsWith(p + "/");
    });
  }
  memoItems(text) {
    if (this.memoCache?.text !== text) this.memoCache = { text, items: parseMemo(text.split("\n")) };
    return this.memoCache.items;
  }
  memoSection(el2, ctx) {
    if (!this.inMemoScope(ctx.sourcePath)) return;
    const info = ctx.getSectionInfo(el2);
    if (!info) return;
    const items = this.memoItems(info.text);
    const mine = items.filter((it) => it.line >= info.lineStart && it.line <= info.lineEnd);
    if (!mine.length) return;
    let prev = null;
    for (const it of items) if (it.line < info.lineStart) prev = it;
    el2.empty();
    el2.appendChild(renderMemoSection(mine, prev, { avatar: (key) => this.avatarUrl("memo", key, ctx.sourcePath), photo: (link) => this.photoUrl(link, ctx.sourcePath) }, this.look("memo")));
  }
  /** 블록이 들어 있는 편집 화면을 찾아 블록 첫 줄(``` 다음 줄)로 커서 */
  editBlock(el2, ctx, skin, source) {
    const view = this.app.workspace.getLeavesOfType("markdown").map((l) => l.view).find((v) => v instanceof import_obsidian.MarkdownView && v.containerEl.contains(el2));
    if (!view || view.getMode() !== "source") return;
    const editor = view.editor;
    let start = ctx.getSectionInfo(el2)?.lineStart ?? null;
    if (start === null) start = findBlockLine(editor.getValue().split("\n"), blockName(skin), source);
    if (start === null) return;
    const line = Math.min(start + 1, editor.lineCount() - 1);
    editor.setCursor({ line, ch: 0 });
    editor.focus();
  }
  /**
   * 트위터: 짤에 아이디만 썼으면 등록한 이름을, 이름만 썼으면 등록한 아이디를 채움.
   * "[@yupi]"처럼 아이디만 쓰면 이름 자리에도 아이디가 들어와 있으므로 그때도 이름을 바꿈
   */
  fillWho(w) {
    const p = w.handle && this.people.find("twitter", w.handle) || w.name && this.people.find("twitter", w.name);
    if (!p) return w;
    const nameIsHandle = !!w.handle && w.name === w.handle;
    return {
      name: (!w.name || nameIsHandle) && p.name.trim() ? p.name.trim() : w.name,
      handle: w.handle || p.handle || ""
    };
  }
  /** 사진 주소: 그 탭에 등록한 사람(트위터는 @ 있든 없든, 에타는 익명·익명1·글쓴이) → 없으면 그 탭의 기본 프로필 사진 → 없으면 null(사람 모양) */
  avatarUrl(skin, key, sourcePath) {
    const k = this.settings.skins[skin];
    const norm = (s) => s.trim().replace(/^@/, "");
    const want = norm(key);
    const own = !want ? "" : this.people.find(skin, want)?.image || (skin === "eta" && want === "\uC775\uBA85(\uAE00\uC4F4\uC774)" ? this.people.find(skin, "\uAE00\uC4F4\uC774")?.image : "") || "";
    return own && this.imageUrl(own, sourcePath) || this.imageUrl(k.look.avatar, sourcePath);
  }
  imageUrl(raw, sourcePath = "") {
    if (!raw.trim()) return null;
    if (raw.startsWith("data:")) return raw;
    const file = this.imageFile(raw, sourcePath);
    return file ? this.app.vault.getResourcePath(file) : null;
  }
  /** 블록 속 사진 링크 → 그림 주소. 인터넷 주소는 그대로, 볼트 사진은 프로필 사진과 같은 순서로 찾음 */
  photoUrl(link, sourcePath) {
    if (/^https?:\/\//i.test(link)) return link;
    return this.imageUrl(link, sourcePath);
  }
  /** 사진 폴더 경로 (안 정했으면 "") */
  imageDir() {
    const d = (0, import_obsidian.normalizePath)(this.settings.imageFolder.trim());
    return d === "/" ? "" : d;
  }
  /** 사진 가져올 폴더 경로 (안 정했으면 "") */
  photoDir() {
    const d = (0, import_obsidian.normalizePath)(this.settings.photoFolder.trim());
    return d === "/" ? "" : d;
  }
  /**
   * 기기에서 고른 사진 여러 장을 사진 가져올 폴더에 원래 이름으로 저장 (2.11.0).
   * 이름이 겹치면 번호를 붙이고, 내용까지 같은 파일이 이미 있으면 그걸 씀. 그림이 아닌 파일은 건너뜀
   */
  async importPhotos(files) {
    const dir = this.photoDir();
    const saved = [];
    let skipped = 0;
    if (!dir) return { saved, skipped: files.length };
    for (const file of files) {
      const ext = imageExtOf(file);
      if (!ext) {
        skipped++;
        continue;
      }
      const base = file.name.replace(/\.[^.]+$/, "");
      saved.push(await this.saveFile(dir, base, "\uC0AC\uC9C4", ext, new Uint8Array(await file.arrayBuffer()), IMAGE_EXT));
    }
    return { saved, skipped };
  }
  /**
   * 사진 가져오기: 폰은 사진만 받는 고르기 창이라 보통 갤러리가 뜸.
   * 편집 중인 노트(editor)가 있으면 저장한 사진을 고른 순서대로 커서 자리에 한 묶음으로 넣음 (설정 버튼은 저장만)
   */
  async pickAndImportPhotos(editor, sourcePath = "") {
    if (!this.photoDir()) {
      new import_obsidian.Notice("\uC124\uC815\uC5D0\uC11C \uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354\uB97C \uBA3C\uC800 \uC815\uD569\uB2C8\uB2E4.");
      return;
    }
    const files = await pickFiles("image/*", true);
    if (files.length) await this.importFromDevice(files, editor, sourcePath);
  }
  /** 고른 기기 사진을 저장하고, 편집 중인 노트가 있으면 커서 자리에도 넣고 알림 */
  async importFromDevice(files, editor, sourcePath = "") {
    const { saved, skipped } = await this.importPhotos(files);
    if (editor && saved.length) insertText(editor, saved.map((p) => photoLine(this.app, p, sourcePath)).join("\n"));
    new import_obsidian.Notice(`\uC0AC\uC9C4 ${saved.length}\uC7A5\uC744 ${this.photoDir()} \uD3F4\uB354\uC5D0 \uB123\uC5C8\uC2B5\uB2C8\uB2E4.${editor && saved.length ? " \uB178\uD2B8\uC5D0\uB3C4 \uB123\uC5C8\uC2B5\uB2C8\uB2E4." : ""}${skipped ? ` \uADF8\uB9BC\uC774 \uC544\uB2CC \uD30C\uC77C ${skipped}\uAC1C\uB294 \uAC74\uB108\uB6F0\uC5C8\uC2B5\uB2C8\uB2E4.` : ""}`);
  }
  /**
   * 사진 찾기: 적은 경로 그대로 → 사진 폴더 안 그 이름 → (확장자 없이 썼으면) 사진 폴더 안 같은 이름의 그림 → 볼트 전체에서 링크처럼
   */
  imageFile(raw, sourcePath = "") {
    const link = raw.trim().replace(/^!?\[\[/, "").replace(/\]\]$/, "").split("|")[0].trim();
    if (!link) return null;
    const direct = this.app.vault.getAbstractFileByPath(link);
    if (direct instanceof import_obsidian.TFile) return direct;
    const dir = this.imageDir();
    if (dir) {
      const inDir = this.app.vault.getAbstractFileByPath((0, import_obsidian.normalizePath)(`${dir}/${link}`));
      if (inDir instanceof import_obsidian.TFile) return inDir;
      if (!IMAGE_EXT.test(link)) {
        const hit = this.imagesIn(dir).find((f) => f.basename === link);
        if (hit) return hit;
      }
    }
    return this.app.metadataCache.getFirstLinkpathDest(link, sourcePath);
  }
  /** 폴더 바로 안의 그림 파일들 */
  imagesIn(dir) {
    return this.app.vault.getFiles().filter((f) => f.path === `${dir}/${f.name}` && IMAGE_EXT.test(f.name));
  }
  /** 설정 칸에 적을 짧은 이름: 사진 폴더 안이고 이름이 겹치지 않으면 확장자 뺀 이름, 아니면 경로 */
  imageValue(file) {
    const dir = this.imageDir();
    if (dir && file.path === `${dir}/${file.name}` && this.imagesIn(dir).filter((f) => f.basename === file.basename).length === 1) return file.basename;
    return file.path;
  }
  async ensureFolder(path) {
    const parts = path.split("/").filter(Boolean);
    for (let i = 1; i <= parts.length; i++) {
      const p = parts.slice(0, i).join("/");
      if (!this.app.vault.getAbstractFileByPath(p)) await this.app.vault.createFolder(p);
    }
  }
  /** 볼트 파일을 휴지통으로 (옵시디언의 지우기 설정을 따름) */
  async trashFile(f) {
    const fm = this.app.fileManager;
    if (fm?.trashFile) await fm.trashFile(f);
    else await this.app.vault.trash(f, true);
  }
  /**
   * 그림을 사진 폴더(안 정했으면 mimic-images)에 이름 붙여 저장하고 설정 칸에 적을 값을 돌려줌.
   * 같은 이름이 있으면 번호를 붙이고, 내용까지 같은 파일이 이미 있으면 그걸 씀
   */
  async saveImage(name, ext, bytes) {
    const dir = this.imageDir() || IMAGE_FALLBACK_FOLDER;
    const path = await this.saveFile(dir, name.replace(IMAGE_EXT, ""), "\uC0AC\uC9C4", ext || "png", bytes, IMAGE_EXT);
    const file = this.app.vault.getAbstractFileByPath(path);
    return { value: file instanceof import_obsidian.TFile ? this.imageValue(file) : path, path };
  }
  /**
   * 폴더 바로 안에 이름 붙여 저장하고 경로를 돌려줌. 같은 이름(확장자 상관없이 kind에 맞는 파일)이 있으면 번호,
   * 내용까지 같은 파일이 이미 있으면 그걸 씀
   */
  async saveFile(dir, name, fallback, ext, bytes, kind) {
    await this.ensureFolder(dir);
    const base = safeName(name, fallback);
    const e = ext.toLowerCase().replace(/^\./, "");
    const inDir = () => this.app.vault.getFiles().filter((f) => f.path === `${dir}/${f.name}` && kind.test(f.name));
    for (let n = 1; ; n++) {
      const stem = n === 1 ? base : `${base} ${n}`;
      const taken = inDir().filter((f) => f.basename === stem);
      if (!taken.length) {
        const path = (0, import_obsidian.normalizePath)(`${dir}/${stem}.${e}`);
        await this.app.vault.createBinary(path, bytes.slice().buffer);
        return path;
      }
      if (taken.length === 1 && taken[0].extension.toLowerCase() === e && await this.sameBytes(taken[0], bytes)) return taken[0].path;
    }
  }
  async sameBytes(file, bytes) {
    const have = new Uint8Array(await this.app.vault.readBinary(file));
    return have.length === bytes.length && have.every((b, i) => b === bytes[i]);
  }
  // ── 추가 CSS·글꼴 ───────────────────────────────────
  /** 탭마다 추가 CSS를 그 탭 짤 안으로 감싸서 한 군데에. 괄호가 안 맞는 것은 뺌 */
  updateCss() {
    const bad = [];
    const parts = [];
    for (const { id } of SKINS) {
      const css = scopeCss(id, this.settings.skins[id].look.css);
      if (css === null) bad.push(id);
      else if (css) parts.push(css);
    }
    if (this.settings.hideThemeFolder) parts.push(explorerHideCss(THEME_FOLDER));
    if (this.settings.hideFontFolder) parts.push(explorerHideCss(FONT_FOLDER));
    if (this.settings.hidePeopleFolder) parts.push(explorerHideCss(PEOPLE_FOLDER));
    if (this.settings.hideImageFolder) parts.push(explorerHideCss(IMAGE_FALLBACK_FOLDER));
    if (this.settings.hidePhotoFolder && this.photoDir()) parts.push(explorerHideCss(this.photoDir()));
    if (this.styleEl) this.styleEl.textContent = parts.join("\n");
    return bad;
  }
  /**
   * 파일·폴더 이름이 바뀌면 설정에 적힌 경로도 따라감 (2.11.0):
   * 메모장으로 볼 곳, 사진 폴더, 탭에서 고른 글꼴 파일. 테마 파일 안의 글꼴 경로는 그대로
   */
  pathRenamed(oldPath, newPath) {
    const s = this.settings;
    let dirty = false;
    const scope = s.memoScope.map((x) => movedPath(x, oldPath, newPath));
    if (scope.some((x, i) => x !== s.memoScope[i])) {
      s.memoScope = scope;
      dirty = true;
    }
    if (s.imageFolder) {
      const d = movedPath((0, import_obsidian.normalizePath)(s.imageFolder), oldPath, newPath);
      if (d !== (0, import_obsidian.normalizePath)(s.imageFolder)) {
        s.imageFolder = d;
        dirty = true;
      }
    }
    if (s.photoFolder) {
      const d = movedPath((0, import_obsidian.normalizePath)(s.photoFolder), oldPath, newPath);
      if (d !== (0, import_obsidian.normalizePath)(s.photoFolder)) {
        s.photoFolder = d;
        dirty = true;
      }
    }
    for (const { id } of SKINS) {
      const l = s.skins[id].look;
      if (!l.font.startsWith("file:")) continue;
      const p = movedPath(l.font.slice(5), oldPath, newPath);
      if ("file:" + p !== l.font) {
        this.loadedFonts.delete(l.font.slice(5));
        l.font = "file:" + p;
        dirty = true;
      }
    }
    if (dirty) void this.saveSettings().then(() => {
      void this.loadFonts();
      this.settingTab?.refreshIfOpen();
    });
  }
  /**
   * 파일·폴더를 지우면 설정에서도 뺌 (2.11.0): 메모장으로 볼 곳에서 빼고, 사진 폴더는 비우고(볼트 전체에서 찾음),
   * 그 글꼴을 쓰던 탭은 미믹에서 글꼴을 지울 때처럼 기본 글꼴로
   */
  pathDeleted(path) {
    const s = this.settings;
    let dirty = false;
    const scope = s.memoScope.filter((x) => !gonePath(x, path));
    if (scope.length !== s.memoScope.length) {
      s.memoScope = scope;
      dirty = true;
    }
    if (s.imageFolder && gonePath((0, import_obsidian.normalizePath)(s.imageFolder), path)) {
      s.imageFolder = "";
      dirty = true;
    }
    if (s.photoFolder && gonePath((0, import_obsidian.normalizePath)(s.photoFolder), path)) {
      s.photoFolder = "";
      dirty = true;
    }
    for (const { id } of SKINS) {
      const k = s.skins[id];
      if (!k.look.font.startsWith("file:") || !gonePath(k.look.font.slice(5), path)) continue;
      this.loadedFonts.delete(k.look.font.slice(5));
      k.look.font = "";
      if (!isPreset(k.theme)) k.theme = "custom";
      dirty = true;
    }
    if (dirty) void this.saveSettings().then(() => this.settingTab?.refreshIfOpen());
  }
  /** 이 글꼴 파일을 쓰는 곳: 지금 그 글꼴인 탭 이름, 그 글꼴을 담은 테마 이름 */
  fontUsers(path) {
    const v = "file:" + path;
    return {
      tabs: SKINS.filter(({ id }) => this.settings.skins[id].look.font === v).map(({ label }) => label),
      themes: [...new Set(this.themes.filter((t) => Object.values(t.skins).some((l) => l?.font === v)).map((t) => t.name))]
    };
  }
  /**
   * 글꼴 파일들을 휴지통으로. 그 글꼴을 쓰던 탭은 기본 글꼴로 (저장·가져온 테마를 쓰던 탭은 '사용자 설정').
   * 그 글꼴을 담은 테마는 그대로 두니, 고르면 글꼴만 기본으로 보임. 지운 개수
   */
  async removeFontFiles(files) {
    let n = 0;
    for (const f of files) {
      const v = "file:" + f.path;
      for (const { id } of SKINS) {
        const k = this.settings.skins[id];
        if (k.look.font !== v) continue;
        k.look.font = "";
        if (!isPreset(k.theme)) k.theme = "custom";
      }
      await this.trashFile(f);
      this.loadedFonts.delete(f.path);
      n++;
    }
    return n;
  }
  fontFiles() {
    return this.app.vault.getFiles().filter((f) => f.path.startsWith(FONT_FOLDER + "/") && FONT_EXT.test(f.name)).sort((a, b) => a.path.localeCompare(b.path));
  }
  /** 탭에서 고른 볼트 글꼴 파일을 읽어 둠 (한 번만) */
  async loadFonts() {
    for (const { id } of SKINS) {
      const f = this.settings.skins[id].look.font;
      if (!f.startsWith("file:")) continue;
      const path = f.slice(5);
      if (this.loadedFonts.has(path)) continue;
      const file = this.app.vault.getAbstractFileByPath(path);
      if (!(file instanceof import_obsidian.TFile)) continue;
      try {
        const face = new FontFace(fileFamily(path), await this.app.vault.readBinary(file));
        await face.load();
        document.fonts.add(face);
        this.loadedFonts.add(path);
      } catch (e) {
        console.error("[\uBBF8\uBBF9] \uAE00\uAF34\uC744 \uC77D\uC9C0 \uBABB\uD568", path, e);
      }
    }
  }
  /** 컴퓨터에 설치된 글꼴 목록 (컴퓨터판만. 처음 한 번 권한을 물음) */
  async loadInstalledFonts() {
    const q = window.queryLocalFonts;
    if (typeof q !== "function") return false;
    try {
      const list = await q.call(window);
      this.installedFonts = [...new Set(list.map((f) => f.family))].sort((a, b) => a.localeCompare(b, "ko"));
      return true;
    } catch (e) {
      console.error("[\uBBF8\uBBF9] \uC124\uCE58\uB41C \uAE00\uAF34 \uBAA9\uB85D\uC744 \uBABB \uBC1B\uC74C", e);
      return false;
    }
  }
  /** 스니펫 폴더의 CSS에서 @font-face만 읽어 둠. 글꼴이 없는 스니펫은 건너뜀 */
  async loadSnippetFonts() {
    const out = [];
    try {
      const vault = this.app.vault;
      const dir = (0, import_obsidian.normalizePath)(`${vault.configDir ?? ".obsidian"}/snippets`);
      const adapter = vault.adapter;
      if (typeof adapter?.list !== "function" || !await adapter.exists(dir)) return this.snippetFontList = out;
      const { files } = await adapter.list(dir);
      for (const path of [...files].sort()) {
        if (!/\.css$/i.test(path)) continue;
        const name = path.replace(/^.*\//, "");
        try {
          for (const f of snippetFonts(await adapter.read(path), name)) if (!out.some((x) => x.family === f.family)) out.push(f);
        } catch (e) {
          console.error("[\uBBF8\uBBF9] \uC2A4\uB2C8\uD3AB\uC744 \uC77D\uC9C0 \uBABB\uD568", path, e);
        }
      }
    } catch (e) {
      console.error("[\uBBF8\uBBF9] \uC2A4\uB2C8\uD3AB \uBAA9\uB85D\uC744 \uBABB \uBC1B\uC74C", e);
    }
    return this.snippetFontList = out;
  }
  /** 그 스니펫이 켜져 있는지 (옵시디언이 안 알려 주면 null) */
  snippetOn(file) {
    const set = this.app.customCss?.enabledSnippets;
    return set && typeof set.has === "function" ? set.has(file.replace(/\.css$/i, "")) : null;
  }
  /**
   * 글꼴 값 → 파일에 담을 글꼴. 볼트 글꼴 파일 → 스니펫에 박힌 글꼴 → (컴퓨터판) 설치된 글꼴 순. 못 담으면 null
   */
  async fontForBundle(value) {
    if (value.startsWith("file:")) {
      const file = this.app.vault.getAbstractFileByPath(value.slice(5));
      if (!(file instanceof import_obsidian.TFile)) return null;
      const data = fontDataUrl(new Uint8Array(await this.app.vault.readBinary(file)));
      return data ? { name: file.basename, data } : null;
    }
    if (!value.startsWith("name:")) return null;
    const family = value.slice(5);
    if (!this.snippetFontList.length) await this.loadSnippetFonts();
    const snip = this.snippetFontList.find((f) => f.family === family && f.data);
    if (snip?.data) return { name: family, data: snip.data };
    const q = typeof window !== "undefined" ? window.queryLocalFonts : void 0;
    if (typeof q !== "function") return null;
    try {
      const list = await q.call(window);
      const same = list.filter((f) => f.family === family);
      const pick = same.find((f) => /^(regular|normal|book|roman)$/i.test(f.style)) ?? same[0];
      if (!pick) return null;
      const data = fontDataUrl(new Uint8Array(await (await pick.blob()).arrayBuffer()));
      return data ? { name: family, data } : null;
    } catch (e) {
      console.error("[\uBBF8\uBBF9] \uC124\uCE58\uB41C \uAE00\uAF34\uC744 \uBABB \uC77D\uC74C", family, e);
      return null;
    }
  }
  // ── 테마 ───────────────────────────────────────────
  // 테마는 mimic-themes 폴더 바로 안의 .json 파일. 탭 설정에는 쓰는 테마 파일의 경로만 적고,
  // 고르면 그 겉모양을 탭에 옮겨 씀. 글꼴·사진은 각 폴더의 파일을 볼트 경로로 가리킴
  themesFor(skin) {
    return this.themes.filter((t) => t.skins[skin]);
  }
  /** 테마 폴더를 다시 읽음 */
  async loadThemes() {
    const skins = SKINS.map((x) => x.id);
    const list = [];
    for (const f of this.app.vault.getFiles()) {
      if (!isThemePath(f.path)) continue;
      try {
        const t = readThemeFile(await this.app.vault.read(f), f.path, skins, f.path);
        if (t) list.push(t);
      } catch (e) {
        console.error("[\uBBF8\uBBF9] \uD14C\uB9C8 \uD30C\uC77C\uC744 \uBABB \uC77D\uC74C", f.path, e);
      }
    }
    this.themes = list.sort((a, b) => a.name.localeCompare(b.name) || a.file.localeCompare(b.file));
  }
  /**
   * 테마 폴더를 다시 읽고 탭을 맞춤.
   * changed: 그 테마를 쓰던 탭에 새 모양을 옮김 / gone: 지워진 파일, 쓰던 탭은 지금 모양 그대로 '사용자 설정' /
   * renamed: 쓰던 탭이 새 경로를 가리키게. 볼트를 막 열었을 때 아직 동기화 안 된 파일 때문에 탭이 바뀌지 않게,
   * 목록에 없는 파일은 지워졌다고 알려 줄 때만 뺌
   */
  async syncThemes(o = {}) {
    await this.loadThemes();
    for (const { id } of SKINS) {
      const k = this.settings.skins[id];
      if (o.renamed && k.theme === o.renamed[0]) k.theme = o.renamed[1];
      const t = this.themes.find((x) => x.id === k.theme);
      if (o.gone?.includes(k.theme) && !t) k.theme = "custom";
      else if (o.changed?.includes(k.theme) || o.renamed && k.theme === o.renamed[1]) {
        if (t?.skins[id]) k.look = this.themeLook(id, t);
        else k.theme = "custom";
      }
    }
  }
  /** 테마 파일이 바뀌었다는 알림 (다른 기기·직접 고침·이름 바꿈·지움). 내가 방금 쓴 그대로면 무시 */
  async themeFileChanged(f, old) {
    if (!this.themesReady) return;
    const path = f.path;
    if (old) await this.syncThemes({ renamed: [old, path] });
    else if (f instanceof import_obsidian.TFile && this.app.vault.getAbstractFileByPath(path)) {
      if (this.themeWrites.get(path) === await this.app.vault.read(f)) return;
      await this.syncThemes({ changed: [path] });
    } else {
      if (!this.themes.some((t) => t.id === path) && !SKINS.some(({ id }) => this.settings.skins[id].theme === path)) return;
      await this.syncThemes({ gone: [path] });
    }
    await this.saveSettings();
    this.settingTab?.refreshIfOpen();
  }
  /** 테마 폴더에 글을 씀 (있으면 바꿈). 쓴 글은 기억해서, 바뀌었다는 알림이 와도 다시 읽지 않음 */
  async writeThemeText(path, text) {
    this.themeWrites.set(path, text);
    const f = this.app.vault.getAbstractFileByPath(path);
    if (f instanceof import_obsidian.TFile) {
      if (await this.app.vault.read(f) !== text) await this.app.vault.modify(f, text);
    } else {
      await this.ensureFolder(THEME_FOLDER);
      await this.app.vault.create(path, text);
    }
  }
  /**
   * 테마 파일 글을 테마 폴더에 두고 경로를 돌려줌. 이름은 want가 .json 파일 이름이면 그것, 아니면 테마 이름.
   * 같은 이름 파일이 내용까지 같으면 그대로 쓰고, replace면 같은 테마 이름이 든 파일은 새 내용으로 바꿈(고친 판을 다시 가져올 때),
   * 아니면 번호를 붙임
   */
  async placeThemeFile(text, want, themeName, replace = true) {
    const base = /\.json$/i.test(want) ? safeName(want.replace(/^.*\//, "").replace(/\.json$/i, ""), "") : "";
    const stem = base || safeName(themeName, "\uD14C\uB9C8");
    for (let n = 1; ; n++) {
      const path = (0, import_obsidian.normalizePath)(`${THEME_FOLDER}/${stem}${n > 1 ? ` ${n}` : ""}.json`);
      const f = this.app.vault.getAbstractFileByPath(path);
      if (!f) {
        await this.writeThemeText(path, text);
        return path;
      }
      if (!(f instanceof import_obsidian.TFile)) continue;
      const old = await this.app.vault.read(f);
      if (old === text) return path;
      if (replace && this.readBundleText(old, f.name)?.name === themeName) {
        await this.writeThemeText(path, text);
        return path;
      }
    }
  }
  /** 테마 파일에 넣을 겉모양: data: 주소로 담긴 기본 프로필 사진은 사진 폴더에 파일로 풀고 그 경로로 */
  async vaultLooks(name, looks) {
    const out = {};
    for (const [s, l] of Object.entries(looks)) {
      const img = l.avatar.startsWith("data:") ? decodeDataUrl(l.avatar) : null;
      out[s] = { ...l, avatar: img ? (await this.saveImage(name || "\uD14C\uB9C8", img.ext, img.bytes)).value : l.avatar };
    }
    return out;
  }
  async readThemeBundle(path) {
    const f = this.app.vault.getAbstractFileByPath(path);
    return f instanceof import_obsidian.TFile ? this.readBundleText(await this.app.vault.read(f), f.name) : null;
  }
  /**
   * 1.x~2.7의 설정 안 테마를 테마 폴더의 파일로 옮김 (한 번만). 가져온 테마의 원래 파일이 테마 폴더에 그대로 있으면 그 파일을,
   * 아니면 새 파일을 씀. 탭이 쓰던 테마는 그 파일 경로로 바꿈
   */
  async migrateThemes() {
    const old = this.settings.legacyThemes;
    if (!old.length) return;
    const map = /* @__PURE__ */ new Map();
    for (const t of old) {
      try {
        const looks = await this.vaultLooks(t.name, t.skins);
        const direct = t.file ? (0, import_obsidian.normalizePath)(`${THEME_FOLDER}/${t.file}`) : "";
        const b0 = direct ? await this.readThemeBundle(direct) : null;
        const text = bundleText({ ...b0 ?? emptyBundle(t.name), name: t.name, looks, people: t.people ?? {}, fonts: {} });
        if (b0 && b0.name === t.name) {
          await this.writeThemeText(direct, text);
          map.set(t.id, direct);
        } else map.set(t.id, await this.placeThemeFile(text, t.file || `${t.name}.json`, t.name));
      } catch (e) {
        console.error("[\uBBF8\uBBF9] \uD14C\uB9C8\uB97C \uD30C\uC77C\uB85C \uBABB \uC62E\uAE40", t.name, e);
      }
    }
    for (const { id } of SKINS) {
      const k = this.settings.skins[id];
      if (map.has(k.theme)) k.theme = map.get(k.theme);
      else if (!isPreset(k.theme) && k.theme !== "custom" && !isThemePath(k.theme)) k.theme = "custom";
    }
    this.settings.legacyThemes = [];
    await this.syncThemes();
    await this.saveData(this.settings);
  }
  /**
   * 겉모양 값 하나 바꾸기. 색을 바꾸면 '사용자 설정'.
   * 글꼴·모양 같은 건 시스템·라이트·다크면 그대로 두고, 저장한 테마를 쓰던 중이면 '사용자 설정'
   */
  setLook(skin, key, value) {
    const k = this.settings.skins[skin];
    if (key === "avatar") k.ownAvatar = value;
    if (k.look[key] === value) return;
    k.look[key] = value;
    if (COLOR_KEYS.includes(key)) {
      k.theme = presetOf(k.look) !== "custom" && (isPreset(k.theme) || k.theme === "custom") ? k.look.mode : "custom";
    } else if (!isPreset(k.theme)) k.theme = "custom";
  }
  /** 시스템·라이트·다크: 그 밝기의 기본색으로(직접 고른 색만 지움) / 테마 파일: 그 모양 그대로 */
  async applyTheme(skin, id) {
    const k = this.settings.skins[skin];
    if (id === "custom") return;
    if (isPreset(id)) {
      if (!isPreset(k.theme)) {
        const { scale, transparent, width, showOthers } = k.look;
        k.look = { ...defaultLook(skin), avatar: k.ownAvatar, scale, transparent, width, showOthers };
      }
      k.look.mode = id;
      for (const c of COLOR_KEYS) k.look[c] = "";
      k.theme = id;
      return;
    }
    const t = this.themes.find((x) => x.id === id);
    if (!t?.skins[skin]) return;
    k.look = this.themeLook(skin, t);
    k.theme = id;
    const ppl = t.people?.[skin];
    if (ppl?.length && this.settings.themePeople) await this.people.merge(skin, ppl, t.name);
  }
  /** 테마의 그 탭 모양. 테마에 기본 프로필 사진이 없으면 내가 고른 사진을 씀 */
  themeLook(skin, t) {
    const l = { ...t.skins[skin] };
    if (!l.avatar) l.avatar = this.settings.skins[skin].ownAvatar;
    return l;
  }
  /** 탭 초기화: 모양·색·글꼴·추가 CSS·틀·시간 형식. 사람 목록·적용할 곳·테마 파일은 남김 */
  resetSkin(skin) {
    const k = this.settings.skins[skin];
    k.look = defaultLook(skin);
    k.ownAvatar = "";
    k.theme = "system";
    k.template = "";
    k.clock = "12";
  }
  /**
   * 지금 탭 모양을 이름 붙여 테마 파일로 저장. 같은 이름의 테마가 있으면(지금 쓰는 테마 먼저) 그 파일에 이 탭 모양을 넣거나 바꿈.
   * withPeople이면 지금 사람 목록도 담아서, 나중에 그 테마를 고르면 사람 목록에 더해짐
   */
  async saveTheme(skin, name, withPeople = false) {
    const k = this.settings.skins[skin];
    const cur = this.themes.find((x) => x.id === k.theme && x.name === name) ?? this.themes.find((x) => x.name === name);
    const b = (cur ? await this.readThemeBundle(cur.file) : null) ?? emptyBundle(name);
    b.name = name;
    b.looks = await this.vaultLooks(name, { ...b.looks, [skin]: { ...k.look } });
    const ppl = this.people.list(skin).map((p) => ({ ...p }));
    if (withPeople && ppl.length) b.people = { ...b.people, [skin]: ppl };
    else delete b.people[skin];
    const text = bundleText(b);
    let path;
    if (cur) {
      path = cur.file;
      await this.writeThemeText(path, text);
    } else path = await this.placeThemeFile(text, `${name}.json`, name, false);
    await this.syncThemes({ changed: [path] });
    k.theme = path;
    return this.themes.find((x) => x.id === path) ?? null;
  }
  /** 이 탭에서만 테마를 뺌 (파일에서 그 탭 모양을 지움). 어느 탭 모양도 안 남으면 파일째 휴지통으로 */
  async deleteTheme(skin, id) {
    const t = this.themes.find((x) => x.id === id);
    const f = t ? this.app.vault.getAbstractFileByPath(t.file) : null;
    if (!t || !(f instanceof import_obsidian.TFile)) return;
    const b = this.readBundleText(await this.app.vault.read(f), f.name);
    if (!b) return;
    delete b.looks[skin];
    delete b.people[skin];
    if (!Object.keys(b.looks).length) {
      await this.trashFile(f);
      await this.syncThemes({ gone: [t.file] });
      return;
    }
    await this.writeThemeText(t.file, bundleText(b));
    await this.syncThemes({ changed: [t.file] });
  }
  /** 테마 파일을 휴지통으로. 그 테마를 쓰던 탭은 지금 모양 그대로 '사용자 설정'. 지운 개수 */
  async removeThemes(idList) {
    const gone = [];
    for (const id of new Set(idList)) {
      const t = this.themes.find((x) => x.id === id);
      const f = t ? this.app.vault.getAbstractFileByPath(t.file) : null;
      if (!(f instanceof import_obsidian.TFile)) continue;
      await this.trashFile(f);
      gone.push(t.file);
    }
    if (gone.length) await this.syncThemes({ gone });
    return gone.length;
  }
  readBundleText(text, fileName) {
    return readBundle(text, fileName, SKINS.map((x) => x.id));
  }
  /**
   * 묶음 파일에서 고른 것만 들임.
   * - 겉모양: 테마 폴더에 테마 파일로 (바로 바꾸지는 않음). 담겨 온 글꼴은 글꼴 폴더, 기본 프로필 사진은 사진 폴더에 파일로 풀고
   *   테마 파일에는 그 볼트 경로만 적음. 사람도 고르면 테마에 붙어서 그 테마를 고를 때 더해짐.
   *   테마 폴더 바로 안의 파일을 가져오면 그 파일을 이렇게 고쳐 쓰고, 다른 곳(기기·붙여넣기·볼트 다른 폴더)이면 테마 폴더에 새로 둠
   * - 사람: 겉모양 없이 가져오면 바로 사람 목록에. 담겨 온 그림은 사진 폴더에 파일로 풀어 둠
   * - 틀·시간 형식: 그 탭 것을 바꿈 / 적용할 곳: 더함
   */
  async importBundle(b, src, parts) {
    const want = new Set(parts.filter((p) => bundleParts(b).includes(p)));
    const ppl = {};
    let count = 0;
    if (want.has("people")) {
      for (const { id } of SKINS) {
        const list = b.people[id];
        if (!list?.length) continue;
        ppl[id] = [];
        for (const p of list) {
          const img = decodeDataUrl(p.image);
          const image = img ? (await this.saveImage(p.name.replace(/^@/, ""), img.ext, img.bytes)).value : p.image;
          ppl[id].push({ ...p, image });
          count++;
        }
      }
    }
    let theme = null;
    let fonts = 0;
    if (want.has("looks")) {
      const looks = {};
      for (const { id } of SKINS) if (b.looks[id]) looks[id] = { ...b.looks[id] };
      if (want.has("fonts")) {
        for (const [key, f] of Object.entries(b.fonts)) {
          const font = decodeFontUrl(f.data);
          if (!font) continue;
          const path2 = await this.saveFile(FONT_FOLDER, f.name, "\uAE00\uAF34", font.ext, font.bytes, FONT_EXT);
          for (const l of Object.values(looks)) if (l.font === key) l.font = "file:" + path2;
          fonts++;
        }
      }
      const text = bundleText({ ...b, looks: await this.vaultLooks(b.name, looks), people: ppl, fonts: {} });
      let path;
      if (src.path && isThemePath(src.path)) {
        path = src.path;
        await this.writeThemeText(path, text);
      } else path = await this.placeThemeFile(text, src.name, b.name);
      await this.syncThemes({ changed: [path] });
      theme = this.themes.find((t) => t.id === path) ?? null;
    } else {
      for (const { id } of SKINS) if (ppl[id]) await this.people.merge(id, ppl[id], b.name || DEFAULT_GROUP);
    }
    for (const { id } of SKINS) {
      if (want.has("templates") && typeof b.templates[id] === "string") this.settings.skins[id].template = b.templates[id];
      if (want.has("clocks") && b.clocks[id]) this.settings.skins[id].clock = b.clocks[id];
    }
    if (want.has("memoScope") && b.memoScope) {
      for (const x of b.memoScope) this.settings.memoScope = toggleScope(this.settings.memoScope, x.replace(/\/$/, ""), true);
    }
    return { theme, people: count, fonts };
  }
  /** 고른 탭들의 지금 모양을 파일 하나로 (겉모양만) */
  async exportTheme(name, skins) {
    return this.exportBundle(name, skins, ["looks"]);
  }
  /** 고른 탭·고른 것을 볼트의 테마 폴더에 파일로 */
  async exportBundle(name, skins, parts) {
    return this.saveBundle((await this.buildBundle(name, skins, parts)).bundle);
  }
  /**
   * 고른 탭·고른 것으로 묶음 만들기 (사람은 keepPerson이 있으면 고른 사람만). 기본 프로필 사진·사람 사진은 그림째,
   * 글꼴 파일을 고르면 겉모양이 쓰는 글꼴도 파일째 담음 (못 담은 글꼴 이름은 missing)
   */
  async buildBundle(name, skins, parts, keepPerson) {
    const b = emptyBundle(name);
    const missing = [];
    const want = new Set(parts);
    for (const s of skins) {
      const k = this.settings.skins[s];
      if (want.has("looks")) {
        const l = { ...k.look };
        if (l.avatar && !l.avatar.startsWith("data:")) l.avatar = await this.dataUrl(l.avatar) ?? "";
        b.looks[s] = l;
      }
      if (want.has("people") && hasPeople(s)) {
        const list = [];
        for (const p of this.people.list(s)) {
          if (keepPerson && !keepPerson(p)) continue;
          const image = p.image.trim() && !p.image.startsWith("data:") ? await this.dataUrl(p.image) ?? "" : p.image;
          list.push({ ...p, image });
        }
        if (list.length) b.people[s] = list;
      }
      if (want.has("templates") && k.template.trim()) b.templates[s] = k.template;
      if (want.has("clocks") && (s === "kakao" || s === "memo")) b.clocks[s] = k.clock;
    }
    if (want.has("memoScope") && skins.includes("memo") && this.settings.memoScope.length) b.memoScope = [...this.settings.memoScope];
    if (want.has("fonts") && want.has("looks")) {
      for (const v of new Set(Object.values(b.looks).map((l) => l.font))) {
        if (!v || v === "@mimic") continue;
        const f = await this.fontForBundle(v);
        if (f) b.fonts[v] = f;
        else missing.push(v.replace(/^(file|name):/, "").replace(/^.*\//, ""));
      }
    }
    return { bundle: b, missing };
  }
  bundleFileName(b) {
    return `${safeName(b.name, "\uD14C\uB9C8")}.json`;
  }
  /** 내보낸 묶음을 내보내기 폴더에 저장 (같은 이름이면 번호). 테마 폴더 바로 안이 아니라 테마 목록에 겹쳐 나오지 않음 */
  async saveBundle(b) {
    const safe = safeName(b.name, "\uD14C\uB9C8");
    await this.ensureFolder(EXPORT_FOLDER);
    let path = (0, import_obsidian.normalizePath)(`${EXPORT_FOLDER}/${safe}.json`);
    for (let n = 2; this.app.vault.getAbstractFileByPath(path); n++) path = (0, import_obsidian.normalizePath)(`${EXPORT_FOLDER}/${safe} ${n}.json`);
    await this.app.vault.create(path, bundleText(b));
    return path;
  }
  /**
   * 공유: 기기의 공유 창 → (컴퓨터판) 내려받기 → (공유 창이 없는 폰) 볼트에 저장하고 글꼴 뺀 내용을 클립보드에
   */
  async shareBundle(b) {
    const name = this.bundleFileName(b);
    const text = bundleText(b);
    const nav = typeof navigator !== "undefined" ? navigator : null;
    if (typeof File !== "undefined" && nav?.share) {
      const file = new File([text], name, { type: "application/json" });
      if (!nav.canShare || nav.canShare({ files: [file] })) {
        try {
          await nav.share({ files: [file], title: b.name });
          return { how: "shared" };
        } catch (e) {
          if (e?.name === "AbortError") return { how: "cancelled" };
          console.error("[\uBBF8\uBBF9] \uACF5\uC720 \uCC3D\uC744 \uBABB \uC5F6", e);
        }
      }
    }
    if (import_obsidian.Platform.isDesktopApp && typeof document !== "undefined" && typeof Blob !== "undefined") {
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1e4);
      return { how: "downloaded" };
    }
    const path = await this.saveBundle(b);
    let copied = false;
    try {
      await nav?.clipboard?.writeText(bundleText({ ...b, fonts: {} }));
      copied = !!nav?.clipboard?.writeText;
    } catch (e) {
      console.error("[\uBBF8\uBBF9] \uD074\uB9BD\uBCF4\uB4DC\uC5D0 \uBABB \uB123\uC74C", e);
    }
    return { how: "saved", path, copied };
  }
  async dataUrl(raw) {
    const file = this.imageFile(raw);
    if (!file) return null;
    const bytes = new Uint8Array(await this.app.vault.readBinary(file));
    let bin = "";
    for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
    const ext = file.extension.toLowerCase();
    const mime = ext === "svg" ? "image/svg+xml" : ext === "jpg" ? "image/jpeg" : `image/${ext}`;
    return `data:${mime};base64,${btoa(bin)}`;
  }
  async saveSettings() {
    await this.saveData(this.settings);
    this.updateCss();
    await this.loadFonts();
    this.rerender();
  }
  /** 읽기 모드 화면을 다시 그림 (설정이 바뀌었을 때) */
  rerender() {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const v = leaf.view;
      if (v instanceof import_obsidian.MarkdownView) v.previewMode?.rerender(true);
    }
  }
};
var hasPeople = (s) => s !== "dc";
var CSS_HINT = {
  kakao: '[data-name="\uBBFC\uC9C0"] .mimic-kakao-bubble { border-radius: 0; }',
  twitter: '[data-handle="yupi"] .mimic-tw-name { color: hotpink; }',
  memo: '[data-name="\uBBFC\uC9C0"] .mimic-memo-bubble { border-radius: 4px; }',
  eta: ".mimic-person { color: pink; }",
  dc: ".mimic-dc-nick { color: pink; }"
};
function photoLine(app, path, sourcePath) {
  const fm = app.fileManager;
  const f = app.vault.getAbstractFileByPath(path);
  const link = f instanceof import_obsidian.TFile && fm?.generateMarkdownLink ? fm.generateMarkdownLink(f, sourcePath) : `[[${path}]]`;
  return link.startsWith("!") ? link : "!" + link;
}
function imageExtOf(file) {
  const ext = (/\.([a-z0-9]+)$/i.exec(file.name)?.[1] ?? file.type.replace(/^image\//, "").replace("jpeg", "jpg").replace("svg+xml", "svg")).toLowerCase();
  return IMAGE_EXT.test("." + ext) ? ext : "";
}
function pickFile(accept) {
  return pickFiles(accept, false).then((list) => list[0] ?? null);
}
async function pickFiles(accept, multiple = true) {
  const native = await pickNative(accept, multiple);
  if (native) return native;
  return new Promise((resolve) => {
    if (typeof document === "undefined" || !document.createElement) return resolve([]);
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.multiple = multiple;
    input.onchange = () => resolve(Array.from(input.files ?? []));
    input.click();
  });
}
var IMAGE_PICK_EXT = ["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "svg"];
var MIME_BY_EXT = {
  json: "application/json",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  gif: "image/gif",
  webp: "image/webp",
  avif: "image/avif",
  bmp: "image/bmp",
  svg: "image/svg+xml"
};
async function pickNative(accept, multiple) {
  if (!import_obsidian.Platform.isDesktopApp) return null;
  let remote, fs, path;
  try {
    const req = window.require;
    remote = req("@electron/remote");
    fs = req("fs");
    path = req("path");
  } catch {
    return null;
  }
  if (!remote?.dialog?.showOpenDialog || !fs?.promises) return null;
  const image = accept.startsWith("image/");
  const exts = image ? IMAGE_PICK_EXT : accept.split(",").map((x) => x.trim()).filter((x) => x.startsWith(".")).map((x) => x.slice(1));
  const filters = [
    ...exts.length ? [{ name: image ? "\uC0AC\uC9C4" : exts.map((x) => "." + x).join(", "), extensions: exts }] : [],
    { name: "\uBAA8\uB4E0 \uD30C\uC77C", extensions: ["*"] }
  ];
  let res;
  try {
    const owner = remote.BrowserWindow?.getFocusedWindow?.() ?? remote.getCurrentWindow();
    res = await remote.dialog.showOpenDialog(owner, {
      properties: multiple ? ["openFile", "multiSelections"] : ["openFile"],
      filters
    });
  } catch {
    return null;
  }
  if (res.canceled || !res.filePaths?.length) return [];
  const out = [];
  for (const p of res.filePaths) {
    const buf = await fs.promises.readFile(p);
    const name = path.basename(p);
    const ext = name.split(".").pop()?.toLowerCase() ?? "";
    out.push(new File([buf], name, { type: MIME_BY_EXT[ext] ?? "" }));
  }
  return out;
}
function insertText(editor, text) {
  const cur = editor.getCursor();
  const before = editor.getLine(cur.line).slice(0, cur.ch);
  editor.replaceSelection((before.trim() ? "\n" : "") + text);
}
var DEFAULT_COLORS = {
  light: {
    kakao: { bg: "#bacee0", mine: "#fee500", other: "#ffffff" },
    eta: { bg: "#ffffff" },
    dc: { bg: "#ffffff" },
    twitter: { bg: "#ffffff" },
    memo: { bg: "#f4f1ea", mine: "#ffd84d", other: "#ffffff", memo: "#fff6bf", rule: "#e2d383" }
  },
  dark: {
    kakao: { bg: "#2a2d31", mine: "#fee500", other: "#3b3f45" },
    eta: { bg: "#1c1c1e" },
    dc: { bg: "#1e1f22" },
    twitter: { bg: "#000000" },
    memo: { bg: "#1f1f1f", mine: "#ffd84d", other: "#333335", memo: "#3d3826", rule: "#6b6349" }
  }
};
function looksDark(mode) {
  if (mode === "dark") return true;
  if (mode === "light") return false;
  return typeof document !== "undefined" && !!document.body?.classList?.contains("theme-dark");
}
function defaultColor(skin, key, mode) {
  return DEFAULT_COLORS[looksDark(mode) ? "dark" : "light"][skin][key] ?? "#ffffff";
}
var MimicSettingTab = class extends import_obsidian.PluginSettingTab {
  // 이번에 설정 화면을 연 동안 스니펫 글꼴을 읽었는지
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
    this.typingFont = false;
    this.snippetsRead = false;
    this.save = () => this.plugin.saveSettings();
    /** 열려 있는 그룹 (닫으면 그룹 이름 줄만 보임). 기기마다 따로라 설정에 안 남김 */
    this.closedGroups = /* @__PURE__ */ new Set();
  }
  hide() {
    this.snippetsRead = false;
  }
  display() {
    if (!this.snippetsRead) {
      this.snippetsRead = true;
      void this.plugin.loadSnippetFonts().then((list) => {
        if (list.length) this.display();
      });
    }
    const { containerEl } = this;
    containerEl.addClass("mimic-settings");
    const s = this.plugin.settings;
    const top = containerEl.scrollTop;
    containerEl.empty();
    const bar = containerEl.createDiv({ cls: "mimic-tabs" });
    for (const { id, label } of [{ id: "all", label: "\uC804\uCCB4" }, ...SKINS]) {
      const b = bar.createEl("button", { cls: "mimic-tab", text: label });
      if (id === s.tab) b.addClass("is-active");
      b.onclick = async () => {
        if (s.tab === id) return;
        s.tab = id;
        this.typingFont = false;
        await this.plugin.saveData(s);
        this.display();
        containerEl.scrollTop = 0;
      };
    }
    const body = containerEl.createDiv();
    if (s.tab === "all") this.allTab(body);
    else this.skinTab(body, s.tab);
    containerEl.scrollTop = top;
  }
  /** 겉모양 하나 바꾸고 저장 (테마 칸이 바뀌면 다시 그림) */
  async set(skins, key, value, redraw = false) {
    const before = skins.map((x) => this.plugin.settings.skins[x].theme).join();
    for (const x of skins) this.plugin.setLook(x, key, value);
    await this.save();
    if (redraw || before !== skins.map((x) => this.plugin.settings.skins[x].theme).join()) this.display();
  }
  /** 너비·배율 (여러 탭이면 값이 다를 때 '탭마다 다름') */
  sizeSettings(el2, skins) {
    const pl = this.plugin;
    const looks = skins.map((x) => pl.settings.skins[x].look);
    const ws = looks.map((l) => l.width);
    const sameW = ws.every((v) => v === ws[0]);
    new import_obsidian.Setting(el2).setName("\uB108\uBE44").setDesc("\uC9E4\uC774 \uB113\uC5B4\uC9C8 \uC218 \uC788\uB294 \uCD5C\uB300 \uB108\uBE44\uC785\uB2C8\uB2E4.").addDropdown((d) => {
      for (const w of WIDTHS) d.addOption(w, w === "" ? "\uAE30\uBCF8 (400px)" : w === "full" ? "\uAF49 \uCC28\uAC8C" : `${w}px`);
      if (!sameW) d.addOption("@mixed", "\uD0ED\uB9C8\uB2E4 \uB2E4\uB984");
      if (sameW && !WIDTHS.includes(ws[0])) d.addOption(ws[0], `${ws[0]}px`);
      d.setValue(sameW ? ws[0] : "@mixed").onChange(async (v) => {
        if (v !== "@mixed") await this.set(skins, "width", v, skins.length > 1);
      });
    });
    const ss = looks.map((l) => String(l.scale));
    const sameS = ss.every((v) => v === ss[0]);
    new import_obsidian.Setting(el2).setName("\uBC30\uC728").setDesc("\uAE00\uC790\xB7\uC0AC\uC9C4\xB7\uC5EC\uBC31\uC744 \uAC19\uC740 \uBE44\uC728\uB85C \uD0A4\uC6B0\uAC70\uB098 \uC904\uC785\uB2C8\uB2E4.").addDropdown((d) => {
      for (const n of SCALES) d.addOption(String(n), n === 100 ? "100% (\uAE30\uBCF8)" : `${n}%`);
      if (!sameS) d.addOption("@mixed", "\uD0ED\uB9C8\uB2E4 \uB2E4\uB984");
      if (sameS && !SCALES.includes(Number(ss[0]))) d.addOption(ss[0], `${ss[0]}%`);
      d.setValue(sameS ? ss[0] : "@mixed").onChange(async (v) => {
        if (v !== "@mixed") await this.set(skins, "scale", Number(v), skins.length > 1);
      });
    });
  }
  /** 테마 칸: 시스템·라이트·다크·저장한 테마·사용자 설정 */
  themeSetting(el2, skins) {
    const pl = this.plugin;
    const themes = skins.length === 1 ? pl.themesFor(skins[0]) : pl.themes.filter((t) => skins.some((x) => t.skins[x]));
    const shown = (v) => isPreset(v) || v === "custom" || themes.some((t) => t.id === v) ? v : "custom";
    const values = skins.map((x) => shown(pl.settings.skins[x].theme));
    const same = values.every((v) => v === values[0]);
    const row = new import_obsidian.Setting(el2).setName("\uD14C\uB9C8").addDropdown((d) => {
      for (const p of PRESETS) d.addOption(p.id, p.label);
      for (const t of themes) d.addOption(t.id, themeLabel(t, themes));
      d.addOption("custom", "\uC0AC\uC6A9\uC790 \uC124\uC815");
      if (!same) d.addOption("@mixed", "\uD0ED\uB9C8\uB2E4 \uB2E4\uB984");
      d.setValue(same ? values[0] : "@mixed").onChange(async (v) => {
        if (v === "@mixed") return;
        for (const x of skins) await pl.applyTheme(x, v);
        this.typingFont = false;
        await this.save();
        this.display();
      });
    });
    if (skins.length === 1) {
      const skin = skins[0];
      const k = pl.settings.skins[skin];
      row.addExtraButton((b) => b.setIcon("save").setTooltip("\uD14C\uB9C8 \uC800\uC7A5").onClick(() => {
        const cur = pl.themes.find((t2) => t2.id === k.theme);
        const canPeople = hasPeople(skin) && pl.people.list(skin).length > 0;
        new NameModal(this.app, "\uD14C\uB9C8 \uC800\uC7A5", cur?.name ?? "", async (name, withPeople) => {
          await pl.saveTheme(skin, name, withPeople);
          await this.save();
          this.display();
        }, canPeople ? { toggle: "\uC0AC\uB78C \uBAA9\uB85D\uB3C4 \uD568\uAED8 \uC800\uC7A5", toggleDesc: "\uC774 \uD14C\uB9C8\uB97C \uACE0\uB974\uBA74 \uB2F4\uC544 \uB454 \uC0AC\uB78C\uB4E4\uC774 \uD14C\uB9C8 \uC774\uB984\uC758 \uADF8\uB8F9\uC73C\uB85C \uB354\uD574\uC9D1\uB2C8\uB2E4.", toggleValue: !!cur?.people?.[skin] } : {}).open();
      }));
      const t = pl.themes.find((x) => x.id === k.theme);
      if (t) {
        row.addExtraButton((b) => b.setIcon("trash").setTooltip("\uC774 \uD0ED\uC5D0\uC11C \uD14C\uB9C8 \uC0AD\uC81C").onClick(async () => {
          await pl.deleteTheme(skin, t.id);
          await this.save();
          this.display();
        }));
      }
    }
    const buttons = new import_obsidian.Setting(el2).setClass("mimic-below").setClass("mimic-theme-buttons").setDesc(`\uD14C\uB9C8\uB294 ${THEME_FOLDER} \uD3F4\uB354\uC758 .json \uD30C\uC77C\uC785\uB2C8\uB2E4. \uAC00\uC838\uC624\uAE30\uB294 .json \uD30C\uC77C\uC744 \uACE8\uB77C(\uC5EC\uB7EC \uAC1C\uB3C4 \uB429\uB2C8\uB2E4) \uADF8 \uD3F4\uB354\uC5D0 \uD14C\uB9C8\uB85C \uB123\uACE0, \uB0B4\uBCF4\uB0B4\uAE30\uB294 ${EXPORT_FOLDER} \uD3F4\uB354\uC5D0 \uC800\uC7A5\uD569\uB2C8\uB2E4. \uD14C\uB9C8 \uC0AD\uC81C\uB294 \uD14C\uB9C8 \uD30C\uC77C\uC744 \uD734\uC9C0\uD1B5\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4.`).addButton((b) => b.setButtonText("\uAC00\uC838\uC624\uAE30").onClick(() => new ImportModal(this.app, pl, () => this.display()).open())).addButton((b) => b.setButtonText("\uB0B4\uBCF4\uB0B4\uAE30").onClick(() => new ExportModal(this.app, pl, skins.length === 1 ? skins[0] : null).open())).addButton((b) => b.setButtonText("\uD14C\uB9C8 \uC0AD\uC81C").onClick(() => new ThemeDeleteModal(this.app, pl, () => {
      this.typingFont = false;
      this.display();
    }).open()));
    if (skins.length > 1) {
      buttons.addButton((b) => b.setButtonText("\uCD08\uAE30\uD654").setWarning().onClick(() => new ResetModal(this.app, pl, async () => {
        this.typingFont = false;
        await this.save();
        this.display();
      }).open()));
    }
  }
  allTab(el2) {
    const pl = this.plugin;
    const all = SKINS.map((x) => x.id);
    el2.createEl("p", { cls: "setting-item-description", text: "\uC5EC\uAE30\uC11C \uBC14\uAFB8\uBA74 \uB2E4\uC12F \uD0ED\uC774 \uBAA8\uB450 \uBC14\uB01D\uB2C8\uB2E4. \uC790\uC138\uD55C \uC124\uBA85\uC740 \uC0AC\uC6A9\uBC95 \uB178\uD2B8\uC5D0 \uC788\uC2B5\uB2C8\uB2E4." });
    this.themeSetting(el2, all);
    const folder = new import_obsidian.Setting(el2).setName("\uC0AC\uC9C4 \uD3F4\uB354");
    const folderState = () => {
      const d = pl.imageDir();
      if (!d) return "\uC815\uD574 \uB450\uBA74 \uC0AC\uC9C4 \uCE78\uC5D0 \uD30C\uC77C \uC774\uB984\uB9CC \uC368\uB3C4 \uB429\uB2C8\uB2E4.";
      return pl.app.vault.getAbstractFileByPath(d) ? "\uC0AC\uC9C4 \uCE78\uC5D0 \uD30C\uC77C \uC774\uB984\uB9CC \uC368\uB3C4 \uC774 \uD3F4\uB354\uC5D0\uC11C \uCC3E\uC2B5\uB2C8\uB2E4." : "\uC544\uC9C1 \uC5C6\uB294 \uD3F4\uB354\uC785\uB2C8\uB2E4. \uC0AC\uC9C4\uC744 \uAC00\uC838\uC624\uBA74 \uB9CC\uB4E4\uC5B4\uC9D1\uB2C8\uB2E4.";
    };
    folder.setDesc(folderState());
    folder.addText((t) => t.setPlaceholder("\uC608: \uC0AC\uC9C4/\uD504\uB85C\uD544").setValue(pl.settings.imageFolder).onChange(async (v) => {
      pl.settings.imageFolder = v.trim().replace(/^\/+|\/+$/g, "");
      folder.setDesc(folderState());
      await this.save();
    }));
    const photos = new import_obsidian.Setting(el2).setName("\uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354");
    const photoState = () => {
      const d = pl.photoDir();
      if (!d) return "\uD3F4\uB354\uB97C \uC815\uD558\uBA74 \uD734\uB300\uD3F0 \uAC24\uB7EC\uB9AC\uB098 \uCEF4\uD4E8\uD130\uC758 \uC0AC\uC9C4\uC744 \uC5EC\uB7EC \uC7A5 \uD55C \uBC88\uC5D0 \uC774 \uD3F4\uB354\uB85C \uAC00\uC838\uC62C \uC218 \uC788\uC2B5\uB2C8\uB2E4.";
      return pl.app.vault.getAbstractFileByPath(d) ? "\uAC00\uC838\uC624\uAE30\uB97C \uB204\uB974\uACE0 \uC0AC\uC9C4\uC744 \uACE0\uB974\uBA74 \uC774 \uD3F4\uB354\uC5D0 \uB4E4\uC5B4\uAC11\uB2C8\uB2E4." : "\uC544\uC9C1 \uC5C6\uB294 \uD3F4\uB354\uC785\uB2C8\uB2E4. \uC0AC\uC9C4\uC744 \uAC00\uC838\uC624\uBA74 \uB9CC\uB4E4\uC5B4\uC9D1\uB2C8\uB2E4.";
    };
    photos.setDesc(photoState());
    photos.addText((t) => t.setPlaceholder("\uC608: \uC0AC\uC9C4/\uAC00\uC838\uC628 \uC0AC\uC9C4").setValue(pl.settings.photoFolder).onChange(async (v) => {
      pl.settings.photoFolder = v.trim().replace(/^\/+|\/+$/g, "");
      photos.setDesc(photoState());
      await this.save();
    }));
    photos.addButton((b) => b.setButtonText("\uAC00\uC838\uC624\uAE30").onClick(() => void pl.pickAndImportPhotos()));
    new import_obsidian.Setting(el2).setName("\uD0D0\uC0C9\uAE30\uC5D0\uC11C \uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354 \uC228\uAE30\uAE30").setDesc("\uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C \uC0AC\uC9C4 \uAC00\uC838\uC62C \uD3F4\uB354\uB97C \uAC10\uCDA5\uB2C8\uB2E4. \uC0AC\uC9C4\uC740 \uADF8\uB300\uB85C \uC788\uACE0 \uB178\uD2B8\uC640 \uC0AC\uC9C4 \uB123\uAE30 \uCC3D\uC5D0\uC11C \uADF8\uB300\uB85C \uBCF4\uC785\uB2C8\uB2E4.").addToggle((t) => t.setValue(pl.settings.hidePhotoFolder).onChange(async (v) => {
      pl.settings.hidePhotoFolder = v;
      await this.save();
    }));
    new import_obsidian.Setting(el2).setName("\uD0D0\uC0C9\uAE30\uC5D0\uC11C \uD14C\uB9C8 \uD3F4\uB354 \uC228\uAE30\uAE30").setDesc(`\uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C ${THEME_FOLDER} \uD3F4\uB354\uB97C \uAC10\uCDA5\uB2C8\uB2E4. \uD30C\uC77C\uC740 \uADF8\uB300\uB85C \uC788\uC2B5\uB2C8\uB2E4.`).addToggle((t) => t.setValue(pl.settings.hideThemeFolder).onChange(async (v) => {
      pl.settings.hideThemeFolder = v;
      await this.save();
    }));
    new import_obsidian.Setting(el2).setName("\uD0D0\uC0C9\uAE30\uC5D0\uC11C \uAE00\uAF34 \uD3F4\uB354 \uC228\uAE30\uAE30").setDesc(`\uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C ${FONT_FOLDER} \uD3F4\uB354\uB97C \uAC10\uCDA5\uB2C8\uB2E4. \uD30C\uC77C\uC740 \uADF8\uB300\uB85C \uC788\uC2B5\uB2C8\uB2E4.`).addToggle((t) => t.setValue(pl.settings.hideFontFolder).onChange(async (v) => {
      pl.settings.hideFontFolder = v;
      await this.save();
    }));
    new import_obsidian.Setting(el2).setName("\uD0D0\uC0C9\uAE30\uC5D0\uC11C \uC0AC\uB78C \uD3F4\uB354 \uC228\uAE30\uAE30").setDesc(`\uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C ${PEOPLE_FOLDER} \uD3F4\uB354\uB97C \uAC10\uCDA5\uB2C8\uB2E4. \uD30C\uC77C\uC740 \uADF8\uB300\uB85C \uC788\uC2B5\uB2C8\uB2E4.`).addToggle((t) => t.setValue(pl.settings.hidePeopleFolder).onChange(async (v) => {
      pl.settings.hidePeopleFolder = v;
      await this.save();
    }));
    new import_obsidian.Setting(el2).setName("\uD0D0\uC0C9\uAE30\uC5D0\uC11C \uBBF8\uBBF9 \uC0AC\uC9C4 \uD3F4\uB354 \uC228\uAE30\uAE30").setDesc(`\uD30C\uC77C \uD0D0\uC0C9\uAE30\uC5D0\uC11C ${IMAGE_FALLBACK_FOLDER} \uD3F4\uB354\uB97C \uAC10\uCDA5\uB2C8\uB2E4. \uC0AC\uC9C4 \uD3F4\uB354\uB97C \uC815\uD558\uC9C0 \uC54A\uC558\uC744 \uB54C \uAC00\uC838\uC628 \uC0AC\uC9C4\uC774 \uB4E4\uC5B4\uAC00\uB294 \uACF3\uC785\uB2C8\uB2E4. \uC9C1\uC811 \uC815\uD55C \uC0AC\uC9C4 \uD3F4\uB354\uB294 \uADF8\uB300\uB85C \uBCF4\uC785\uB2C8\uB2E4.`).addToggle((t) => t.setValue(pl.settings.hideImageFolder).onChange(async (v) => {
      pl.settings.hideImageFolder = v;
      await this.save();
    }));
    new import_obsidian.Setting(el2).setName("\uD14C\uB9C8\uB97C \uACE0\uB97C \uB54C \uB2F4\uAE34 \uC0AC\uB78C\uB3C4 \uB354\uD558\uAE30").setDesc("\uC0AC\uB78C\uC774 \uB2F4\uAE34 \uD14C\uB9C8\uB97C \uACE0\uB974\uBA74 \uADF8 \uC0AC\uB78C\uB4E4\uC774 \uD14C\uB9C8 \uC774\uB984\uC758 \uADF8\uB8F9\uC73C\uB85C \uC0AC\uB78C \uBAA9\uB85D\uC5D0 \uB354\uD574\uC9D1\uB2C8\uB2E4. \uB044\uBA74 \uAC89\uBAA8\uC591\uB9CC \uBC14\uB01D\uB2C8\uB2E4.").addToggle((t) => t.setValue(pl.settings.themePeople).onChange(async (v) => {
      pl.settings.themePeople = v;
      await this.save();
    }));
    new import_obsidian.Setting(el2).setName("\uBAA8\uC591").setHeading();
    this.fontSetting(el2, all);
    new import_obsidian.Setting(el2).setName("\uAE00\uAF34 \uC9C0\uC6B0\uAE30").setDesc(`${FONT_FOLDER} \uD3F4\uB354\uC758 \uAE00\uAF34 \uD30C\uC77C\uC744 \uACE8\uB77C \uD734\uC9C0\uD1B5\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uD14C\uB9C8\uC640 \uAC19\uC774 \uB4E4\uC5B4\uC628 \uAE00\uAF34\uB3C4 \uC5EC\uAE30\uC11C \uC9C0\uC6C1\uB2C8\uB2E4.`).addButton((b) => b.setButtonText("\uACE0\uB974\uAE30").onClick(() => new FontDeleteModal(this.app, pl, () => {
      this.typingFont = false;
      this.display();
    }).open()));
    const tr = all.map((x) => pl.settings.skins[x].look.transparent);
    new import_obsidian.Setting(el2).setName("\uBC30\uACBD \uC5C6\uC74C").addDropdown((d) => {
      d.addOption("off", "\uB054").addOption("on", "\uCF2C");
      if (!tr.every((v) => v === tr[0])) d.addOption("@mixed", "\uD0ED\uB9C8\uB2E4 \uB2E4\uB984");
      d.setValue(tr.every((v) => v === tr[0]) ? tr[0] ? "on" : "off" : "@mixed").onChange(async (v) => {
        if (v === "@mixed") return;
        await this.set(all, "transparent", v === "on", true);
      });
    });
    this.sizeSettings(el2, all);
    new import_obsidian.Setting(el2).setName("\uC0AC\uC6A9\uBC95").setHeading();
    new import_obsidian.Setting(el2).setName("\uC0AC\uC6A9\uBC95 \uB178\uD2B8 \uB9CC\uB4E4\uAE30").setDesc("\uC4F0\uB294 \uBC95\uACFC \uC124\uC815 \uC124\uBA85\uC774 \uB4E0 \uB178\uD2B8\uB97C \uB9CC\uB4E4\uACE0 \uC5FD\uB2C8\uB2E4.").addButton((b) => b.setButtonText("\uB9CC\uB4E4\uAE30").onClick(() => void pl.makeGuide()));
    new import_obsidian.Setting(el2).setName("\uD14C\uB9C8 \uD30C\uC77C \uD2C0 \uB9CC\uB4E4\uAE30").setDesc(`\uCE78\uB9C8\uB2E4 \uC124\uBA85\uC744 \uB2E8 \uD14C\uB9C8 \uD30C\uC77C\uC744 ${THEME_FOLDER} \uD3F4\uB354\uC5D0 \uB77C\uC774\uD2B8\xB7\uB2E4\uD06C \uB450 \uAC1C \uB9CC\uB4ED\uB2C8\uB2E4. \uBC14\uB85C \uD14C\uB9C8 \uBAA9\uB85D\uC5D0 \uB098\uC624\uACE0, \uACE0\uCCD0 \uC800\uC7A5\uD558\uBA74 \uADF8\uB300\uB85C \uBC14\uB01D\uB2C8\uB2E4.`).addButton((b) => b.setButtonText("\uB9CC\uB4E4\uAE30").onClick(() => void pl.makeThemeTemplate()));
    new import_obsidian.Setting(el2).setName("\uACE0\uB9C8\uC6B4 \uBD84\uB4E4").setDesc(THANKS).setHeading();
  }
  skinTab(el2, skin) {
    const pl = this.plugin;
    const k = pl.settings.skins[skin];
    const l = k.look;
    const one = [skin];
    el2.createEl("p", { cls: "setting-item-description", text: "\uC790\uC138\uD55C \uC124\uBA85\uC740 \uC0AC\uC6A9\uBC95 \uB178\uD2B8\uC5D0 \uC788\uC2B5\uB2C8\uB2E4." });
    this.themeSetting(el2, one);
    if (skin === "memo") {
      new import_obsidian.Setting(el2).setName("\uC801\uC6A9\uD560 \uACF3").setDesc(scopeSummary(pl.settings.memoScope)).addButton((b) => b.setButtonText("\uACE0\uB974\uAE30").onClick(() => new ScopeModal(this.app, pl, () => this.display()).open()));
    }
    new import_obsidian.Setting(el2).setName("\uBAA8\uC591").setHeading();
    this.fontSetting(el2, one);
    this.color(el2, skin, "\uBC30\uACBD\uC0C9", "bg");
    new import_obsidian.Setting(el2).setName("\uBC30\uACBD \uC5C6\uC74C").addToggle((t) => t.setValue(l.transparent).onChange((v) => this.set(one, "transparent", v)));
    this.sizeSettings(el2, one);
    if (skin === "kakao") {
      new import_obsidian.Setting(el2).setName("\uB9D0\uD48D\uC120 \uBAA8\uC591").addDropdown((d) => d.addOption("fill", "\uCC44\uC6C0").addOption("outline", "\uD14C\uB450\uB9AC\uB9CC").setValue(l.bubble).onChange((v) => this.set(one, "bubble", v)));
      this.color(el2, skin, "\uB0B4 \uB9D0\uD48D\uC120 \uC0C9", "mine");
      this.color(el2, skin, "\uC0C1\uB300 \uB9D0\uD48D\uC120 \uC0C9", "other");
    }
    if (skin === "memo") {
      new import_obsidian.Setting(el2).setName("\uB9D0\uD48D\uC120 \uBAA8\uC591").setDesc("\uBA54\uBAA8\uC7A5 \uC0C1\uC790\uB3C4 \uAC19\uC740 \uBAA8\uC591\uC744 \uB530\uB985\uB2C8\uB2E4.").addDropdown((d) => d.addOption("round", "\uAE30\uBCF8").addOption("outline", "\uD14C\uB450\uB9AC").addOption("folded", "\uC811\uD78C \uB124\uBAA8").setValue(l.bubble).onChange((v) => this.set(one, "bubble", v)));
      this.color(el2, skin, "\uB0B4 \uB9D0\uD48D\uC120 \uC0C9", "mine");
      this.color(el2, skin, "\uC0C1\uB300 \uB9D0\uD48D\uC120 \uAE30\uBCF8\uC0C9", "other");
      this.color(el2, skin, "\uBA54\uBAA8\uC7A5 \uC0C9", "memo");
      this.color(el2, skin, "\uBA54\uBAA8\uC7A5 \uC904 \uC0C9", "rule");
      new import_obsidian.Setting(el2).setName("\uC0C1\uB300 \uD504\uB85C\uD544\xB7\uC774\uB984 \uBCF4\uC774\uAE30").addToggle((t) => t.setValue(l.showOthers).onChange((v) => this.set(one, "showOthers", v)));
    }
    if (skin !== "dc") {
      const st = new import_obsidian.Setting(el2).setName("\uAE30\uBCF8 \uD504\uB85C\uD544 \uC0AC\uC9C4").setClass("mimic-below");
      const status = () => !l.avatar ? "\uC0AC\uB78C \uBAA8\uC591" : l.avatar.startsWith("data:") ? "\uD14C\uB9C8\uC5D0 \uB2F4\uAE34 \uADF8\uB9BC" : pl.imageFile(l.avatar) ? "\uC9C1\uC811 \uC120\uD0DD" : "\uD30C\uC77C\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC74C";
      st.setDesc(status());
      this.imageInput(st, l.avatar.startsWith("data:") ? "" : l.avatar, pl.imageDir() ? "\uAE30\uBCF8" : "\uC0AC\uC9C4/\uAE30\uBCF8.png", () => "\uAE30\uBCF8", async (v) => {
        await this.set(one, "avatar", v);
        st.setDesc(status());
      }, () => this.set(one, "avatar", "", true));
    }
    const css = new import_obsidian.Setting(el2).setName("\uCD94\uAC00 CSS").setClass("mimic-template");
    const cssState = () => pl.updateCss().includes(skin) ? "\uAD04\uD638\uAC00 \uB9DE\uC9C0 \uC54A\uC544 \uC801\uC6A9\uD558\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4." : hasPeople(skin) ? "\uC774 \uD0ED \uC9E4 \uC548\uC5D0\uB9CC \uC801\uC6A9\uB429\uB2C8\uB2E4. \uC0AC\uB78C\uB9C8\uB2E4 \uAFB8\uBBF8\uB294 \uBC95\uC740 \uC0AC\uC6A9\uBC95 \uB178\uD2B8\uC5D0 \uC788\uC2B5\uB2C8\uB2E4." : "\uC774 \uD0ED \uC9E4 \uC548\uC5D0\uB9CC \uC801\uC6A9\uB429\uB2C8\uB2E4.";
    css.setDesc(cssState());
    css.addTextArea((t) => {
      t.setPlaceholder(CSS_HINT[skin]).setValue(l.css).onChange(async (v) => {
        await this.set(one, "css", v);
        css.setDesc(cssState());
      });
    });
    new import_obsidian.Setting(el2).setName("\uD2C0").setHeading();
    if (skin === "kakao" || skin === "memo") {
      new import_obsidian.Setting(el2).setName("\uC2DC\uAC04 \uD615\uC2DD").addDropdown((d) => d.addOption("12", "12\uC2DC\uAC04 (\uC624\uD6C4 3:12)").addOption("24", "24\uC2DC\uAC04 (15:12)").setValue(k.clock).onChange(async (v) => {
        k.clock = v;
        await this.save();
      }));
    }
    const tpl = new import_obsidian.Setting(el2).setName("\uB0B4 \uD2C0").setDesc("\uD2C0 \uB123\uAE30 \uBA85\uB839\uC73C\uB85C \uB4E4\uC5B4\uAC00\uB294 \uAE00\uC785\uB2C8\uB2E4. {\uB0A0\uC9DC} {\uC2DC\uAC04} \uAC19\uC740 \uCE78\uC740 \uC0AC\uC6A9\uBC95 \uB178\uD2B8\uC5D0 \uC788\uC2B5\uB2C8\uB2E4.").setClass("mimic-template");
    tpl.addExtraButton((b) => b.setIcon("rotate-ccw").setTooltip("\uB418\uB3CC\uB9AC\uAE30").onClick(async () => {
      k.template = "";
      await this.save();
      this.display();
    }));
    tpl.addTextArea((t) => {
      t.setValue(k.template.trim() ? k.template : TEMPLATES[skin]).onChange(async (v) => {
        k.template = v.replace(/\s+$/, "") === TEMPLATES[skin] ? "" : v;
        await this.save();
      });
    });
    if (hasPeople(skin)) this.peopleSection(el2, skin);
  }
  /** 다른 기기에서 사람 파일이 바뀌어 들어오면, 설정 화면이 열려 있을 때만 다시 그림 */
  refreshIfOpen() {
    const el2 = this.containerEl;
    if (el2?.isConnected === false) return;
    if (el2?.isConnected === void 0 && !el2?.children?.length) return;
    this.display();
  }
  /** 사람: 그룹(폴더)마다 묶어서. 그룹 하나가 사람 폴더의 파일 하나 */
  peopleSection(el2, skin) {
    var _a;
    const pl = this.plugin;
    const k = pl.settings.skins[skin];
    const store = pl.people;
    new import_obsidian.Setting(el2).setName(skin === "memo" ? "\uC0AC\uB78C" : "\uD504\uB85C\uD544 \uC0AC\uC9C4").setDesc(skin === "twitter" ? "\uC774\uB984\xB7\uC544\uC774\uB514\uC640 \uC0AC\uC9C4\uC744 \uC9DD\uC9C0\uC5B4 \uB461\uB2C8\uB2E4. \uC9E4\uC5D0 \uD55C\uCABD\uB9CC \uC368\uB3C4 \uB098\uBA38\uC9C0\uAC00 \uCC44\uC6CC\uC9D1\uB2C8\uB2E4." : skin === "eta" ? "\uC775\uBA85, \uC775\uBA851\uCC98\uB7FC \uC9E4\uC5D0 \uBCF4\uC774\uB294 \uC774\uB984\uACFC \uC0AC\uC9C4\uC744 \uC9DD\uC9C0\uC5B4 \uB461\uB2C8\uB2E4. \uAE00\uC4F4\uC774\uB294 '\uAE00\uC4F4\uC774'\uB85C \uC801\uC2B5\uB2C8\uB2E4." : skin === "memo" ? "\uC774\uB984\uB9C8\uB2E4 \uB9D0\uD48D\uC120 \uC0C9\uACFC \uC0AC\uC9C4\uC744 \uC815\uD569\uB2C8\uB2E4." : "\uC774\uB984\uACFC \uC0AC\uC9C4\uC744 \uC9DD\uC9C0\uC5B4 \uB461\uB2C8\uB2E4.").setHeading().setClass("mimic-below").addButton((b) => b.setButtonText("\uADF8\uB8F9 \uCD94\uAC00").onClick(() => {
      new NameModal(this.app, "\uADF8\uB8F9 \uCD94\uAC00", "", async (name) => {
        const g = await store.addGroup(name);
        this.closedGroups.delete(g.path);
        redraw();
      }, { desc: "\uC791\uD488\uC774\uB098 \uBAA8\uC784\uBCC4\uB85C \uC0AC\uB78C\uC744 \uB098\uB220 \uB461\uB2C8\uB2E4. \uC608: \uD559\uAD50, \uD68C\uC0AC", button: "\uB9CC\uB4E4\uAE30" }).open();
    }));
    const redraw = () => this.display();
    for (const g of store.groups) {
      const list = (_a = g.people)[skin] ?? (_a[skin] = []);
      const open = !this.closedGroups.has(g.path);
      const SG = obsidian.SettingGroup;
      const group = SG ? new SG(el2).addClass("mimic-people-group") : null;
      const box = group ? null : el2.createDiv({ cls: "mimic-people-group mimic-people-box" });
      const add = () => {
        let made;
        if (group) group.addSetting((x) => made = x);
        else made = new import_obsidian.Setting(box);
        return made;
      };
      const head = add().setName(g.name).setDesc(`${list.length}\uBA85`).setClass("mimic-group");
      head.addExtraButton((b) => b.setIcon(open ? "chevron-up" : "chevron-down").setTooltip(open ? "\uC811\uAE30" : "\uD3BC\uCE58\uAE30").onClick(() => {
        if (open) this.closedGroups.add(g.path);
        else this.closedGroups.delete(g.path);
        redraw();
      }));
      head.addExtraButton((b) => b.setIcon("pencil").setTooltip("\uADF8\uB8F9 \uC774\uB984 \uBC14\uAFB8\uAE30").onClick(() => {
        new NameModal(this.app, "\uADF8\uB8F9 \uC774\uB984 \uBC14\uAFB8\uAE30", g.name, async (name) => {
          if (!await store.renameGroup(g, name)) new import_obsidian.Notice(`\uC774\uBBF8 \uC788\uB294 \uADF8\uB8F9 \uC774\uB984\uC785\uB2C8\uB2E4: ${name}`);
          redraw();
        }).open();
      }));
      head.addExtraButton((b) => b.setIcon("trash").setTooltip("\uADF8\uB8F9 \uC0AD\uC81C").onClick(() => {
        const all = Object.values(g.people).reduce((n, l) => n + (l?.length ?? 0), 0);
        new ConfirmModal(this.app, "\uADF8\uB8F9 \uC0AD\uC81C", `${g.name} \uADF8\uB8F9\uC744 \uC9C0\uC6C1\uB2C8\uB2E4. \uB2E4\uB978 \uD0ED\uC758 \uC0AC\uB78C\uAE4C\uC9C0 ${all}\uBA85\uC774 \uD568\uAED8 \uC9C0\uC6CC\uC9D1\uB2C8\uB2E4. \uD30C\uC77C\uC740 \uD734\uC9C0\uD1B5\uC73C\uB85C \uAC11\uB2C8\uB2E4.`, "\uC0AD\uC81C", async () => {
          await store.removeGroup(g);
          pl.rerender();
          redraw();
        }).open();
      }));
      if (!open) continue;
      list.forEach((p, i) => {
        const row = add().setClass("mimic-group-person");
        const status = () => {
          const by = store.shadowed(skin, g, p);
          if (by) return `${by.name} \uADF8\uB8F9\uC758 ${skin === "twitter" ? "\uAC19\uC740 \uC0AC\uB78C" : "\uAC19\uC740 \uC774\uB984"}\uC774 \uBA3C\uC800 \uC4F0\uC785\uB2C8\uB2E4`;
          return !p.image.trim() || p.image.startsWith("data:") ? "" : pl.imageFile(p.image) ? "" : "\uC0AC\uC9C4 \uD30C\uC77C\uC744 \uCC3E\uC744 \uC218 \uC5C6\uC74C";
        };
        const save = async () => {
          row.setDesc(status());
          await store.save(g);
          pl.rerender();
        };
        row.setDesc(status());
        row.addText((t) => t.setPlaceholder(skin === "eta" ? "\uC775\uBA851" : "\uC774\uB984").setValue(p.name).onChange(async (v) => {
          p.name = v;
          await save();
        }));
        if (skin === "twitter") {
          row.addText((t) => t.setPlaceholder("@\uC544\uC774\uB514").setValue(p.handle ? "@" + p.handle : "").onChange(async (v) => {
            p.handle = v.trim().replace(/^@/, "");
            await save();
          }));
        }
        if (skin === "memo") {
          row.addColorPicker((c) => c.setValue(p.color || defaultColor("memo", "other", k.look.mode)).onChange(async (v) => {
            p.color = v;
            await save();
          }));
        }
        const field = this.imageInput(row, p.image.startsWith("data:") ? "" : p.image, pl.imageDir() ? "\uBBFC\uC9C0" : "\uC0AC\uC9C4/\uBBFC\uC9C0.png", () => (p.handle || p.name).trim().replace(/^@/, ""), async (v) => {
          p.image = v;
          await save();
        });
        row.addExtraButton((b) => {
          const line = field && row.controlEl?.createDiv?.({ cls: "mimic-photo-line" });
          if (line && field) line.append(field, b.extraSettingsEl);
          b.setIcon("trash").setTooltip("\uC0AD\uC81C").onClick(async () => {
            list.splice(i, 1);
            await store.save(g);
            pl.rerender();
            redraw();
          });
        });
      });
      add().setClass("mimic-group-person").setClass("mimic-group-add").addButton((b) => b.setButtonText("\uC774 \uADF8\uB8F9\uC5D0 \uCD94\uAC00").onClick(async () => {
        list.push({ name: "", image: "", color: "" });
        await store.save(g);
        redraw();
      }));
    }
    if (!store.groups.length) {
      new import_obsidian.Setting(el2).setName("\uC544\uC9C1 \uB4F1\uB85D\uD55C \uC0AC\uB78C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4").setDesc(`\uCD94\uAC00\uB97C \uB204\uB974\uBA74 '${DEFAULT_GROUP}' \uADF8\uB8F9\uC774 \uC0DD\uAE30\uACE0 \uC0AC\uB78C \uCE78\uC774 \uD558\uB098 \uC5F4\uB9BD\uB2C8\uB2E4. \uADF8\uB8F9\uC744 \uBA3C\uC800 \uB098\uB204\uB824\uBA74 \uC704\uC758 \uADF8\uB8F9 \uCD94\uAC00\uB97C \uB204\uB985\uB2C8\uB2E4.`).addButton((b) => b.setButtonText("\uCD94\uAC00").setCta().onClick(async () => {
        var _a2;
        const g = await store.ensureGroup(DEFAULT_GROUP);
        ((_a2 = g.people)[skin] ?? (_a2[skin] = [])).push({ name: "", image: "", color: "" });
        await store.save(g);
        redraw();
      }));
    }
  }
  /**
   * 사진 칸: 미리보기 + 직접 쓰기 + 가져오기 버튼(+ 되돌리기)을 한 덩어리로 붙여 둠.
   * 끌어다 놓기도 됨 (기기 파일은 이름을 물어서 사진 폴더에 저장)
   */
  imageInput(row, value, placeholder, hint, set, reset) {
    let text = null;
    const field = row.controlEl?.createDiv?.({ cls: "mimic-image-field" });
    const thumb = field?.createDiv({ cls: "mimic-image-thumb" });
    const preview = (v) => {
      if (!thumb) return;
      thumb.empty();
      const url = this.plugin.imageUrl(v);
      if (url) thumb.createEl("img", { attr: { src: url, alt: "" } });
      thumb.toggleClass("is-empty", !url);
    };
    preview(value);
    const update = async (v) => {
      preview(v);
      await set(v);
    };
    const put = async (v) => {
      text?.setValue(v);
      await update(v);
    };
    const adopt = (e) => {
      if (field && e) field.appendChild(e);
    };
    row.addText((t) => {
      text = t;
      adopt(t.inputEl);
      t.setPlaceholder(placeholder).setValue(value).onChange((v) => update(v.trim()));
      const input = t.inputEl;
      input?.addEventListener?.("dragover", (e) => e.preventDefault());
      input?.addEventListener?.("drop", (e) => {
        const f = e.dataTransfer?.files?.[0];
        if (f) {
          e.preventDefault();
          this.takeImage(f, hint(), put);
          return;
        }
        const dragged = this.app.dragManager?.draggable?.file;
        if (dragged instanceof import_obsidian.TFile && IMAGE_EXT.test(dragged.name)) {
          e.preventDefault();
          void put(this.plugin.imageValue(dragged));
        }
      });
    });
    row.addExtraButton((b) => {
      adopt(b.extraSettingsEl);
      b.setIcon("image-plus").setTooltip("\uC0AC\uC9C4 \uAC00\uC838\uC624\uAE30").onClick(async () => {
        const f = await pickFile("image/*");
        if (f) this.takeImage(f, hint(), put);
      });
    });
    if (reset) {
      row.addExtraButton((b) => {
        adopt(b.extraSettingsEl);
        b.setIcon("rotate-ccw").setTooltip("\uB418\uB3CC\uB9AC\uAE30").onClick(() => void reset());
      });
    }
    return field;
  }
  /** 기기에서 고른 그림: 이름을 물어서 사진 폴더에 저장하고 칸을 채움 */
  takeImage(file, hint, put) {
    const ext = imageExtOf(file);
    if (!ext) {
      new import_obsidian.Notice("\uADF8\uB9BC \uD30C\uC77C\uC774 \uC544\uB2D9\uB2C8\uB2E4.");
      return;
    }
    const base = file.name.replace(/\.[^.]+$/, "");
    new NameModal(this.app, "\uC0AC\uC9C4 \uC774\uB984", hint || base, async (name) => {
      const saved = await this.plugin.saveImage(name, ext, new Uint8Array(await file.arrayBuffer()));
      await put(saved.value);
      new import_obsidian.Notice(`\uC0AC\uC9C4\uC744 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4: ${saved.path}`);
    }, { desc: `${this.plugin.imageDir() || IMAGE_FALLBACK_FOLDER} \uD3F4\uB354\uC5D0 \uC774 \uC774\uB984\uC73C\uB85C \uC800\uC7A5\uD569\uB2C8\uB2E4. \uD655\uC7A5\uC790(.${ext})\uB294 \uC54C\uC544\uC11C \uBD99\uC2B5\uB2C8\uB2E4.`, button: "\uC800\uC7A5" }).open();
  }
  fontSetting(el2, skins) {
    const pl = this.plugin;
    const values = skins.map((x) => pl.settings.skins[x].look.font);
    const same = values.every((v) => v === values[0]);
    const cur = same ? values[0] : "@mixed";
    const files = pl.fontFiles();
    const snips = pl.snippetFontList.filter((f) => !pl.installedFonts.includes(f.family));
    const known = /* @__PURE__ */ new Set(["", "@mimic", ...files.map((f) => "file:" + f.path), ...snips.map((f) => "name:" + f.family), ...pl.installedFonts.map((n) => "name:" + n)]);
    const hasFolder = !!pl.app.vault.getAbstractFileByPath(FONT_FOLDER);
    const st = new import_obsidian.Setting(el2).setName("\uAE00\uAF34").setDesc(hasFolder ? `${FONT_FOLDER} \uD3F4\uB354\uC758 \uAE00\uAF34\uACFC \uC2A4\uB2C8\uD3AB \uAE00\uAF34\uB3C4 \uBAA9\uB85D\uC5D0 \uB098\uC635\uB2C8\uB2E4.` : `\uBCFC\uD2B8 \uB9E8 \uC704\uC5D0 ${FONT_FOLDER} \uD3F4\uB354\uB97C \uB9CC\uB4E4\uACE0 \uAE00\uAF34 \uD30C\uC77C\uC744 \uB123\uC73C\uBA74 \uBAA9\uB85D\uC5D0 \uB098\uC635\uB2C8\uB2E4.`).addDropdown((d) => {
      d.addOption("", "\uC2DC\uC2A4\uD15C");
      d.addOption("@mimic", "\uBBF8\uBBF9 \uACE0\uB515");
      for (const f of files) d.addOption("file:" + f.path, f.basename);
      for (const f of snips) {
        const on = pl.snippetOn(f.file);
        d.addOption("name:" + f.family, `${f.family} (\uC2A4\uB2C8\uD3AB${on === false ? "\xB7\uAEBC\uC9D0" : ""})`);
      }
      for (const n of pl.installedFonts) d.addOption("name:" + n, n);
      for (const v of new Set(values)) if (!known.has(v)) d.addOption(v, v.replace(/^(name|file):/, ""));
      if (!same) d.addOption("@mixed", "\uD0ED\uB9C8\uB2E4 \uB2E4\uB984");
      d.addOption("@type", "\uC9C1\uC811 \uC785\uB825");
      d.setValue(this.typingFont ? "@type" : cur).onChange(async (v) => {
        if (v === "@mixed") return;
        if (v === "@type") {
          this.typingFont = true;
          this.display();
          return;
        }
        this.typingFont = false;
        await this.set(skins, "font", v, true);
      });
    });
    if (!hasFolder) {
      st.addExtraButton((b) => b.setIcon("folder-plus").setTooltip(`${FONT_FOLDER} \uD3F4\uB354 \uB9CC\uB4E4\uAE30`).onClick(async () => {
        await pl.ensureFolder(FONT_FOLDER);
        new import_obsidian.Notice(`${FONT_FOLDER} \uD3F4\uB354\uB97C \uB9CC\uB4E4\uC5C8\uC2B5\uB2C8\uB2E4. \uAE00\uAF34 \uD30C\uC77C\uC744 \uB123\uC73C\uBA74 \uBAA9\uB85D\uC5D0 \uB098\uC635\uB2C8\uB2E4.`);
        this.display();
      }));
    }
    if ("queryLocalFonts" in window) {
      st.addExtraButton((b) => b.setIcon("download").setTooltip("\uC124\uCE58\uB41C \uAE00\uAF34 \uBD88\uB7EC\uC624\uAE30").onClick(async () => {
        if (await pl.loadInstalledFonts()) this.display();
        else new import_obsidian.Notice("\uC124\uCE58\uB41C \uAE00\uAF34 \uBAA9\uB85D\uC744 \uBD88\uB7EC\uC624\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4.");
      }));
    }
    if (this.typingFont) {
      new import_obsidian.Setting(el2).setName("\uAE00\uAF34 \uC774\uB984").addText((t) => t.setPlaceholder("\uC608: Nanum Gothic").setValue(same && cur.startsWith("name:") ? cur.slice(5) : "").onChange(async (v) => {
        for (const x of skins) pl.setLook(x, "font", v.trim() ? "name:" + v.trim() : "");
        await this.save();
      }));
    }
  }
  /** 색 고르기 + 되돌리기 */
  color(el2, skin, name, key) {
    const l = this.plugin.settings.skins[skin].look;
    const fallback = defaultColor(skin, key, l.mode);
    const st = new import_obsidian.Setting(el2).setName(name).setDesc(l[key] ? "\uC9C1\uC811 \uC120\uD0DD" : "\uAE30\uBCF8");
    st.addColorPicker((c) => c.setValue(l[key] || fallback).onChange(async (v) => {
      st.setDesc("\uC9C1\uC811 \uC120\uD0DD");
      await this.set([skin], key, v);
    }));
    st.addExtraButton((b) => b.setIcon("rotate-ccw").setTooltip("\uB418\uB3CC\uB9AC\uAE30").onClick(() => this.set([skin], key, "", true)));
  }
};
var NameModal = class extends import_obsidian.Modal {
  constructor(app, title, value, done, opts = {}) {
    super(app);
    this.title = title;
    this.value = value;
    this.done = done;
    this.opts = opts;
  }
  onOpen() {
    this.titleEl.setText(this.title);
    let v = this.value;
    let on = !!this.opts.toggleValue;
    const go = () => {
      if (!v.trim()) return;
      this.close();
      this.done(v.trim(), on);
    };
    const name = new import_obsidian.Setting(this.contentEl).setName("\uC774\uB984").addText((t) => {
      t.setValue(v).onChange((x) => v = x);
      t.inputEl.focus();
      t.inputEl.addEventListener?.("keydown", (e) => {
        if (e.key === "Enter" && !e.isComposing) go();
      });
    });
    if (this.opts.desc) name.setDesc(this.opts.desc);
    if (this.opts.toggle) {
      const row = new import_obsidian.Setting(this.contentEl).setName(this.opts.toggle).addToggle((t) => t.setValue(on).onChange((x) => on = x));
      if (this.opts.toggleDesc) row.setDesc(this.opts.toggleDesc);
    }
    new import_obsidian.Setting(this.contentEl).addButton((b) => b.setButtonText(this.opts.button ?? "\uC800\uC7A5").setCta().onClick(go));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ConfirmModal = class extends import_obsidian.Modal {
  constructor(app, title, message, button, done) {
    super(app);
    this.title = title;
    this.message = message;
    this.button = button;
    this.done = done;
  }
  onOpen() {
    this.titleEl.setText(this.title);
    this.contentEl.createEl("p", { text: this.message });
    new import_obsidian.Setting(this.contentEl).addButton((b) => b.setButtonText("\uCDE8\uC18C").onClick(() => this.close())).addButton((b) => b.setButtonText(this.button).setWarning().onClick(async () => {
      this.close();
      await this.done();
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ResetModal = class extends import_obsidian.Modal {
  constructor(app, plugin, after) {
    super(app);
    this.plugin = plugin;
    this.after = after;
  }
  onOpen() {
    this.titleEl.setText("\uCD08\uAE30\uD654");
    const { contentEl } = this;
    contentEl.createEl("p", {
      cls: "setting-item-description",
      text: "\uACE0\uB978 \uD0ED\uC758 \uBAA8\uC591, \uC0C9, \uAE00\uAF34, \uCD94\uAC00 CSS, \uD2C0, \uC2DC\uAC04 \uD615\uC2DD\uC744 \uCC98\uC74C \uC0C1\uD0DC\uB85C \uB418\uB3CC\uB9BD\uB2C8\uB2E4. \uD504\uB85C\uD544 \uC0AC\uC9C4\xB7\uC0AC\uB78C \uBAA9\uB85D, \uC801\uC6A9\uD560 \uACF3, \uC800\uC7A5\uD55C \uD14C\uB9C8\uB294 \uB0A8\uC2B5\uB2C8\uB2E4."
    });
    const pick = /* @__PURE__ */ new Set();
    const list = contentEl.createDiv({ cls: "mimic-checks" });
    let go;
    for (const { id, label } of SKINS) {
      const row = list.createEl("label", { cls: "mimic-check" });
      const cb = row.createEl("input", { type: "checkbox" });
      row.createSpan({ text: label });
      cb.onchange = () => {
        if (cb.checked) pick.add(id);
        else pick.delete(id);
        go?.setDisabled(pick.size === 0);
      };
    }
    new import_obsidian.Setting(contentEl).addButton((b) => b.setButtonText("\uCDE8\uC18C").onClick(() => this.close())).addButton((b) => {
      go = b;
      b.setButtonText("\uCD08\uAE30\uD654").setWarning().setDisabled(true).onClick(() => {
        if (!pick.size) return;
        for (const x of pick) this.plugin.resetSkin(x);
        this.close();
        this.after();
      });
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var FontDeleteModal = class extends import_obsidian.Modal {
  constructor(app, plugin, after) {
    super(app);
    this.plugin = plugin;
    this.after = after;
  }
  onOpen() {
    this.titleEl.setText("\uAE00\uAF34 \uC9C0\uC6B0\uAE30");
    const { contentEl } = this;
    const pl = this.plugin;
    const files = pl.fontFiles();
    if (!files.length) {
      contentEl.createEl("p", { cls: "setting-item-description", text: `${FONT_FOLDER} \uD3F4\uB354\uC5D0 \uAE00\uAF34 \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uAE30\uAE30\uC5D0 \uAE54\uB9B0 \uAE00\uAF34\uACFC \uC2A4\uB2C8\uD3AB \uAE00\uAF34\uC740 \uC5EC\uAE30\uC11C \uC9C0\uC6B8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.` });
      return;
    }
    contentEl.createEl("p", {
      cls: "setting-item-description",
      text: "\uACE0\uB978 \uAE00\uAF34 \uD30C\uC77C\uC744 \uD734\uC9C0\uD1B5\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uADF8 \uAE00\uAF34\uC744 \uC4F0\uB358 \uD0ED\uC740 \uAE30\uBCF8 \uAE00\uAF34\uC774 \uB418\uACE0, \uADF8 \uAE00\uAF34\uC744 \uB2F4\uC740 \uD14C\uB9C8\uB294 \uACE0\uB974\uBA74 \uAE00\uAF34\uB9CC \uAE30\uBCF8\uC73C\uB85C \uBCF4\uC785\uB2C8\uB2E4."
    });
    const pick = /* @__PURE__ */ new Set();
    let go;
    const list = contentEl.createDiv({ cls: "mimic-checks mimic-file-list" });
    for (const f of files) {
      const use = pl.fontUsers(f.path);
      const size = f.stat?.size ? `${(f.stat.size / 1024 / 1024).toFixed(1)}MB` : "";
      const where = [use.tabs.length ? `\uC4F0\uB294 \uD0ED: ${use.tabs.join(", ")}` : "", use.themes.length ? `\uB2F4\uC740 \uD14C\uB9C8: ${use.themes.join(", ")}` : ""].filter(Boolean);
      checkRow(list, f.path.slice(FONT_FOLDER.length + 1), false, (v) => {
        v ? pick.add(f) : pick.delete(f);
        go?.setDisabled(!pick.size);
      }, [size, ...where.length ? where : ["\uC4F0\uB294 \uACF3 \uC5C6\uC74C"]].filter(Boolean).join(" \xB7 "));
    }
    new import_obsidian.Setting(contentEl).addButton((b) => b.setButtonText("\uCDE8\uC18C").onClick(() => this.close())).addButton((b) => {
      go = b;
      b.setButtonText("\uC0AD\uC81C").setWarning().setDisabled(true).onClick(async () => {
        if (!pick.size) return;
        const n = await pl.removeFontFiles(files.filter((f) => pick.has(f)));
        await pl.saveSettings();
        this.close();
        this.after();
        new import_obsidian.Notice(`\uAE00\uAF34 ${n}\uAC1C\uB97C \uD734\uC9C0\uD1B5\uC73C\uB85C \uBCF4\uB0C8\uC2B5\uB2C8\uB2E4.`);
      });
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ThemeDeleteModal = class extends import_obsidian.Modal {
  constructor(app, plugin, after) {
    super(app);
    this.plugin = plugin;
    this.after = after;
  }
  onOpen() {
    this.titleEl.setText("\uD14C\uB9C8 \uC0AD\uC81C");
    const { contentEl } = this;
    const pl = this.plugin;
    const themes = pl.themes;
    if (!themes.length) {
      contentEl.createEl("p", { cls: "setting-item-description", text: `${THEME_FOLDER} \uD3F4\uB354\uC5D0 \uD14C\uB9C8 \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4. \uC2DC\uC2A4\uD15C\xB7\uB77C\uC774\uD2B8\xB7\uB2E4\uD06C\uB294 \uC9C0\uC6B8 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.` });
      return;
    }
    contentEl.createEl("p", {
      cls: "setting-item-description",
      text: "\uACE0\uB978 \uD14C\uB9C8\uC758 \uD30C\uC77C\uC744 \uD734\uC9C0\uD1B5\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uADF8 \uD14C\uB9C8\uB97C \uC4F0\uB358 \uD0ED\uC740 \uC9C0\uAE08 \uBAA8\uC591 \uADF8\uB300\uB85C '\uC0AC\uC6A9\uC790 \uC124\uC815'\uC774 \uB429\uB2C8\uB2E4. \uD14C\uB9C8\uC5D0 \uC4F0\uC778 \uAE00\uAF34\xB7\uC0AC\uC9C4 \uD30C\uC77C\uC740 \uB0A8\uC2B5\uB2C8\uB2E4."
    });
    const pick = /* @__PURE__ */ new Set();
    let go;
    const list = contentEl.createDiv({ cls: "mimic-checks mimic-file-list" });
    for (const t of themes) {
      const tabs = SKINS.filter(({ id }) => t.skins[id]).map(({ label }) => label).join(", ");
      checkRow(list, t.name, false, (v) => {
        v ? pick.add(t) : pick.delete(t);
        go?.setDisabled(!pick.size);
      }, [tabs, t.file].filter(Boolean).join(" \xB7 "));
    }
    new import_obsidian.Setting(contentEl).addButton((b) => b.setButtonText("\uCDE8\uC18C").onClick(() => this.close())).addButton((b) => {
      go = b;
      b.setButtonText("\uC0AD\uC81C").setWarning().setDisabled(true).onClick(async () => {
        if (!pick.size) return;
        const n = await pl.removeThemes(themes.filter((t) => pick.has(t)).map((t) => t.id));
        await pl.saveSettings();
        this.close();
        this.after();
        new import_obsidian.Notice(`\uD14C\uB9C8 ${n}\uAC1C\uB97C \uC9C0\uC6E0\uC2B5\uB2C8\uB2E4. \uD30C\uC77C\uC740 \uD734\uC9C0\uD1B5\uC5D0 \uC788\uC2B5\uB2C8\uB2E4.`);
      });
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ScopeModal = class extends import_obsidian.Modal {
  constructor(app, plugin, after) {
    super(app);
    this.plugin = plugin;
    this.after = after;
    this.open_ = /* @__PURE__ */ new Set();
    this.query = "";
  }
  onOpen() {
    this.titleEl.setText("\uC801\uC6A9\uD560 \uACF3");
    this.modalEl.addClass("mimic-scope-modal");
    const search = this.contentEl.createEl("input", { type: "search", cls: "mimic-scope-search", attr: { placeholder: "\uD3F4\uB354\xB7\uB178\uD2B8 \uC774\uB984 \uCC3E\uAE30" } });
    search.addEventListener("input", () => {
      this.query = search.value.trim().toLowerCase();
      this.render();
    });
    this.listEl = this.contentEl.createDiv({ cls: "mimic-scope-list" });
    for (const p of this.plugin.settings.memoScope) {
      const parts = p.replace(/\/$/, "").split("/");
      for (let i = 1; i < parts.length; i++) this.open_.add(parts.slice(0, i).join("/"));
    }
    this.render();
  }
  kids(f) {
    return f.children.filter((c) => !c.name.startsWith(".") && (c instanceof import_obsidian.TFolder || c instanceof import_obsidian.TFile && c.extension === "md")).sort((a, b) => Number(b instanceof import_obsidian.TFolder) - Number(a instanceof import_obsidian.TFolder) || a.name.localeCompare(b.name, "ko", { numeric: true }));
  }
  chosen(path) {
    return this.plugin.settings.memoScope.some((x) => x.replace(/\/$/, "") === path);
  }
  async set(path, on) {
    const s = this.plugin.settings;
    s.memoScope = toggleScope(s.memoScope, path, on);
    await this.plugin.saveSettings();
    this.render();
  }
  render() {
    this.listEl.empty();
    if (this.query) {
      const hits = this.app.vault.getAllLoadedFiles().filter((f) => f.path !== "/" && !f.path.split("/").some((x) => x.startsWith("."))).filter((f) => f instanceof import_obsidian.TFolder || f instanceof import_obsidian.TFile && f.extension === "md").filter((f) => f.name.toLowerCase().includes(this.query)).sort((a, b) => a.path.localeCompare(b.path, "ko", { numeric: true }));
      if (!hits.length) this.listEl.createDiv({ cls: "mimic-scope-empty", text: "\uCC3E\uB294 \uD3F4\uB354\xB7\uB178\uD2B8\uAC00 \uC5C6\uC2B5\uB2C8\uB2E4." });
      for (const f of hits) this.row(f, 0, true);
      return;
    }
    const top = this.kids(this.app.vault.getRoot());
    if (!top.length) this.listEl.createDiv({ cls: "mimic-scope-empty", text: "\uBCFC\uD2B8\uAC00 \uBE44\uC5B4 \uC788\uC2B5\uB2C8\uB2E4." });
    for (const f of top) this.branch(f, 0);
  }
  branch(f, depth) {
    this.row(f, depth, false);
    if (f instanceof import_obsidian.TFolder && this.open_.has(f.path)) for (const c of this.kids(f)) this.branch(c, depth + 1);
  }
  row(f, depth, flat) {
    const row = this.listEl.createDiv({ cls: "mimic-scope-row" });
    row.style.paddingLeft = `${depth * 18 + 4}px`;
    const arrow = row.createSpan({ cls: "mimic-scope-arrow" });
    if (f instanceof import_obsidian.TFolder && !flat && this.kids(f).length) {
      const open = this.open_.has(f.path);
      arrow.setText(open ? "\u25BE" : "\u25B8");
      arrow.onclick = () => {
        if (open) this.open_.delete(f.path);
        else this.open_.add(f.path);
        this.render();
      };
    }
    const label = row.createEl("label", { cls: "mimic-check" });
    const cb = label.createEl("input", { type: "checkbox" });
    const parts = f.path.split("/");
    const byParent = parts.slice(0, -1).some((_, i) => this.chosen(parts.slice(0, i + 1).join("/")));
    cb.checked = byParent || this.chosen(f.path);
    cb.disabled = byParent;
    cb.onchange = () => this.set(f.path, cb.checked);
    label.createSpan({ text: (f instanceof import_obsidian.TFolder ? "\u{1F4C1} " : "") + (flat ? f.path : f.name.replace(/\.md$/, "")) });
  }
  onClose() {
    this.contentEl.empty();
    this.after();
  }
};
function checkRow(parent, label, on, change, desc = "") {
  const row = parent.createEl("label", { cls: "mimic-check" });
  const cb = row.createEl("input", { type: "checkbox" });
  cb.checked = on;
  row.createSpan({ text: label });
  if (desc) row.createSpan({ cls: "mimic-check-desc", text: desc });
  cb.onchange = () => change(cb.checked);
  return cb;
}
var ExportModal = class extends import_obsidian.Modal {
  constructor(app, plugin, skin) {
    super(app);
    this.plugin = plugin;
    this.skin = skin;
  }
  onOpen() {
    this.titleEl.setText("\uB0B4\uBCF4\uB0B4\uAE30");
    const { contentEl } = this;
    const pick = new Set(this.skin ? [this.skin] : SKINS.map((x) => x.id));
    const parts = /* @__PURE__ */ new Set(["looks"]);
    let name = "";
    new import_obsidian.Setting(contentEl).setName("\uC774\uB984").addText((t) => t.onChange((x) => name = x));
    contentEl.createEl("p", { cls: "setting-item-description", text: "\uB2F4\uC744 \uD0ED" });
    const tabs = contentEl.createDiv({ cls: "mimic-checks" });
    for (const { id, label } of SKINS) checkRow(tabs, label, pick.has(id), (v) => {
      if (v) pick.add(id);
      else pick.delete(id);
      drawPeople();
    });
    contentEl.createEl("p", { cls: "setting-item-description", text: "\uB2F4\uC744 \uAC83 (\uC0AC\uC9C4\uC740 \uD30C\uC77C \uC548\uC5D0 \uADF8\uB9BC\uC9F8 \uB4E4\uC5B4\uAC11\uB2C8\uB2E4)" });
    const what = contentEl.createDiv({ cls: "mimic-checks" });
    const hint = {
      looks: "",
      fonts: "\uAC89\uBAA8\uC591\uC5D0 \uC4F4 \uAE00\uAF34\uC744 \uD30C\uC77C\uC9F8 \uB2F4\uC2B5\uB2C8\uB2E4. \uD55C\uAE00 \uAE00\uAF34\uC740 \uC218 MB\uB77C \uD30C\uC77C\uC774 \uCEE4\uC9C0\uACE0, \uB0A8\uC5D0\uAC8C \uC904 \uB550 \uAE00\uAF34 \uB77C\uC774\uC120\uC2A4\uB97C \uD655\uC778\uD574 \uC8FC\uC2ED\uC2DC\uC624.",
      people: "\uCE74\uD1A1\xB7\uC5D0\uD0C0\xB7\uD2B8\uC704\uD130\xB7\uBA54\uBAA8\uC7A5",
      templates: "",
      clocks: "\uCE74\uD1A1\xB7\uBA54\uBAA8\uC7A5",
      memoScope: "\uBA54\uBAA8\uC7A5"
    };
    const store = this.plugin.people;
    const chosen = new Set(SKINS.flatMap(({ id }) => hasPeople(id) ? store.list(id) : []));
    let peopleBox = null;
    const drawPeople = () => {
      if (!peopleBox) return;
      peopleBox.empty();
      peopleBox.style.display = parts.has("people") ? "" : "none";
      if (!parts.has("people")) return;
      let any = false;
      for (const g of store.groups) {
        const rows = SKINS.filter(({ id }) => pick.has(id) && hasPeople(id)).flatMap(({ id, label }) => {
          const used = new Set(store.list(id));
          return (g.people[id] ?? []).filter((p) => used.has(p)).map((p) => ({ p, label }));
        });
        if (!rows.length) continue;
        any = true;
        const on = rows.filter((r) => chosen.has(r.p)).length;
        const box = peopleBox;
        const head = checkRow(box, g.name, on === rows.length, (v) => {
          for (const r of rows) v ? chosen.add(r.p) : chosen.delete(r.p);
          drawPeople();
        }, `${on}/${rows.length}\uBA85`);
        head.indeterminate = on > 0 && on < rows.length;
        const inner = box.createDiv({ cls: "mimic-checks mimic-export-group" });
        for (const r of rows) {
          checkRow(inner, [r.p.name.trim(), r.p.handle ? "@" + r.p.handle : ""].filter(Boolean).join(" ") || "(\uC774\uB984 \uC5C6\uC74C)", chosen.has(r.p), (v) => {
            v ? chosen.add(r.p) : chosen.delete(r.p);
            drawPeople();
          }, r.label);
        }
      }
      if (!any) peopleBox.createDiv({ cls: "mimic-check-desc", text: "\uACE0\uB978 \uD0ED\uC5D0 \uB4F1\uB85D\uD55C \uC0AC\uB78C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." });
    };
    for (const { id, label } of BUNDLE_PARTS) {
      checkRow(what, label, parts.has(id), (v) => {
        if (v) parts.add(id);
        else parts.delete(id);
        if (id === "people") drawPeople();
      }, hint[id]);
      if (id === "people") peopleBox = what.createDiv({ cls: "mimic-checks mimic-export-people" });
    }
    drawPeople();
    const build = async () => {
      if (!name.trim() || !pick.size || !parts.size) {
        new import_obsidian.Notice("\uC774\uB984, \uB2F4\uC744 \uD0ED, \uB2F4\uC744 \uAC83\uC744 \uACE8\uB77C \uC8FC\uC2ED\uC2DC\uC624.");
        return null;
      }
      if (parts.has("fonts") && !parts.has("looks")) new import_obsidian.Notice("\uAE00\uAF34 \uD30C\uC77C\uC740 \uAC89\uBAA8\uC591\uACFC \uD568\uAED8 \uB2F4\uC744 \uB54C\uB9CC \uB4E4\uC5B4\uAC11\uB2C8\uB2E4.");
      if (parts.has("people") && !chosen.size) new import_obsidian.Notice("\uACE0\uB978 \uC0AC\uB78C\uC774 \uC5C6\uC5B4\uC11C \uC0AC\uB78C \uBAA9\uB85D\uC740 \uB2F4\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.");
      const r = await this.plugin.buildBundle(name.trim(), SKINS.map((x) => x.id).filter((x) => pick.has(x)), BUNDLE_PARTS.map((x) => x.id).filter((x) => parts.has(x)), (p) => chosen.has(p));
      if (r.missing.length) new import_obsidian.Notice(`\uB2F4\uC9C0 \uBABB\uD55C \uAE00\uAF34: ${r.missing.join(", ")} (\uBC1B\uB294 \uCABD\uC5D0 \uAC19\uC740 \uAE00\uAF34\uC774 \uC788\uC5B4\uC57C \uBCF4\uC785\uB2C8\uB2E4)`, 8e3);
      return r.bundle;
    };
    new import_obsidian.Setting(contentEl).setDesc("\uACF5\uC720\uD558\uAE30\uB294 \uAE30\uAE30\uC758 \uACF5\uC720 \uCC3D\uC744 \uC5FD\uB2C8\uB2E4. \uCEF4\uD4E8\uD130\uB294 \uD30C\uC77C\uB85C \uB0B4\uB824\uBC1B\uACE0, \uACF5\uC720 \uCC3D\uC774 \uC5C6\uB294 \uD3F0\uC740 \uBCFC\uD2B8\uC5D0 \uC800\uC7A5\uD558\uACE0 \uAE00\uAF34 \uBE80 \uB0B4\uC6A9\uC744 \uD074\uB9BD\uBCF4\uB4DC\uC5D0 \uBCF5\uC0AC\uD569\uB2C8\uB2E4.").addButton((b) => b.setButtonText("\uBCFC\uD2B8\uC5D0 \uC800\uC7A5").onClick(async () => {
      const bundle = await build();
      if (!bundle) return;
      const path = await this.plugin.saveBundle(bundle);
      this.close();
      new import_obsidian.Notice(`\uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4: ${path}`);
    })).addButton((b) => b.setButtonText("\uACF5\uC720\uD558\uAE30").setCta().onClick(async () => {
      const bundle = await build();
      if (!bundle) return;
      const r = await this.plugin.shareBundle(bundle);
      if (r.how === "cancelled") return;
      this.close();
      if (r.how === "downloaded") new import_obsidian.Notice(`\uB0B4\uB824\uBC1B\uC558\uC2B5\uB2C8\uB2E4: ${this.plugin.bundleFileName(bundle)}`);
      if (r.how === "saved") {
        new import_obsidian.Notice(`\uC774 \uAE30\uAE30\uC5D0\uC11C\uB294 \uACF5\uC720 \uCC3D\uC744 \uC5F4 \uC218 \uC5C6\uC5B4 \uBCFC\uD2B8\uC5D0 \uC800\uC7A5\uD588\uC2B5\uB2C8\uB2E4: ${r.path}${r.copied ? "\n\uAE00\uAF34\uC744 \uBE80 \uB0B4\uC6A9\uC740 \uD074\uB9BD\uBCF4\uB4DC\uC5D0\uB3C4 \uBCF5\uC0AC\uD588\uC2B5\uB2C8\uB2E4. \uBA54\uC2E0\uC800\uC5D0 \uBD99\uC5EC \uB123\uC73C\uBA74 \uBC1B\uB294 \uCABD\uC5D0\uC11C '\uBD99\uC5EC\uB123\uAE30\uB85C \uAC00\uC838\uC624\uAE30'\uB85C \uC4F8 \uC218 \uC788\uC2B5\uB2C8\uB2E4." : ""}`, 12e3);
      }
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
var ImportModal = class extends import_obsidian.Modal {
  constructor(app, plugin, after) {
    super(app);
    this.plugin = plugin;
    this.after = after;
  }
  onOpen() {
    this.titleEl.setText("\uAC00\uC838\uC624\uAE30");
    this.chooseFile();
  }
  chooseFile() {
    const { contentEl } = this;
    contentEl.empty();
    new import_obsidian.Setting(contentEl).setName("\uAE30\uAE30\uC5D0\uC11C \uACE0\uB974\uAE30").setDesc(`\uD3F0\xB7\uCEF4\uD4E8\uD130\uC5D0 \uBC1B\uC544 \uB454 .json \uD30C\uC77C\uC744 \uBC14\uB85C \uACE0\uB985\uB2C8\uB2E4. \uC5EC\uB7EC \uAC1C\uB97C \uD55C \uBC88\uC5D0 \uACE8\uB77C\uB3C4 \uB429\uB2C8\uB2E4. \uD14C\uB9C8\uB294 ${THEME_FOLDER} \uD3F4\uB354\uC5D0 \uD30C\uC77C\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4.`).addButton((b) => b.setButtonText("\uD30C\uC77C \uACE0\uB974\uAE30").setCta().onClick(async () => {
      const list2 = await pickFiles(".json,application/json");
      if (list2.length === 1) this.open_(await list2[0].text(), list2[0].name);
      else if (list2.length > 1) await this.importMany(await Promise.all(list2.map(async (f) => ({ text: await f.text(), name: f.name }))));
    }));
    let pasted = "";
    const paste = new import_obsidian.Setting(contentEl).setName("\uBD99\uC5EC\uB123\uAE30\uB85C \uAC00\uC838\uC624\uAE30").setDesc("\uBA54\uC2E0\uC800 \uB4F1\uC73C\uB85C \uBC1B\uC740 \uB0B4\uC6A9\uC744 \uBD99\uC5EC \uB123\uC2B5\uB2C8\uB2E4.").setClass("mimic-template").setClass("mimic-paste");
    paste.addTextArea((t) => t.setPlaceholder('{"type": "mimic-theme", ...}').onChange((v) => pasted = v));
    paste.addButton((b) => b.setButtonText("\uC77D\uAE30").onClick(() => {
      if (pasted.trim()) this.open_(pasted, "\uBD99\uC5EC\uB123\uAE30");
    }));
    const files = this.app.vault.getFiles().filter((f) => f.extension.toLowerCase() === "json").sort((a, b) => Number(b.path.startsWith(THEME_FOLDER + "/")) - Number(a.path.startsWith(THEME_FOLDER + "/")) || a.path.localeCompare(b.path));
    new import_obsidian.Setting(contentEl).setName("\uBCFC\uD2B8 \uC548 \uD30C\uC77C").setHeading();
    if (!files.length) {
      contentEl.createEl("p", { cls: "setting-item-description", text: "\uBCFC\uD2B8\uC5D0 .json \uD30C\uC77C\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." });
      return;
    }
    contentEl.createEl("p", { cls: "setting-item-description", text: "\uCCB4\uD06C\uD55C \uD30C\uC77C\uC744 \uD55C \uBC88\uC5D0 \uAC00\uC838\uC624\uAC70\uB098 \uC9C0\uC6C1\uB2C8\uB2E4. \uC5EC\uB7EC \uAC1C\uB294 \uAC89\uBAA8\uC591\xB7\uAE00\uAF34\xB7\uC0AC\uB78C\uB9CC \uAC00\uC838\uC624\uACE0, \uD558\uB098\uB9CC \uACE0\uB974\uBA74 \uD2C0\xB7\uC2DC\uAC04 \uD615\uC2DD\uAE4C\uC9C0 \uACE8\uB77C \uAC00\uC838\uC62C \uC218 \uC788\uC2B5\uB2C8\uB2E4." });
    const pick = /* @__PURE__ */ new Set();
    const list = contentEl.createDiv({ cls: "mimic-checks mimic-file-list" });
    let all = null;
    let go, del;
    const sync = () => {
      go?.setDisabled(!pick.size);
      del?.setDisabled(!pick.size);
      if (all) {
        all.checked = pick.size === files.length;
        all.indeterminate = pick.size > 0 && pick.size < files.length;
      }
    };
    const boxes = [];
    if (files.length > 1) {
      all = checkRow(list, "\uBAA8\uB450", false, (v) => {
        for (const f of files) v ? pick.add(f) : pick.delete(f);
        for (const cb of boxes) cb.checked = v;
        sync();
      });
    }
    for (const f of files) {
      const dir = f.parent?.path && f.parent.path !== "/" ? f.parent.path : "";
      boxes.push(checkRow(list, f.name, false, (v) => {
        v ? pick.add(f) : pick.delete(f);
        sync();
      }, dir));
    }
    new import_obsidian.Setting(contentEl).addButton((b) => {
      del = b;
      b.setButtonText("\uC0AD\uC81C").setWarning().setDisabled(true).onClick(() => {
        const chosen = files.filter((f) => pick.has(f));
        if (!chosen.length) return;
        const names = chosen.map((f) => f.name);
        new ConfirmModal(this.app, "\uD30C\uC77C \uC0AD\uC81C", `${names.slice(0, 5).join(", ")}${names.length > 5 ? ` \uC678 ${names.length - 5}\uAC1C` : ""}\uB97C \uD734\uC9C0\uD1B5\uC73C\uB85C \uC62E\uAE41\uB2C8\uB2E4. ${THEME_FOLDER} \uD3F4\uB354\uC758 \uD14C\uB9C8 \uD30C\uC77C\uC774\uBA74 \uD14C\uB9C8 \uBAA9\uB85D\uC5D0\uC11C\uB3C4 \uBE60\uC9C0\uACE0, \uADF8 \uD14C\uB9C8\uB97C \uC4F0\uB358 \uD0ED\uC740 \uC9C0\uAE08 \uBAA8\uC591 \uADF8\uB300\uB85C '\uC0AC\uC6A9\uC790 \uC124\uC815'\uC774 \uB429\uB2C8\uB2E4.`, "\uC0AD\uC81C", async () => {
          const gone = chosen.filter((f) => this.plugin.themes.some((t) => t.id === f.path)).map((f) => f.path);
          for (const f of chosen) await this.plugin.trashFile(f);
          await this.plugin.syncThemes({ gone });
          const themes = gone.length;
          await this.plugin.saveSettings();
          this.after();
          new import_obsidian.Notice(`\uD30C\uC77C ${chosen.length}\uAC1C\uB97C \uC9C0\uC6E0\uC2B5\uB2C8\uB2E4.${themes ? ` \uD14C\uB9C8 \uBAA9\uB85D\uC5D0\uC11C\uB3C4 ${themes}\uAC1C\uB97C \uBE90\uC2B5\uB2C8\uB2E4.` : ""}`);
          this.chooseFile();
        }).open();
      });
    }).addButton((b) => {
      go = b;
      b.setButtonText("\uAC00\uC838\uC624\uAE30").setCta().setDisabled(true).onClick(async () => {
        const chosen = files.filter((f) => pick.has(f));
        if (chosen.length === 1) this.open_(await this.app.vault.read(chosen[0]), chosen[0].name, chosen[0].path);
        else if (chosen.length > 1) await this.importMany(await Promise.all(chosen.map(async (f) => ({ text: await this.app.vault.read(f), name: f.name, path: f.path }))));
      });
    });
  }
  /** 여러 파일을 한 번에: 파일마다 든 것을 다 가져옴. path는 볼트 안 파일일 때 */
  async importMany(list) {
    const themes = [];
    const bad = [];
    let people2 = 0, fonts = 0;
    for (const { text, name, path } of list) {
      const b = this.plugin.readBundleText(text, name);
      if (!b) {
        bad.push(name);
        continue;
      }
      const r = await this.plugin.importBundle(b, { name, path }, bundleParts(b).filter((p) => p === "looks" || p === "fonts" || p === "people"));
      if (r.theme) themes.push(r.theme.name);
      people2 += r.people;
      fonts += r.fonts;
    }
    await this.plugin.saveSettings();
    this.close();
    this.after();
    const done = [];
    if (themes.length) done.push(`\uD14C\uB9C8 ${themes.length}\uAC1C`);
    if (fonts) done.push(`\uAE00\uAF34 ${fonts}\uAC1C`);
    if (people2) done.push(`\uC0AC\uB78C ${people2}\uBA85`);
    if (themes.length) done.push(`\uD14C\uB9C8 \uD30C\uC77C\uC740 ${THEME_FOLDER} \uD3F4\uB354\uC5D0`);
    new import_obsidian.Notice(`${done.length ? `\uAC00\uC838\uC654\uC2B5\uB2C8\uB2E4: ${done.join(", ")}` : "\uAC00\uC838\uC628 \uAC83\uC774 \uC5C6\uC2B5\uB2C8\uB2E4."}${bad.length ? `
\uBBF8\uBBF9 \uD30C\uC77C\uC774 \uC544\uB2C8\uB77C \uAC74\uB108\uB700: ${bad.join(", ")}` : ""}`, bad.length ? 8e3 : 4e3);
  }
  /** 파일에 든 것을 보여 주고 고르게 함. path는 볼트 안 파일일 때 */
  open_(text, fileName, path) {
    const b = this.plugin.readBundleText(text, fileName);
    if (!b) {
      new import_obsidian.Notice("\uBBF8\uBBF9 \uD30C\uC77C\uC774 \uC544\uB2C8\uAC70\uB098 \uB4E0 \uAC83\uC774 \uC5C6\uC2B5\uB2C8\uB2E4.");
      return;
    }
    const { contentEl } = this;
    contentEl.empty();
    const has = bundleParts(b);
    const parts = new Set(has.filter((p) => p !== "templates" && p !== "clocks"));
    contentEl.createEl("p", { text: `${b.name} (${fileName})` });
    contentEl.createEl("p", { cls: "setting-item-description", text: "\uAC00\uC838\uC62C \uAC83\uC744 \uACE0\uB985\uB2C8\uB2E4. \uB044\uBA74 \uADF8\uAC83\uC740 \uAC00\uC838\uC624\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4." });
    const list = contentEl.createDiv({ cls: "mimic-checks" });
    const tabsOf = (o) => SKINS.filter(({ id }) => o[id] !== void 0).map(({ label }) => label).join(", ");
    const who = SKINS.flatMap(({ id }) => b.people[id] ?? []).map((p) => p.name);
    const desc = {
      looks: `${tabsOf(b.looks)} \xB7 ${THEME_FOLDER} \uD3F4\uB354\uC5D0 \uD14C\uB9C8 \uD30C\uC77C\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4. \uB2F4\uAE34 \uAE00\uAF34\xB7\uC0AC\uC9C4\uC740 \uAC01 \uD3F4\uB354\uC5D0 \uB530\uB85C \uD480\uACE0 \uD14C\uB9C8\uC5D0\uB294 \uADF8 \uACBD\uB85C\uB9CC \uC801\uC2B5\uB2C8\uB2E4`,
      fonts: `${Object.values(b.fonts).map((f) => f.name).join(", ")} \xB7 ${FONT_FOLDER} \uD3F4\uB354\uC5D0 \uD480\uACE0 \uD14C\uB9C8\uAC00 \uADF8 \uAE00\uAF34\uC744 \uC501\uB2C8\uB2E4 (\uAC89\uBAA8\uC591\uACFC \uD568\uAED8\uC77C \uB54C\uB9CC)`,
      people: `${[...new Set(who)].slice(0, 6).join(", ")}${new Set(who).size > 6 ? " \uC678" : ""} \xB7 \uC774\uB984\uC774 \uAC19\uC740 \uC0AC\uB78C\uC740 \uBC14\uB01D\uB2C8\uB2E4`,
      templates: `${tabsOf(b.templates)} \xB7 \uCF1C\uBA74 \uC9C0\uAE08 \uD2C0\uC744 \uC774\uAC83\uC73C\uB85C \uBC14\uAFC9\uB2C8\uB2E4`,
      clocks: `${tabsOf(b.clocks)} \xB7 \uCF1C\uBA74 \uC9C0\uAE08 \uD615\uC2DD\uC744 \uC774\uAC83\uC73C\uB85C \uBC14\uAFC9\uB2C8\uB2E4`,
      memoScope: `${b.memoScope?.length ?? 0}\uACF3 \xB7 \uC9C0\uAE08 \uBAA9\uB85D\uC5D0 \uB354\uD574\uC9D1\uB2C8\uB2E4`
    };
    for (const { id, label } of BUNDLE_PARTS) if (has.includes(id)) checkRow(list, label, parts.has(id), (v) => v ? parts.add(id) : parts.delete(id), desc[id]);
    if (has.includes("looks") && has.includes("people")) {
      contentEl.createEl("p", { cls: "setting-item-description", text: "\uAC89\uBAA8\uC591\uACFC \uC0AC\uB78C\uC744 \uD568\uAED8 \uAC00\uC838\uC624\uBA74 \uC0AC\uB78C\uC740 \uD14C\uB9C8\uC5D0 \uBD99\uC5B4\uC11C, \uADF8 \uD14C\uB9C8\uB97C \uACE0\uB97C \uB54C \uC0AC\uB78C \uBAA9\uB85D\uC5D0 \uB354\uD574\uC9D1\uB2C8\uB2E4. \uC0AC\uB78C\uB9CC \uAC00\uC838\uC624\uBA74 \uBC14\uB85C \uC774 \uD30C\uC77C \uC774\uB984\uC758 \uADF8\uB8F9\uC73C\uB85C \uB4E4\uC5B4\uAC11\uB2C8\uB2E4." });
    }
    new import_obsidian.Setting(contentEl).addButton((x) => x.setButtonText("\uB4A4\uB85C").onClick(() => this.chooseFile())).addButton((x) => x.setButtonText("\uAC00\uC838\uC624\uAE30").setCta().onClick(async () => {
      if (!parts.size) {
        new import_obsidian.Notice("\uAC00\uC838\uC62C \uAC83\uC744 \uACE8\uB77C \uC8FC\uC2ED\uC2DC\uC624.");
        return;
      }
      const r = await this.plugin.importBundle(b, { name: fileName, path }, [...parts]);
      await this.plugin.saveSettings();
      this.close();
      this.after();
      const done = [];
      if (r.theme) done.push(`\uD14C\uB9C8 ${r.theme.name} (${r.theme.file})`);
      if (r.fonts) done.push(`\uAE00\uAF34 ${r.fonts}\uAC1C`);
      if (r.people) done.push(`\uC0AC\uB78C ${r.people}\uBA85`);
      for (const p of ["templates", "clocks", "memoScope"]) if (parts.has(p)) done.push(BUNDLE_PARTS.find((x2) => x2.id === p).label);
      new import_obsidian.Notice(`\uAC00\uC838\uC654\uC2B5\uB2C8\uB2E4: ${done.join(", ")}`);
    }));
  }
  onClose() {
    this.contentEl.empty();
  }
};
Mimic.SettingTabForTest = MimicSettingTab;
var _PhotoPickModal = class _PhotoPickModal extends import_obsidian.Modal {
  constructor(app, editor, sourcePath) {
    super(app);
    this.editor = editor;
    this.sourcePath = sourcePath;
    this.picks = [];
    this.folder = "";
    this.query = "";
    this.shown = _PhotoPickModal.PAGE;
    this.tiles = /* @__PURE__ */ new Map();
  }
  onOpen() {
    this.titleEl.setText("\uC0AC\uC9C4 \uB123\uAE30");
    this.modalEl.addClass("mimic-pick-modal");
    const bar = this.contentEl.createDiv({ cls: "mimic-pick-bar" });
    const search = bar.createEl("input", { type: "search", cls: "mimic-pick-search", attr: { placeholder: "\uD30C\uC77C \uC774\uB984 \uCC3E\uAE30" } });
    search.addEventListener("input", () => {
      this.query = search.value;
      this.shown = _PhotoPickModal.PAGE;
      this.render();
    });
    const select = bar.createEl("select", { cls: "dropdown mimic-pick-folder" });
    select.createEl("option", { text: "\uBAA8\uB4E0 \uD3F4\uB354", attr: { value: "" } });
    for (const d of photoFolders(this.app.vault.getFiles())) select.createEl("option", { text: d, attr: { value: d } });
    select.addEventListener("change", () => {
      this.folder = select.value;
      this.shown = _PhotoPickModal.PAGE;
      this.render();
    });
    this.gridEl = this.contentEl.createDiv({ cls: "mimic-pick-grid" });
    this.moreEl = this.contentEl.createDiv({ cls: "mimic-pick-more" });
    const foot = this.contentEl.createDiv({ cls: "mimic-pick-foot" });
    this.countEl = foot.createSpan({ cls: "mimic-pick-count" });
    const clear = foot.createEl("button", { text: "\uBE44\uC6B0\uAE30" });
    clear.onclick = () => {
      this.picks = [];
      this.marks();
    };
    this.insertBtn = foot.createEl("button", { cls: "mod-cta", text: "\uB123\uAE30" });
    this.insertBtn.onclick = () => this.insert();
    this.render();
  }
  render() {
    this.gridEl.empty();
    this.moreEl.empty();
    this.tiles.clear();
    const list = photoChoices(this.app.vault.getFiles(), this.folder, this.query);
    if (!list.length) this.gridEl.createDiv({ cls: "mimic-pick-empty", text: this.query || this.folder ? "\uCC3E\uB294 \uC0AC\uC9C4\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." : "\uBCFC\uD2B8\uC5D0 \uC0AC\uC9C4\uC774 \uC5C6\uC2B5\uB2C8\uB2E4." });
    for (const f of list.slice(0, this.shown)) {
      const tile = this.gridEl.createDiv({ cls: "mimic-pick-tile", attr: { title: f.path } });
      const img = tile.createEl("img", { attr: { loading: "lazy", alt: f.name } });
      img.src = this.app.vault.getResourcePath(f);
      tile.createSpan({ cls: "mimic-pick-num" });
      tile.onclick = () => {
        this.picks = togglePick(this.picks, f.path);
        this.marks();
      };
      this.tiles.set(f.path, tile);
    }
    if (list.length > this.shown) {
      const more = this.moreEl.createEl("button", { text: `\uB354 \uBCF4\uAE30 (${list.length - this.shown}\uC7A5 \uB354 \uC788\uC2B5\uB2C8\uB2E4)` });
      more.onclick = () => {
        this.shown += _PhotoPickModal.PAGE;
        this.render();
      };
    }
    this.marks();
  }
  /** 고른 사진에 번호. 그림은 다시 그리지 않음 */
  marks() {
    for (const [path, tile] of this.tiles) {
      const n = this.picks.indexOf(path) + 1;
      tile.toggleClass("is-picked", n > 0);
      tile.querySelector(".mimic-pick-num")?.setText(n ? String(n) : "");
    }
    this.countEl?.setText(this.picks.length ? `${this.picks.length}\uC7A5 \uACE8\uB790\uC2B5\uB2C8\uB2E4` : "\uB123\uC744 \uC0AC\uC9C4\uC744 \uB204\uB985\uB2C8\uB2E4");
    if (this.insertBtn) this.insertBtn.disabled = !this.picks.length;
  }
  /** 고른 순서대로 사진 줄 */
  lines() {
    return this.picks.map((p) => photoLine(this.app, p, this.sourcePath));
  }
  insert() {
    if (!this.picks.length) return;
    insertText(this.editor, this.lines().join("\n"));
    this.close();
  }
  onClose() {
    this.contentEl.empty();
  }
};
_PhotoPickModal.PAGE = 60;
var PhotoPickModal = _PhotoPickModal;
