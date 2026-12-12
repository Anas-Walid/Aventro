const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const imageUpload = document.getElementById("imageUpload");
const chatList = document.getElementById("chatList");
const newChatBtn = document.getElementById("newChatBtn");
const headerLogo = document.getElementById("icon");

// Temporary storage for image uploads
let uploadedImageBase64 = null;
let uploadedImageMimeType = null;

// Global Multi-File & Code Workspace State
let uploadedFilesStore = [];
let uploadedCodeContent = null;
let uploadedCodeFileName = null;

// Dedicated Code Generation Tab State
let latestGeneratedCode = "";
let latestGeneratedLang = "html";
let codeSubviewMode = "code"; // "code" | "live"
let activePreviewBlobUrl = null;
let isSyncingEditorText = false;

const codeFileUpload = document.getElementById("codeFileUpload");
const multiFileUpload = document.getElementById("multiFileUpload");

// Clean Interface SVG Icon Library
function avenoIcon(name, size = 15, extraStyle = "") {
  const s = `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-2px;flex-shrink:0;${extraStyle}" aria-hidden="true"`;
  const icons = {
    code: `<svg ${s}><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    bolt: `<svg ${s}><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`,
    copy: `<svg ${s}><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>`,
    check: `<svg ${s}><polyline points="20 6 9 17 4 12"></polyline></svg>`,
    edit: `<svg ${s}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
    trash: `<svg ${s}><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
    close: `<svg ${s}><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
    note: `<svg ${s}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>`,
    task: `<svg ${s}><path d="M9 11l3 3L22 4"></path><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path></svg>`,
    download: `<svg ${s}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
    zoom: `<svg ${s}><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>`,
    image: `<svg ${s}><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
    folder: `<svg ${s}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>`,
    file: `<svg ${s}><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"></path><polyline points="13 2 13 9 20 9"></polyline></svg>`,
    alert: `<svg ${s}><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
    sparkle: `<svg ${s}><path d="M12 3l1.9 5.8L20 10.7l-5.8 1.9L12 18.4l-1.9-5.8L4 10.7l5.8-1.9L12 3z"></path></svg>`,
    sun: `<svg ${s}><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>`,
    moon: `<svg ${s}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>`,
    logout: `<svg ${s}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>`,
    key: `<svg ${s}><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"></path></svg>`,
    volumeOn: `<svg ${s}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`,
    volumeOff: `<svg ${s}><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`,
    calc: `<svg ${s}><rect x="4" y="2" width="16" height="20" rx="2"></rect><line x1="8" y1="6" x2="16" y2="6"></line><line x1="16" y1="14" x2="16" y2="18"></line><line x1="8" y1="10" x2="8.01" y2="10"></line><line x1="12" y1="10" x2="12.01" y2="10"></line><line x1="16" y1="10" x2="16.01" y2="10"></line><line x1="8" y1="14" x2="8.01" y2="14"></line><line x1="12" y1="14" x2="12.01" y2="14"></line><line x1="8" y1="18" x2="8.01" y2="18"></line><line x1="12" y1="18" x2="12.01" y2="18"></line></svg>`,
    clock: `<svg ${s}><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    weather: `<svg ${s}><path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"></path></svg>`,
    news: `<svg ${s}><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"></path><line x1="10" y1="6" x2="18" y2="6"></line><line x1="10" y1="10" x2="18" y2="10"></line><line x1="10" y1="14" x2="14" y2="14"></line></svg>`,
    book: `<svg ${s}><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"></path><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"></path></svg>`,
    chat: `<svg ${s}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`
  };
  return icons[name] || icons.sparkle;
}

function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function isLikelyCodeRequest(text) {
  return /\b(code|html|css|javascript|js|python|script|function|component|snippet|program|webpage|website|game|app|style|ui)\b/i.test(text);
}

// Tab Switching Logic (Chat Tab <-> Code Generation Tab)
function switchWorkspaceTab(tabName) {
  const chatTabBtn = document.getElementById("chatTabBtn");
  const codeTabBtn = document.getElementById("codeTabBtn");
  const chatTabPanel = document.getElementById("chatTabPanel");
  const codeTabPanel = document.getElementById("codeTabPanel");

  const isCode = tabName === "code";

  if (chatTabBtn) {
    chatTabBtn.classList.toggle("active", !isCode);
    chatTabBtn.setAttribute("aria-selected", String(!isCode));
  }
  if (codeTabBtn) {
    codeTabBtn.classList.toggle("active", isCode);
    codeTabBtn.setAttribute("aria-selected", String(isCode));
  }
  if (chatTabPanel) chatTabPanel.classList.toggle("active", !isCode);
  if (codeTabPanel) codeTabPanel.classList.toggle("active", isCode);

  if (isCode && codeSubviewMode === "live" && latestGeneratedCode) {
    requestAnimationFrame(() => {
      setTimeout(() => renderLivePreviewFrame(), 60);
    });
  }
}

function setCodeTabThinking(isThinking, promptText = "") {
  const generatingBox = document.getElementById("codeGeneratingBox");
  const resultBox = document.getElementById("codeResultBox");
  const statusText = document.getElementById("codeTabStatusText");
  const promptLabel = document.getElementById("codeGeneratingPromptLabel");
  const tabDot = document.getElementById("codeTabDot");

  if (tabDot) tabDot.classList.toggle("active", isThinking);

  if (isThinking) {
    switchWorkspaceTab("code");
    if (generatingBox) generatingBox.style.display = "flex";
    if (resultBox) resultBox.style.display = "none";
    if (statusText) statusText.textContent = "Thinking & writing code...";
    if (promptLabel) {
      const shortPrompt = promptText.length > 75 ? promptText.slice(0, 75) + "..." : promptText;
      promptLabel.textContent = shortPrompt ? `Prompt: "${shortPrompt}"` : "Building your snippet in the Code Tab";
    }
  } else {
    if (generatingBox) generatingBox.style.display = "none";
    if (resultBox) resultBox.style.display = "flex";
  }
}

function setCodeSubview(mode) {
  codeSubviewMode = mode;
  const viewSourceBtn = document.getElementById("viewSourceBtn");
  const viewLiveBtn = document.getElementById("viewLiveBtn");
  const codeTabPre = document.getElementById("codeTabPre");
  const codeLiveIframe = document.getElementById("codeLiveIframe");
  const codeEmptyState = document.getElementById("codeEmptyState");

  if (viewSourceBtn) viewSourceBtn.classList.toggle("active", mode === "code");
  if (viewLiveBtn) viewLiveBtn.classList.toggle("active", mode === "live");

  if (!latestGeneratedCode) {
    if (codeEmptyState) codeEmptyState.style.display = "flex";
    if (codeTabPre) codeTabPre.style.display = "none";
    if (codeLiveIframe) codeLiveIframe.style.display = "none";
    return;
  }

  if (codeEmptyState) codeEmptyState.style.display = "none";

  if (mode === "live") {
    if (codeTabPre) codeTabPre.style.display = "none";
    requestAnimationFrame(() => {
      setTimeout(() => renderLivePreviewFrame(), 60);
    });
  } else {
    if (codeLiveIframe) codeLiveIframe.style.display = "none";
    if (codeTabPre) {
      codeTabPre.style.display = "block";
      highlightEditableCodeElement();
    }
  }
}

function getEditorPlainText(el) {
  if (!el) return "";
  return el.innerText.replace(/\r\n/g, "\n");
}

function highlightEditableCodeElement() {
  const codeEl = document.getElementById("codeTabCode");
  if (!codeEl || !window.Prism) return;

  let caretOffset = 0;
  const selection = window.getSelection();
  if (selection && selection.rangeCount > 0 && codeEl.contains(selection.getRangeAt(0).startContainer)) {
    const range = selection.getRangeAt(0).cloneRange();
    range.selectNodeContents(codeEl);
    range.setEnd(selection.getRangeAt(0).startContainer, selection.getRangeAt(0).startOffset);
    caretOffset = range.toString().length;
  }

  isSyncingEditorText = true;
  codeEl.className = `language-${latestGeneratedLang}`;
  Prism.highlightElement(codeEl);

  if (selection && caretOffset > 0) {
    try {
      let currentOffset = 0;
      const walker = document.createTreeWalker(codeEl, NodeFilter.SHOW_TEXT, null);
      let node;
      let targetRange = null;

      while ((node = walker.nextNode())) {
        const len = node.nodeValue.length;
        if (currentOffset + len >= caretOffset) {
          targetRange = document.createRange();
          targetRange.setStart(node, Math.max(0, caretOffset - currentOffset));
          targetRange.collapse(true);
          break;
        }
        currentOffset += len;
      }

      if (targetRange) {
        selection.removeAllRanges();
        selection.addRange(targetRange);
      }
    } catch (_) {}
  }
  isSyncingEditorText = false;
}

function initEditableCodeBox() {
  const codeEl = document.getElementById("codeTabCode");
  const codeTabPre = document.getElementById("codeTabPre");
  const statusText = document.getElementById("codeTabStatusText");

  if (!codeEl) return;

  codeEl.contentEditable = "true";
  codeEl.setAttribute("spellcheck", "false");
  codeEl.setAttribute("autocorrect", "off");
  codeEl.setAttribute("autocapitalize", "off");
  codeEl.style.outline = "none";
  codeEl.style.minHeight = "280px";
  codeEl.style.display = "block";

  if (codeTabPre) {
    codeTabPre.style.cursor = "text";
    codeTabPre.addEventListener("click", (e) => {
      if (e.target === codeTabPre) {
        codeEl.focus();
      }
    });
  }

  codeEl.addEventListener("input", () => {
    if (isSyncingEditorText) return;
    latestGeneratedCode = getEditorPlainText(codeEl);
    latestGeneratedLang = normalizeLanguage(latestGeneratedLang, latestGeneratedCode);
    const langBadge = document.getElementById("codeTabLang");
    if (langBadge) langBadge.textContent = latestGeneratedLang.toUpperCase();
    if (statusText) statusText.textContent = "Editable code modified — switch to Live to preview";
  });

  codeEl.addEventListener("keydown", (e) => {
    if (e.key === "Tab") {
      e.preventDefault();
      document.execCommand("insertText", false, "  ");
    }
  });
}

function normalizeLanguage(lang, code) {
  const clean = (lang || "").trim().toLowerCase();
  const map = {
    htm: "html",
    html5: "html",
    xhtml: "html",
    js: "javascript",
    jsx: "javascript",
    ts: "javascript",
    tsx: "javascript",
    scss: "css",
    sass: "css"
  };
  if (map[clean]) return map[clean];
  if (clean) return clean;

  if (/<!doctype\s+html|<html[\s>]|<head[\s>]|<body[\s>]|<div[\s>]|<section[\s>]|<button[\s>]|<style[\s>]|<h[1-6][\s>]|<p[\s>]/i.test(code)) {
    return "html";
  }
  if (/^\s*[.#@a-zA-Z0-9_*\-\[\]="'():,\s]+\{[\s\S]*\}\s*$/m.test(code) && !/\bfunction\b|\bconst\b|\blet\b|\breturn\b/.test(code)) {
    return "css";
  }
  return "javascript";
}

function renderLivePreviewFrame() {
  const codeLiveIframe = document.getElementById("codeLiveIframe");
  const statusText = document.getElementById("codeTabStatusText");

  if (!codeLiveIframe || !latestGeneratedCode) {
    if (statusText) statusText.textContent = "No code to preview yet";
    return;
  }

  codeLiveIframe.style.display = "block";
  codeLiveIframe.style.visibility = "visible";
  codeLiveIframe.style.opacity = "1";
  codeLiveIframe.style.width = "100%";
  if (!codeLiveIframe.style.minHeight) {
    codeLiveIframe.style.minHeight = "360px";
  }

  if (codeLiveIframe.hasAttribute("sandbox")) {
    const sb = codeLiveIframe.getAttribute("sandbox") || "";
    const parts = new Set(sb.split(/\s+/).filter(Boolean));
    parts.add("allow-scripts");
    parts.add("allow-same-origin");
    codeLiveIframe.setAttribute("sandbox", Array.from(parts).join(" "));
  }

  const previewHtml = buildLivePreviewHtml(latestGeneratedCode, latestGeneratedLang);

  if (activePreviewBlobUrl) {
    URL.revokeObjectURL(activePreviewBlobUrl);
    activePreviewBlobUrl = null;
  }

  try {
    const blob = new Blob([previewHtml], { type: "text/html;charset=utf-8" });
    activePreviewBlobUrl = URL.createObjectURL(blob);
    codeLiveIframe.removeAttribute("srcdoc");
    codeLiveIframe.src = activePreviewBlobUrl;
    if (statusText) statusText.textContent = `Live preview rendered (${latestGeneratedLang.toUpperCase()})`;
  } catch (err) {
    codeLiveIframe.srcdoc = previewHtml;
    if (statusText) statusText.textContent = "Live preview rendered via srcdoc";
  }
}

function buildLivePreviewHtml(code, lang) {
  const detectedLang = normalizeLanguage(lang, code);

  const errorGuardScript = `
    <script>
      window.addEventListener('error', function(e) {
        var box = document.getElementById('aveno-preview-error') || document.createElement('div');
        box.id = 'aveno-preview-error';
        box.style.cssText = 'position:fixed;bottom:10px;left:10px;right:10px;background:#3b1116;color:#fecaca;border:1px solid #ef4444;padding:10px 12px;border-radius:8px;font-family:monospace;font-size:12px;z-index:99999;';
        box.textContent = 'Preview Error: ' + (e.message || 'Unknown error');
        (document.body || document.documentElement).appendChild(box);
      });
    <\/script>
  `;

  if (detectedLang === "html") {
    let html = code.trim();
    if (!/<html[\s>]/i.test(html)) {
      html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #18171a;
      color: #f7f6f9;
    }
  </style>
</head>
<body>
  ${html}
  ${errorGuardScript}
</body>
</html>`;
    } else if (!html.includes("aveno-preview-error")) {
      if (/<\/body>/i.test(html)) {
        html = html.replace(/<\/body>/i, `${errorGuardScript}\n</body>`);
      } else {
        html += errorGuardScript;
      }
    }
    return html;
  }

  if (detectedLang === "css") {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      background: #18171a;
      color: #f7f6f9;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      padding: 24px;
    }
  </style>
  <style id="aveno-user-css">
    ${code}
  </style>
</head>
<body>
  <div class="preview-demo card box container hero button btn title">
    <h1>Aveno CSS Preview</h1>
    <p>Live styling applied to sample elements (.card, .box, .container, .btn, h1, p).</p>
    <button class="btn button">Sample Button</button>
  </div>
  ${errorGuardScript}
</body>
</html>`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <style>
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: #18171a;
      color: #f7f6f9;
      padding: 20px;
      margin: 0;
    }
    pre#out {
      background: #221f26;
      border: 1px solid rgba(255, 149, 0, 0.25);
      padding: 14px;
      border-radius: 10px;
      white-space: pre-wrap;
      color: #ffae00;
    }
  </style>
</head>
<body>
  <div id="app"></div>
  <pre id="out"></pre>
  ${errorGuardScript}
  <script>
    (function() {
      const out = document.getElementById('out');
      const origLog = console.log;
      console.log = function(...args) {
        origLog.apply(console, args);
        out.textContent += args.map(a => typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a)).join(' ') + '\\n';
      };
      try {
        ${code}
      } catch (e) {
        out.style.color = '#f87171';
        out.textContent += 'Runtime Error: ' + e.message;
      }
    })();
  <\/script>
</body>
</html>`;
}

function displayGeneratedCodeInTab(code, lang = "html") {
  latestGeneratedCode = (code || "").trim();
  if (!latestGeneratedCode) return;

  latestGeneratedLang = normalizeLanguage(lang, latestGeneratedCode);

  const langBadge = document.getElementById("codeTabLang");
  const statusText = document.getElementById("codeTabStatusText");
  const codeEl = document.getElementById("codeTabCode");
  const emptyState = document.getElementById("codeEmptyState");

  if (langBadge) langBadge.textContent = latestGeneratedLang.toUpperCase();
  if (statusText) statusText.textContent = "Editable code ready in preview tab";
  if (emptyState) emptyState.style.display = "none";

  if (codeEl) {
    isSyncingEditorText = true;
    codeEl.contentEditable = "true";
    codeEl.className = `language-${latestGeneratedLang}`;
    codeEl.textContent = latestGeneratedCode;
    if (window.Prism) {
      Prism.highlightElement(codeEl);
    }
    isSyncingEditorText = false;
  }

  setCodeSubview(codeSubviewMode);
}

function extractCodeFromResponse(text) {
  const blocks = [];
  const regex = /```([^\n`]*)\n([\s\S]*?)```/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    blocks.push({
      lang: (match[1] || "").trim(),
      code: match[2].trim()
    });
  }

  if (blocks.length > 0) {
    const htmlBlock = blocks.find(b => normalizeLanguage(b.lang, b.code) === "html");
    const cssBlock = blocks.find(b => normalizeLanguage(b.lang, b.code) === "css");
    const jsBlock = blocks.find(b => normalizeLanguage(b.lang, b.code) === "javascript");

    if (htmlBlock && (cssBlock || jsBlock)) {
      let combined = htmlBlock.code;
      if (cssBlock) {
        const styleTag = `<style>\n${cssBlock.code}\n</style>`;
        if (/<\/head>/i.test(combined)) {
          combined = combined.replace(/<\/head>/i, `${styleTag}\n</head>`);
        } else {
          combined = `${styleTag}\n${combined}`;
        }
      }
      if (jsBlock) {
        const scriptTag = `<script>\n${jsBlock.code}\n<\/script>`;
        if (/<\/body>/i.test(combined)) {
          combined = combined.replace(/<\/body>/i, `${scriptTag}\n</body>`);
        } else {
          combined = `${combined}\n${scriptTag}`;
        }
      }
      return { lang: "html", code: combined };
    }

    return {
      lang: normalizeLanguage(blocks[0].lang, blocks[0].code),
      code: blocks[0].code
    };
  }

  const rawHtmlMatch = text.match(/(?:<!doctype\s+html[\s\S]*?<\/html>|<html[\s\S]*?<\/html>)/i);
  if (rawHtmlMatch) {
    return { lang: "html", code: rawHtmlMatch[0].trim() };
  }

  return null;
}

function initCodeTabControls() {
  const chatTabBtn = document.getElementById("chatTabBtn");
  const codeTabBtn = document.getElementById("codeTabBtn");
  const backToChatBtn = document.getElementById("backToChatBtn");
  const viewSourceBtn = document.getElementById("viewSourceBtn");
  const viewLiveBtn = document.getElementById("viewLiveBtn");
  const copyCodeTabBtn = document.getElementById("copyCodeTabBtn");

  if (chatTabBtn) chatTabBtn.addEventListener("click", () => switchWorkspaceTab("chat"));
  if (codeTabBtn) codeTabBtn.addEventListener("click", () => switchWorkspaceTab("code"));
  if (backToChatBtn) backToChatBtn.addEventListener("click", () => switchWorkspaceTab("chat"));
  if (viewSourceBtn) viewSourceBtn.addEventListener("click", () => setCodeSubview("code"));
  if (viewLiveBtn) {
    viewLiveBtn.addEventListener("click", () => {
      const codeEl = document.getElementById("codeTabCode");
      if (codeEl && codeEl.textContent.trim()) {
        latestGeneratedCode = getEditorPlainText(codeEl);
        latestGeneratedLang = normalizeLanguage(latestGeneratedLang, latestGeneratedCode);
      }
      setCodeSubview("live");
    });
  }

  if (copyCodeTabBtn) {
    copyCodeTabBtn.addEventListener("click", () => {
      const codeEl = document.getElementById("codeTabCode");
      const currentText = codeEl && codeEl.textContent.trim() ? getEditorPlainText(codeEl) : latestGeneratedCode;
      if (!currentText) return;
      navigator.clipboard.writeText(currentText).then(() => {
        const originalText = copyCodeTabBtn.innerHTML;
        copyCodeTabBtn.innerHTML = `${avenoIcon("check", 13)} Copied`;
        setTimeout(() => { copyCodeTabBtn.innerHTML = originalText; }, 1400);
      });
    });
  }

  initEditableCodeBox();
}

if (codeFileUpload) {
  codeFileUpload.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        uploadedCodeContent = event.target.result;
        uploadedCodeFileName = file.name;
        addMessage(`${avenoIcon("code")} Loaded code file: **${file.name}**. You can now ask me to explain it, debug it, or refactor it!`, "bot", { skipTitleGen: true });
      };
      reader.readAsText(file);
    }
  });
}

if (multiFileUpload) {
  multiFileUpload.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    for (const file of files) {
      const fileExtension = file.name.split('.').pop().toLowerCase();

      if (['txt', 'md', 'json', 'csv', 'js', 'html', 'css', 'py', 'sql'].includes(fileExtension)) {
        const reader = new FileReader();
        reader.onload = (event) => {
          uploadedFilesStore.push({
            name: file.name,
            content: event.target.result,
            type: fileExtension
          });
          addMessage(`${avenoIcon("folder")} File loaded successfully: **${file.name}** (${(file.size / 1024).toFixed(1)} KB). Ask me anything about it!`, "bot", { skipTitleGen: true });
        };
        reader.readAsText(file);
      } else if (fileExtension === 'pdf') {
        addMessage(`${avenoIcon("file")} PDF attached: **${file.name}**. Note: For full PDF text extraction, ensure text layers are readable, or paste key excerpts!`, "bot", { skipTitleGen: true });
        uploadedFilesStore.push({
          name: file.name,
          content: `[PDF Document: ${file.name}]`,
          type: 'pdf'
        });
      } else {
        addMessage(`${avenoIcon("alert")} Unsupported file type: .${fileExtension}. Please upload text, code, JSON, CSV, or Markdown files.`, "bot", { skipTitleGen: true });
      }
    }
  });
}

if (imageUpload) {
  imageUpload.addEventListener("change", async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64String = event.target.result.split(",")[1];
        uploadedImageBase64 = base64String;
        uploadedImageMimeType = file.type;

        addMessage(`${avenoIcon("image")} Image attached: *${file.name}*.`, "user", { skipTitleGen: true });

        if (file.name.toLowerCase().includes("logo") || file.name.toLowerCase().includes("aveno")) {
          const logoRecognitionMsg = await checkForAvenoLogo();
          botReply(logoRecognitionMsg);
        } else {
          botReply(`${avenoIcon("image")} Image received (*${file.name}*). You can now ask me to remove its background, describe it, or check if it matches my logo shape!`);
        }
      };
      reader.readAsDataURL(file);
    }
  });
}

// Tasks Manager State & UI Setup
let avenoTasks = JSON.parse(localStorage.getItem("avenoTasksList")) || [
  { id: 1, title: "Finalize Aveno Workspace frontend", completed: false },
  { id: 2, title: "Test speech recognition and TTS voices", completed: true },
  { id: 3, title: "Configure local rule triggers", completed: false }
];

function saveAvenoTasks() {
  localStorage.setItem("avenoTasksList", JSON.stringify(avenoTasks));
}

function initTasksDrawer() {
  if (document.getElementById("tasksDrawer")) return;

  const tasksHTML = `
    <div id="tasksDrawer" style="position:fixed; right:-320px; top:0; width:300px; height:100vh; background:var(--bg-card); border-left:1px solid var(--border-color); box-shadow:-4px 0 15px rgba(0,0,0,0.3); transition:right 0.3s ease; z-index:1500; display:flex; flex-direction:column; padding:16px; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:8px;">
        <h4 style="margin:0; color:var(--text-primary); font-size:1rem; display:flex; align-items:center; gap:7px;">${avenoIcon("task", 16, "color:var(--accent);")} Aveno Tasks</h4>
        <button id="closeTasksBtn" type="button" aria-label="Close tasks" style="background:none; border:none; color:var(--text-muted); cursor:pointer; padding:4px; display:flex; align-items:center;">${avenoIcon("close", 16)}</button>
      </div>
      <div style="display:flex; gap:8px;">
        <input type="text" id="newTaskInput" placeholder="Add a new task..." style="flex:1; background:var(--bg-input); border:1px solid var(--border-color); border-radius:6px; padding:8px; color:var(--text-primary); outline:none; font-size:0.85rem;">
        <button id="addTaskBtn" type="button" style="background:var(--accent); color:#141216; font-weight:700; border:none; padding:8px 12px; border-radius:6px; cursor:pointer; font-size:0.85rem;">Add</button>
      </div>
      <div id="tasksListContainer" style="flex:1; overflow-y:auto; display:flex; flex-direction:column; gap:8px;"></div>
    </div>
    <button id="openTasksBtn" type="button" style="position:fixed; right:95px; top:12px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-primary); padding:7px 12px; border-radius:9px; cursor:pointer; z-index:1400; font-size:0.85rem; font-weight:600; box-shadow:0 2px 10px rgba(0,0,0,0.2); display:inline-flex; align-items:center; gap:6px;">${avenoIcon("task", 15, "color:var(--accent);")} Tasks</button>
  `;

  document.body.insertAdjacentHTML("beforeend", tasksHTML);

  const tasksDrawer = document.getElementById("tasksDrawer");
  const openTasksBtn = document.getElementById("openTasksBtn");
  const closeTasksBtn = document.getElementById("closeTasksBtn");
  const newTaskInput = document.getElementById("newTaskInput");
  const addTaskBtn = document.getElementById("addTaskBtn");

  renderTasksList();

  openTasksBtn.addEventListener("click", () => {
    tasksDrawer.style.right = "0";
  });

  closeTasksBtn.addEventListener("click", () => {
    tasksDrawer.style.right = "-320px";
  });

  addTaskBtn.addEventListener("click", addNewTask);
  newTaskInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") addNewTask();
  });
}

function renderTasksList() {
  const container = document.getElementById("tasksListContainer");
  if (!container) return;
  container.innerHTML = "";

  if (avenoTasks.length === 0) {
    container.innerHTML = `<p style="color:var(--text-muted); font-size:0.85rem; text-align:center; margin-top:20px;">No tasks yet. Add one above!</p>`;
    return;
  }

  avenoTasks.forEach((task) => {
    const taskEl = document.createElement("div");
    taskEl.style.cssText = "display:flex; align-items:center; justify-content:space-between; background:var(--bg-input); padding:8px 10px; border-radius:6px; font-size:0.85rem; border:1px solid var(--border-color);";

    taskEl.innerHTML = `
      <div style="display:flex; align-items:center; gap:8px; overflow:hidden;">
        <input type="checkbox" ${task.completed ? "checked" : ""} onclick="toggleTask(${task.id})" style="cursor:pointer;">
        <span style="color:var(--text-primary); ${task.completed ? "text-decoration:line-through; opacity:0.6;" : ""}">${escapeHtml(task.title)}</span>
      </div>
      <button onclick="deleteTask(${task.id})" type="button" aria-label="Delete task" style="background:none; border:none; color:#ef4444; cursor:pointer; padding:2px 4px; display:flex; align-items:center;">${avenoIcon("trash", 14)}</button>
    `;
    container.appendChild(taskEl);
  });
}

function addNewTask() {
  const input = document.getElementById("newTaskInput");
  if (!input || !input.value.trim()) return;

  avenoTasks.push({
    id: Date.now(),
    title: input.value.trim(),
    completed: false
  });

  input.value = "";
  saveAvenoTasks();
  renderTasksList();
}

window.toggleTask = function(id) {
  const task = avenoTasks.find(t => t.id === id);
  if (task) {
    task.completed = !task.completed;
    saveAvenoTasks();
    renderTasksList();
  }
};

window.deleteTask = function(id) {
  avenoTasks = avenoTasks.filter(t => t.id !== id);
  saveAvenoTasks();
  renderTasksList();
};

// Voice & Speech Elements
const micBtn = document.getElementById("micBtn");
let recognition = null;
let synth = window.speechSynthesis;
let availableVoices = [];

let selectedVoiceIndex = 0;
let voicePitch = 1.0;
let voiceRate = 1.0;

function loadAvenoVoices() {
  if (!synth) return;
  availableVoices = synth.getVoices();

  if (availableVoices.length === 0 && synth.onvoiceschanged !== undefined) {
    synth.onvoiceschanged = () => {
      availableVoices = synth.getVoices();
    };
  }
}
if (synth) {
  loadAvenoVoices();
}

// Sidebar & Profile Elements
const avenoSidebar = document.getElementById("avenoSidebar");
const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
const userProfileBar = document.getElementById("userProfileBar");
const profileMenu = document.getElementById("profileMenu");
const themeToggleOption = document.getElementById("themeToggleOption");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");
const editProfileOption = document.getElementById("editProfileOption");
const authActionOption = document.getElementById("authActionOption");
const authIcon = document.getElementById("authIcon");
const authText = document.getElementById("authText");
const clearDataOption = document.getElementById("clearDataOption");
const userNameDisplay = document.getElementById("userNameDisplay");
const userRoleDisplay = document.getElementById("userRoleDisplay");
const avatarDisplay = document.getElementById("avatarDisplay");
const guestNotice = document.getElementById("guestNotice");

// Edit Profile Modal Elements
const profileModal = document.getElementById("profileModal");
const profileNameInput = document.getElementById("profileNameInput");
const saveProfileBtn = document.getElementById("saveProfileBtn");
const closeProfileModalBtn = document.getElementById("closeProfileModalBtn");
const profileAvatarInput = document.getElementById("profileAvatarInput");
const modalAvatarPreview = document.getElementById("modalAvatarPreview");

// Global App State
let usersDB = JSON.parse(localStorage.getItem("avenoUsersDB")) || {};
let currentUser = localStorage.getItem("avenoCurrentUser") || null;

let tempAvatarBase64 = "";
let chats = [];
let currentChatId = null;
let activeTimer = null;

if (headerLogo) {
  headerLogo.addEventListener("click", () => {
    const overlay = document.getElementById("avenoReloadOverlay");
    if (overlay) overlay.style.display = "flex";
    setTimeout(() => {
      location.reload();
    }, 2900);
  });
}

window.addEventListener("beforeunload", () => {
  sessionStorage.setItem("avenoIsReloading", "true");
  FaviconSpinner.start();
});

window.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("avenoReloadOverlay");
  const wasReloading = sessionStorage.getItem("avenoIsReloading");

  if (wasReloading && overlay) {
    sessionStorage.removeItem("avenoIsReloading");
    overlay.style.display = "flex";

    setTimeout(() => {
      overlay.style.opacity = "0";
      setTimeout(() => {
        overlay.style.display = "none";
        overlay.style.opacity = "1";
      }, 400);
    }, 800);
  }

  initDropupSpeechToggleUI();
  initCodeTabControls();
  initMegaMenu();
});

function initMegaMenu() {
  document.querySelectorAll(".mega-dropdown").forEach((dropdown) => {
    const btn = dropdown.querySelector(".mega-dropbtn");
    if (!btn) return;
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const willOpen = !dropdown.classList.contains("open");
      document.querySelectorAll(".mega-dropdown.open").forEach((other) => other.classList.remove("open"));
      if (willOpen) dropdown.classList.add("open");
    });
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".mega-dropdown")) {
      document.querySelectorAll(".mega-dropdown.open").forEach((dropdown) => dropdown.classList.remove("open"));
    }
  });
}

// Dropup Speech Toggle State Manager UI Hook
function initDropupSpeechToggleUI() {
  const dropup = document.querySelector(".dropup");
  const dropbtn = document.querySelector(".dropbtn");
  const dropupMic = document.getElementById("dropupMic");
  const dropupVoiceToggle = document.getElementById("dropupVoiceToggle");
  const speechStateLabel = document.getElementById("speechStateLabel");

  let isSpeechActive = localStorage.getItem("avenoSpeechEnabled") !== "false";

  function updateSpeechUI() {
    if (!dropupVoiceToggle || !speechStateLabel) return;
    if (isSpeechActive) {
      dropupVoiceToggle.classList.add("active");
      dropupVoiceToggle.classList.remove("disabled");
      dropupVoiceToggle.innerHTML = `${avenoIcon("volumeOn", 14)} Speech: <span id="speechStateLabel">ON</span>`;
    } else {
      dropupVoiceToggle.classList.remove("active");
      dropupVoiceToggle.classList.add("disabled");
      dropupVoiceToggle.innerHTML = `${avenoIcon("volumeOff", 14)} Speech: <span id="speechStateLabel">OFF</span>`;
    }
  }

  updateSpeechUI();

  if (dropupVoiceToggle) {
    dropupVoiceToggle.addEventListener("click", (e) => {
      e.preventDefault();
      isSpeechActive = !isSpeechActive;
      localStorage.setItem("avenoSpeechEnabled", isSpeechActive);

      updateSpeechUI();

      if (!isSpeechActive && synth) {
        synth.cancel();
      }
    });
  }

  if (dropbtn && dropup) {
    dropbtn.addEventListener("click", (e) => {
      e.stopPropagation();
      dropup.classList.toggle("open");
    });

    document.addEventListener("click", (e) => {
      if (!dropup.contains(e.target)) {
        dropup.classList.remove("open");
      }
    });
  }

  if (dropupMic && micBtn) {
    dropupMic.addEventListener("click", (e) => {
      e.preventDefault();
      micBtn.click();
      if (dropup) dropup.classList.remove("open");
    });
  }
}

// Background Music Toggle Logic
const headerMusicBtn = document.getElementById("headerMusicBtn");
const bgMusic = document.getElementById("bgMusic");

if (headerMusicBtn && bgMusic) {
  let isMusicPlaying = localStorage.getItem("avenoMusicPlaying") === "true";

  if (isMusicPlaying) {
    bgMusic.play().catch(() => {
      isMusicPlaying = false;
      headerMusicBtn.classList.add("music-off");
    });
    headerMusicBtn.classList.remove("music-off");
  } else {
    headerMusicBtn.classList.add("music-off");
  }

  headerMusicBtn.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().then(() => {
        headerMusicBtn.classList.remove("music-off");
        localStorage.setItem("avenoMusicPlaying", "true");
      }).catch(err => {
        console.error("Audio playback restricted by browser policy:", err);
      });
    } else {
      bgMusic.pause();
      headerMusicBtn.classList.add("music-off");
      localStorage.setItem("avenoMusicPlaying", "false");
    }
  });
}

// Centered Scroll to Bottom Floating Button Logic
const scrollToBottomBtn = document.getElementById("scrollToBottomBtn");

if (chatBox && scrollToBottomBtn) {
  chatBox.addEventListener("scroll", () => {
    const distanceFromBottom = chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight;

    if (distanceFromBottom > 120) {
      scrollToBottomBtn.style.opacity = "1";
      scrollToBottomBtn.style.visibility = "visible";
      scrollToBottomBtn.style.transform = "translateX(-50%) translateY(0)";
    } else {
      scrollToBottomBtn.style.opacity = "0";
      scrollToBottomBtn.style.visibility = "hidden";
      scrollToBottomBtn.style.transform = "translateX(-50%) translateY(10px)";
    }
  });

  scrollToBottomBtn.addEventListener("click", () => {
    chatBox.scrollTo({
      top: chatBox.scrollHeight,
      behavior: "smooth"
    });
  });
}

function initUserSession() {
  usersDB = JSON.parse(localStorage.getItem("avenoUsersDB")) || {};
  currentUser = localStorage.getItem("avenoCurrentUser") || null;

  if (currentUser && usersDB[currentUser]) {
    const user = usersDB[currentUser];
    updateUserProfileUI(user.name, user.avatar, "Registered Member");
    if (editProfileOption) editProfileOption.style.display = "flex";
    if (guestNotice) guestNotice.style.display = "none";
    if (authText) authText.textContent = "Log Out";
    if (authIcon) authIcon.innerHTML = avenoIcon("logout", 15);

    chats = Array.isArray(user.chats) && user.chats.length > 0
      ? user.chats
      : [{ id: Date.now(), title: "New Chat", customTitle: false, messages: [] }];
  } else {
    currentUser = null;
    updateUserProfileUI("Guest User", "", "Temporary Session");
    if (editProfileOption) editProfileOption.style.display = "none";
    if (guestNotice) guestNotice.style.display = "flex";
    if (authText) authText.textContent = "Log In / Register";
    if (authIcon) authIcon.innerHTML = avenoIcon("key", 15);

    chats = [{ id: Date.now(), title: "Guest Session", customTitle: false, messages: [] }];
  }

  currentChatId = chats[0].id;
  renderCurrentChat();
  renderChatList();
  setupSpeechRecognition();
  loadAvenoVoices();
  initNotesDrawer();
  initTasksDrawer();
  setupTopicCardHandlers();
}

function updateUserProfileUI(name, avatar, role) {
  if (userNameDisplay) userNameDisplay.textContent = name || "User";
  if (userRoleDisplay) userRoleDisplay.textContent = role || "";

  if (avatarDisplay) {
    if (avatar) {
      avatarDisplay.innerHTML = `<img src="${avatar}" alt="Avatar">`;
    } else {
      const initials = (name || "G").split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2);
      avatarDisplay.textContent = initials || "G";
    }
  }
}

function saveCurrentUserData() {
  if (currentUser && usersDB[currentUser]) {
    usersDB[currentUser].chats = chats;
    localStorage.setItem("avenoUsersDB", JSON.stringify(usersDB));
  }
}

if (authActionOption) {
  authActionOption.addEventListener("click", () => {
    if (currentUser) {
      currentUser = null;
      localStorage.removeItem("avenoCurrentUser");
      initUserSession();
      botReply("You have logged out. You are now in Guest Mode.");
    } else {
      window.location.href = "auth.html";
    }
    if (profileMenu) profileMenu.classList.remove("show");
  });
}

if (editProfileOption) {
  editProfileOption.addEventListener("click", () => {
    if (!currentUser || !usersDB[currentUser]) return;
    const user = usersDB[currentUser];
    if (profileNameInput) profileNameInput.value = user.name;
    tempAvatarBase64 = user.avatar;

    if (modalAvatarPreview) {
      if (tempAvatarBase64) {
        modalAvatarPreview.innerHTML = `<img src="${tempAvatarBase64}" alt="Avatar">`;
      } else {
        modalAvatarPreview.textContent = user.name[0].toUpperCase();
      }
    }

    if (profileModal) profileModal.style.display = "flex";
    if (profileMenu) profileMenu.classList.remove("show");
  });
}

if (closeProfileModalBtn) {
  closeProfileModalBtn.addEventListener("click", () => {
    if (profileModal) profileModal.style.display = "none";
  });
}

if (profileAvatarInput) {
  profileAvatarInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        tempAvatarBase64 = event.target.result;
        if (modalAvatarPreview) {
          modalAvatarPreview.innerHTML = `<img src="${tempAvatarBase64}" alt="Avatar">`;
        }
      };
      reader.readAsDataURL(file);
    }
  });
}

if (saveProfileBtn) {
  saveProfileBtn.addEventListener("click", () => {
    if (!currentUser || !usersDB[currentUser]) return;
    const newName = profileNameInput.value.trim();
    if (newName) usersDB[currentUser].name = newName;
    usersDB[currentUser].avatar = tempAvatarBase64;
    localStorage.setItem("avenoUsersDB", JSON.stringify(usersDB));
    updateUserProfileUI(usersDB[currentUser].name, usersDB[currentUser].avatar, "Registered Member");
    if (profileModal) profileModal.style.display = "none";
    botReply("Profile updated successfully!");
  });
}

function setupTopicCardHandlers() {
  document.querySelectorAll(".topic-card").forEach(card => {
    card.addEventListener("click", () => {
      const promptText = card.getAttribute("data-prompt") || card.innerText.trim();
      if (userInput) userInput.value = promptText;
      handleUserInput();
    });
  });
}

if (sidebarToggleBtn && avenoSidebar) {
  sidebarToggleBtn.addEventListener("click", () => {
    avenoSidebar.classList.toggle("collapsed");
    if (profileMenu) profileMenu.classList.remove("show");
  });
}

if (userProfileBar && profileMenu) {
  userProfileBar.addEventListener("click", (e) => {
    e.stopPropagation();
    profileMenu.classList.toggle("show");
  });

  document.addEventListener("click", (e) => {
    if (!profileMenu.contains(e.target) && !userProfileBar.contains(e.target)) {
      profileMenu.classList.remove("show");
    }
  });
}

function applyAvenoTheme(mode) {
  const isDark = mode === "dark";
  document.body.classList.toggle("dark-theme", isDark);
  localStorage.setItem("avenoTheme", isDark ? "dark" : "light");
  if (themeIcon) themeIcon.innerHTML = isDark ? avenoIcon("moon", 15) : avenoIcon("sun", 15);
  if (themeText) themeText.textContent = isDark ? "Dark Mode" : "Light Mode";
}

if (localStorage.getItem("avenoTheme") === "light") {
  applyAvenoTheme("light");
} else {
  applyAvenoTheme("dark");
}

if (themeToggleOption) {
  themeToggleOption.addEventListener("click", () => {
    const isDark = !document.body.classList.contains("dark-theme");
    applyAvenoTheme(isDark ? "dark" : "light");
    if (profileMenu) profileMenu.classList.remove("show");
  });
}

if (clearDataOption) {
  clearDataOption.addEventListener("click", () => {
    avenoTasks = [];
    saveAvenoTasks();
    renderTasksList();
    botReply(`${avenoIcon("trash")} Task list cleared.`);
    if (profileMenu) profileMenu.classList.remove("show");
  });
}

function parseMarkdownWithCodeBlocks(text) {
  const codeBlocks = [];
  let parsed = text.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    const codeId = "code_" + Math.random().toString(36).substr(2, 9);
    const normalizedLang = normalizeLanguage(lang, code);
    const escapedCode = escapeHtml(code);
    const languageClass = `language-${normalizedLang}`;

    setTimeout(() => {
      if (window.Prism) {
        const el = document.getElementById(codeId);
        if (el) Prism.highlightElement(el);
      }
    }, 50);

    const blockHtml = `
      <div class="aveno-code-wrapper" style="background:#121016; border-radius:12px; margin:12px 0; overflow:hidden; border:1px solid rgba(255, 149, 0, 0.25); box-shadow:0 6px 18px rgba(0,0,0,0.28);">
        <div style="display:flex; justify-content:space-between; align-items:center; background:#221f26; padding:8px 14px; font-size:0.75rem; color:#a49fb0; font-family:monospace; border-bottom:1px solid rgba(255, 149, 0, 0.16);">
          <span style="text-transform:uppercase; font-weight:800; color:#ff9500; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("bolt", 13)} ${normalizedLang}</span>
          <div style="display:flex; gap:6px;">
            <button type="button" onclick="openCodeInTabFromId('${codeId}', '${normalizedLang}')" style="background:linear-gradient(135deg, #ff9500, #ff5e00); color:#141216; border:none; padding:4px 10px; border-radius:6px; cursor:pointer; font-size:0.75rem; font-weight:800; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("code", 13)} Code Tab</button>
            <button type="button" onclick="copyCodeToClipboard(this, '${codeId}')" style="background:#2d2933; color:#f7f6f9; border:none; padding:4px 10px; border-radius:6px; cursor:pointer; font-size:0.75rem; transition:background 0.2s; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("copy", 13)} Copy</button>
          </div>
        </div>
        <pre><code id="${codeId}" class="${languageClass}">${escapedCode}</code></pre>
      </div>
    `;

    codeBlocks.push(blockHtml);
    return `\u0001CODEBLOCK${codeBlocks.length - 1}\u0001`;
  });

  parsed = parsed.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--accent); font-weight:700;">$1</strong>');
  parsed = parsed.replace(/\n/g, '<br>');
  parsed = parsed.replace(/\u0001CODEBLOCK(\d+)\u0001/g, (_, i) => codeBlocks[Number(i)]);
  return parsed;
}

window.openCodeInTabFromId = function(codeId, lang) {
  const codeElement = document.getElementById(codeId);
  if (codeElement) {
    displayGeneratedCodeInTab(codeElement.innerText, lang);
    codeSubviewMode = "live";
    switchWorkspaceTab("code");
    setCodeSubview("live");
  }
};

window.copyCodeToClipboard = function(btnOrId, maybeCodeId) {
  const codeId = typeof btnOrId === "string" ? btnOrId : maybeCodeId;
  const btn = typeof btnOrId === "object" && btnOrId ? btnOrId : null;
  const codeElement = document.getElementById(codeId);
  if (!codeElement) return;

  navigator.clipboard.writeText(codeElement.innerText).then(() => {
    if (btn) {
      const prevHtml = btn.innerHTML;
      btn.innerHTML = `${avenoIcon("check", 13)} Copied`;
      setTimeout(() => {
        btn.innerHTML = prevHtml;
      }, 1400);
    }
  }).catch(err => {
    console.error("Failed to copy code:", err);
  });
};

window.openImageModal = function(imgSrc) {
  let modal = document.getElementById("avenoImageZoomModal");
  if (!modal) {
    modal = document.createElement("div");
    modal.id = "avenoImageZoomModal";
    modal.style.cssText = "position:fixed; top:0; left:0; width:100vw; height:100vh; background:rgba(0,0,0,0.85); display:flex; justify-content:center; align-items:center; z-index:9999; cursor:zoom-out;";
    modal.innerHTML = `<img id="zoomedImg" style="max-width:90vw; max-height:90vh; border-radius:12px; box-shadow:0 8px 32px rgba(0,0,0,0.5);" />`;
    modal.addEventListener("click", () => modal.style.display = "none");
    document.body.appendChild(modal);
  }
  document.getElementById("zoomedImg").src = imgSrc;
  modal.style.display = "flex";
};

function exportChatHistory(format = "txt", statusEl = null) {
  const currentChat = chats.find(c => c.id == currentChatId);
  if (!currentChat || !Array.isArray(currentChat.messages) || currentChat.messages.length === 0) {
    if (statusEl) {
      statusEl.textContent = "No messages to export";
      setTimeout(() => { statusEl.textContent = "Auto-saved locally"; }, 1800);
    }
    return;
  }

  let fileContent = "";
  const safeTitle = (currentChat.title || "chat").replace(/[^a-zA-Z0-9_-]/g, "_");
  const fileName = `${safeTitle}_export.${format}`;
  let mimeType = "text/plain;charset=utf-8";

  if (format === "json") {
    fileContent = JSON.stringify(currentChat, null, 2);
    mimeType = "application/json;charset=utf-8";
  } else {
    fileContent = `=== Aveno Chat Export: ${currentChat.title} ===\n\n`;
    currentChat.messages.forEach(msg => {
      const senderName = msg.sender === "user" ? "You" : "Aveno";
      fileContent += `[${senderName}]: ${msg.text}\n\n`;
    });
  }

  const blob = new Blob([fileContent], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (statusEl) {
    statusEl.textContent = `Exported .${format}`;
    setTimeout(() => { statusEl.textContent = "Auto-saved locally"; }, 1800);
  }
}

function initNotesDrawer() {
  if (document.getElementById("notesDrawer")) return;

  const drawerHTML = `
    <div id="notesDrawer" style="position:fixed; right:-320px; top:0; width:300px; height:100vh; background:var(--bg-card); border-left:1px solid var(--border-color); box-shadow:-4px 0 15px rgba(0,0,0,0.3); transition:right 0.3s ease; z-index:1500; display:flex; flex-direction:column; padding:16px; gap:12px;">
      <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border-color); padding-bottom:8px;">
        <h4 style="margin:0; color:var(--text-primary); font-size:1rem; display:flex; align-items:center; gap:7px;">${avenoIcon("note", 16, "color:var(--accent);")} Quick Notes</h4>
        <button id="closeNotesBtn" type="button" aria-label="Close notes" style="background:none; border:none; color:var(--text-muted); cursor:pointer; padding:4px; display:flex; align-items:center;">${avenoIcon("close", 16)}</button>
      </div>
      <textarea id="scratchpadArea" placeholder="Jot down quick thoughts, code snippets, or ideas here..." style="flex:1; width:100%; background:var(--bg-input); border:1px solid var(--border-color); border-radius:8px; padding:10px; color:var(--text-primary); outline:none; resize:none; font-family:monospace; font-size:0.85rem;"></textarea>
      <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
        <span id="saveStatus" style="font-size:0.75rem; color:var(--text-muted);">Auto-saved locally</span>
        <div style="display:inline-flex; gap:6px;">
          <button id="exportTxtBtn" type="button" style="background:var(--accent); color:#141216; font-weight:700; border:none; padding:6px 10px; border-radius:6px; cursor:pointer; font-size:0.78rem; display:inline-flex; align-items:center; gap:4px;">${avenoIcon("download", 13)} .TXT</button>
          <button id="exportJsonBtn" type="button" style="background:var(--bg-input); color:var(--text-primary); font-weight:700; border:1px solid var(--border-color); padding:6px 10px; border-radius:6px; cursor:pointer; font-size:0.78rem; display:inline-flex; align-items:center; gap:4px;">.JSON</button>
        </div>
      </div>
    </div>
    <button id="openNotesBtn" type="button" style="position:fixed; right:16px; top:12px; background:var(--bg-card); border:1px solid var(--border-color); color:var(--text-primary); padding:7px 12px; border-radius:9px; cursor:pointer; z-index:1400; font-size:0.85rem; font-weight:600; box-shadow:0 2px 10px rgba(0,0,0,0.2); display:inline-flex; align-items:center; gap:6px;">${avenoIcon("note", 15, "color:var(--accent);")} Notes</button>
  `;

  document.body.insertAdjacentHTML("beforeend", drawerHTML);

  const notesDrawer = document.getElementById("notesDrawer");
  const openNotesBtn = document.getElementById("openNotesBtn");
  const closeNotesBtn = document.getElementById("closeNotesBtn");
  const scratchpadArea = document.getElementById("scratchpadArea");
  const saveStatus = document.getElementById("saveStatus");
  const exportTxtBtn = document.getElementById("exportTxtBtn");
  const exportJsonBtn = document.getElementById("exportJsonBtn");

  scratchpadArea.value = localStorage.getItem("avenoScratchpadNotes") || "";

  openNotesBtn.addEventListener("click", () => {
    notesDrawer.style.right = "0";
  });

  closeNotesBtn.addEventListener("click", () => {
    notesDrawer.style.right = "-320px";
  });

  scratchpadArea.addEventListener("input", () => {
    localStorage.setItem("avenoScratchpadNotes", scratchpadArea.value);
  });

  exportTxtBtn.addEventListener("click", () => exportChatHistory("txt", saveStatus));
  exportJsonBtn.addEventListener("click", () => exportChatHistory("json", saveStatus));
}

// Pretty Title Fallback + AI Smart Title Generator
function extractTitleSource(rawText) {
  let clean = String(rawText || "");
  clean = clean.replace(/--- ATTACHED WORKSPACE FILES ---[\s\S]*$/i, "");
  clean = clean.replace(/Here is the contents of the code file[\s\S]*?User Request:\s*/i, "");
  clean = clean.replace(/<[^>]*>/g, "");
  clean = clean.replace(/```[\s\S]*?```/g, "");
  return clean.trim();
}

function createFallbackChatTitle(rawText) {
  const cleaned = extractTitleSource(rawText)
    .replace(/^(please|can you|could you|help me|write|create|make|build|generate|explain|what is|how to|how do i)\s+/i, "")
    .replace(/[^\w\s'-]/g, " ")
    .trim();

  if (!cleaned) return "New Conversation";

  const words = cleaned.split(/\s+/).filter(Boolean).slice(0, 4);
  const titleCased = words
    .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  return titleCased.length > 28 ? titleCased.slice(0, 28).trim() : titleCased;
}

async function generateSmartChatTitle(chatId, firstMessage) {
  const chat = chats.find(c => c.id == chatId);
  if (!chat || chat.customTitle) return;

  const cleanSource = extractTitleSource(firstMessage).slice(0, 200);
  if (!cleanSource) return;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 4500);

  try {
    const titlePrompt = `Give a short 2 to 4 word Title Case chat title for this prompt. Return ONLY the title with no quotes or punctuation: ${cleanSource}`;
    const res = await fetch(`https://text.pollinations.ai/${encodeURIComponent(titlePrompt)}`, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) return;

    let aiTitle = (await res.text())
      .replace(/["'`*#_]/g, "")
      .replace(/^(title|chat title)\s*:\s*/i, "")
      .replace(/[.!?]+$/g, "")
      .split("\n")[0]
      .trim();

    const wordCount = aiTitle.split(/\s+/).filter(Boolean).length;
    if (aiTitle && aiTitle.length >= 2 && aiTitle.length <= 34 && wordCount <= 5 && !/error|pollinations/i.test(aiTitle)) {
      const targetChat = chats.find(c => c.id == chatId);
      if (targetChat && !targetChat.customTitle && targetChat.title !== aiTitle) {
        targetChat.title = aiTitle;
        saveCurrentUserData();
        renderChatList();
      }
    }
  } catch (_) {
    clearTimeout(timeoutId);
  }
}

window.startInlineRename = function(id, titleSpan) {
  const chat = chats.find(c => c.id == id);
  if (!chat || !titleSpan) return;
  if (titleSpan.parentElement.querySelector(".inline-rename-input")) return;

  const input = document.createElement("input");
  input.type = "text";
  input.className = "inline-rename-input";
  input.value = chat.title;
  input.maxLength = 40;
  input.style.cssText = "flex:1; min-width:0; background:var(--bg-input); color:var(--text-primary); border:1px solid var(--accent); border-radius:6px; padding:3px 7px; font-size:0.84rem; outline:none;";

  let finalized = false;
  const finishRename = (save) => {
    if (finalized) return;
    finalized = true;
    if (save) {
      const trimmed = input.value.trim();
      if (trimmed) {
        chat.title = trimmed.slice(0, 40);
        chat.customTitle = true;
        saveCurrentUserData();
      }
    }
    renderChatList();
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      finishRename(true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      finishRename(false);
    }
  });

  input.addEventListener("blur", () => finishRename(true));

  titleSpan.replaceWith(input);
  input.focus();
  input.select();
};

window.renameChat = function(id, event) {
  if (event) event.stopPropagation();
  const chat = chats.find(c => c.id == id);
  if (!chat || !chatList) return;

  const item = Array.from(chatList.children).find(el => el.dataset.chatId == String(id));
  const titleSpan = item ? item.querySelector(".chat-title-text") : null;

  if (titleSpan) {
    startInlineRename(id, titleSpan);
  } else {
    const newTitle = prompt("Rename chat:", chat.title);
    if (newTitle && newTitle.trim()) {
      chat.title = newTitle.trim().slice(0, 40);
      chat.customTitle = true;
      saveCurrentUserData();
      renderChatList();
    }
  }
};

function renderChatList() {
  if (!chatList) return;
  chatList.innerHTML = "";
  chats.forEach(chat => {
    const chatItem = document.createElement("div");
    chatItem.classList.add("chat-item");
    chatItem.dataset.chatId = String(chat.id);
    if (chat.id == currentChatId) chatItem.classList.add("active");

    chatItem.innerHTML = `
      <span class="chat-title-text" title="Double-click to rename">${escapeHtml(chat.title)}</span>
      <div class="chat-item-actions" style="display:inline-flex; align-items:center; gap:4px; flex-shrink:0;">
        <button type="button" class="rename-chat-btn" title="Rename chat" aria-label="Rename chat" style="background:none; border:none; color:inherit; opacity:0.75; cursor:pointer; padding:2px 4px; display:inline-flex; align-items:center;">${avenoIcon("edit", 13)}</button>
        <button type="button" class="delete-chat-btn" title="Delete chat" aria-label="Delete chat">${avenoIcon("trash", 14)}</button>
      </div>
    `;

    const titleSpan = chatItem.querySelector(".chat-title-text");
    titleSpan?.addEventListener("click", () => switchChat(chat.id));
    titleSpan?.addEventListener("dblclick", (e) => renameChat(chat.id, e));
    chatItem.querySelector(".rename-chat-btn")?.addEventListener("click", (e) => renameChat(chat.id, e));
    chatItem.querySelector(".delete-chat-btn")?.addEventListener("click", (e) => deleteChat(chat.id, e));

    chatList.appendChild(chatItem);
  });
}

window.switchChat = function(id) {
  currentChatId = id;
  renderCurrentChat();
  renderChatList();
};

if (newChatBtn) {
  newChatBtn.addEventListener("click", () => {
    const newChat = { id: Date.now(), title: "New Chat", customTitle: false, messages: [] };
    chats.push(newChat);
    currentChatId = newChat.id;
    saveCurrentUserData();
    renderCurrentChat();
    renderChatList();

    const rawUserName = (currentUser && usersDB[currentUser]?.name)
      ? usersDB[currentUser].name
      : "Guest";

    const styledUserName = `<span class="rainbow-name">${escapeHtml(rawUserName)}</span>`;

    addMessage(`${avenoIcon("chat", 15, "color:var(--accent);")} Hello ${styledUserName}. New chat started — what would you like to work on?`, "bot", { skipTitleGen: true });
  });
}

window.deleteChat = function(id, event) {
  event.stopPropagation();
  if (chats.length === 1) return;
  chats = chats.filter(c => c.id != id);
  if (currentChatId == id) currentChatId = chats[0].id;
  saveCurrentUserData();
  renderCurrentChat();
  renderChatList();
};

function renderCurrentChat() {
  if (!chatBox) return;
  chatBox.innerHTML = "";
  const currentChat = chats.find(c => c.id == currentChatId);
  if (!currentChat) return;

  if (Array.isArray(currentChat.messages)) {
    currentChat.messages.forEach(msg => {
      if (msg && msg.text) {
        appendMessageElement(msg.text, msg.sender);
      }
    });
  }
  chatBox.scrollTop = chatBox.scrollHeight;
}

function addMessage(text, sender, options = {}) {
  const currentChat = chats.find(c => c.id == currentChatId);
  if (currentChat) {
    if (!Array.isArray(currentChat.messages)) {
      currentChat.messages = [];
    }
    currentChat.messages.push({ text, sender });
    if (
      sender === "user" &&
      !options.skipTitleGen &&
      !currentChat.customTitle &&
      (currentChat.title === "New Chat" || currentChat.title === "Guest Session" || currentChat.title.endsWith("Workspace"))
    ) {
      currentChat.title = createFallbackChatTitle(options.titleSource || text);
      renderChatList();
      generateSmartChatTitle(currentChat.id, options.titleSource || text);
    }
    saveCurrentUserData();
  }

  appendMessageElement(text, sender);
  if (chatBox) chatBox.scrollTop = chatBox.scrollHeight;

  if (sender === "bot") {
    const extracted = extractCodeFromResponse(text);
    if (extracted) {
      displayGeneratedCodeInTab(extracted.code, extracted.lang);
      if (options.openCodeTab) {
        codeSubviewMode = "live";
        switchWorkspaceTab("code");
        setCodeSubview("live");
      }
    }
    speakText(text);
  }
}

function appendMessageElement(text, sender) {
  if (!chatBox) return;
  const msg = document.createElement("div");
  msg.classList.add("message", sender);

  msg.style.cssText = sender === 'bot'
    ? "background:var(--bg-card); border:1px solid var(--border-color); padding:14px 18px; border-radius:14px; box-shadow:0 4px 14px rgba(0,0,0,0.12); max-width:85%;"
    : "max-width:85%; margin-left:auto;";

  msg.innerHTML = `<div class="message-content" style="line-height:1.6; font-size:0.95rem;">${parseMarkdownWithCodeBlocks(text)}</div>`;
  chatBox.appendChild(msg);
}

if (userInput) {
  userInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleUserInput();
    }
  });
}

function createAvenoLoaderMarkup(labelText = "Thinking...") {
  return `
    <div class="aveno-message-loader" aria-label="${escapeHtml(labelText)}">
      <svg class="aveno-loader-svg" viewBox="22 18 56 64" width="44" height="44">
        <polyline class="aveno-loader-chevron-top" points="26,47 50,22 74,47"></polyline>
        <polyline class="aveno-loader-chevron-bottom" points="26,53 50,78 74,53"></polyline>
        <rect class="aveno-loader-eye" x="35.5" y="42" width="7" height="7" rx="1.5" transform="rotate(45 39 45.5)"></rect>
        <rect class="aveno-loader-eye" x="57.5" y="42" width="7" height="7" rx="1.5" transform="rotate(45 61 45.5)"></rect>
        <polyline class="aveno-loader-smile" points="41,59 50,68 59,59"></polyline>
      </svg>
      <span class="aveno-loader-text">${escapeHtml(labelText)}</span>
    </div>
  `;
}

function botReply(reply) {
  const typing = document.createElement("div");
  typing.classList.add("message", "bot");
  typing.style.cssText = "background:var(--bg-card); border:1px solid var(--border-color); padding:12px 16px; border-radius:14px; margin:10px 0;";
  typing.innerHTML = `<div class="message-content">${createAvenoLoaderMarkup("Thinking...")}</div>`;

  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;

  const thinkingTime = Math.min(Math.max(reply.length * 4, 600), 1200);

  setTimeout(() => {
    typing.remove();
    addMessage(reply, "bot", { skipTitleGen: true });
  }, thinkingTime);
}

function setupSpeechRecognition() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    if (micBtn) micBtn.title = "Voice input isn't supported in this browser (try Chrome or Edge)";
    return;
  }

  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  let isListening = false;

  recognition.onstart = () => {
    isListening = true;
    if (micBtn) micBtn.style.color = "#ef4444";
  };

  recognition.onresult = (event) => {
    const transcript = (event.results[0][0].transcript || "").trim();
    if (transcript && userInput) {
      userInput.value = transcript;
      handleUserInput();
    }
  };

  recognition.onerror = (event) => {
    const messages = {
      "not-allowed": "Microphone access is blocked. Allow the microphone for this page in your browser's site settings. Voice input also needs the page to run on https:// or http://localhost, not from a file:// address.",
      "service-not-allowed": "This browser isn't allowing the speech service for this page. Check the microphone permission and that the page is on https:// or http://localhost.",
      "audio-capture": "I couldn't find a microphone. Check that one is connected and not in use by another app.",
      "network": "Voice recognition couldn't reach the speech service. Chrome and Edge send your audio online to transcribe it, so it needs an internet connection (some browsers, like Brave, block it).",
      "no-speech": "I didn't hear anything. Click the mic and try again.",
      "language-not-supported": "That language isn't supported for voice input."
    };
    if (event.error === "aborted") return;
    botReply(messages[event.error] || `Voice input failed (${event.error}).`);
  };

  recognition.onend = () => {
    isListening = false;
    if (micBtn) micBtn.style.color = "";
  };

  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (isListening) {
        recognition.stop();
        return;
      }
      if (synth && synth.speaking) synth.cancel();
      try {
        recognition.start();
      } catch (e) {
        console.error("Speech recognition start error:", e);
        botReply("Voice input couldn't start. Please try again.");
      }
    });
  }
}

function playTimerSound() {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    const audioCtx = new AudioContext();
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }

    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();

        osc.type = "sine";
        osc.frequency.setValueAtTime(880, audioCtx.currentTime);

        gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);

        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);

        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
      }, i * 400);
    }
  } catch (e) {
    console.error("Audio playback error:", e);
  }
}

function speakText(text) {
  const isSpeechEnabled = localStorage.getItem("avenoSpeechEnabled") !== "false";

  if (!isSpeechEnabled || !synth) {
    if (synth) synth.cancel();
    return;
  }

  loadAvenoVoices();

  let cleanText = text.replace(/```[\s\S]*?```/g, " [Code block skipped] ");
  cleanText = cleanText.replace(/<[^>]*>/g, '').replace(/[*_#`]/g, '');

  synth.cancel();

  const utterance = new SpeechSynthesisUtterance(cleanText);

  if (availableVoices.length > 0 && availableVoices[selectedVoiceIndex]) {
    utterance.voice = availableVoices[selectedVoiceIndex];
  }
  utterance.rate = voiceRate;
  utterance.pitch = voicePitch;

  setTimeout(() => {
    if (localStorage.getItem("avenoSpeechEnabled") !== "false") {
      synth.speak(utterance);
    }
  }, 50);
}

async function searchWikipedia(query) {
  try {
    const endpoint = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(query)}`;
    const res = await fetch(endpoint);
    if (!res.ok) return null;
    const data = await res.json();
    if (data.extract) {
      return `${avenoIcon("book")} Wikipedia Summary for ${data.title}:\n${data.extract}\n\n[Read more](${data.content_urls.desktop.page})`;
    }
  } catch (err) {
    console.error("Wikipedia Search Error:", err);
  }
  return null;
}

async function fetchWeather(city) {
  try {
    const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`);
    const geoData = await geoRes.json();
    if (!geoData.results || geoData.results.length === 0) return null;

    const { latitude, longitude, name, country } = geoData.results[0];
    const weatherRes = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`);
    const weatherData = await weatherRes.json();

    if (weatherData.current_weather) {
      const temp = weatherData.current_weather.temperature;
      const wind = weatherData.current_weather.windspeed;
      return `${avenoIcon("weather")} Current Weather in ${name}, ${country}: ${temp}°C with wind speeds of ${wind} km/h.`;
    }
  } catch (err) {
    console.error("Weather Fetch Error:", err);
  }
  return null;
}

async function fetchNews() {
  try {
    const res = await fetch("https://saurav.tech/NewsAPI/top-headlines/category/technology/us.json");
    const data = await res.json();
    if (data.articles && data.articles.length > 0) {
      const topArticles = data.articles.slice(0, 3);
      let newsText = `${avenoIcon("news")} Top Tech News Headlines:\n`;
      topArticles.forEach((art, i) => {
        newsText += `${i + 1}. ${art.title}\n*${art.description || 'No summary available.'}*\n\n`;
      });
      return newsText;
    }
  } catch (err) {
    console.error("News Fetch Error:", err);
  }
  return null;
}

async function generatePictureResponse(promptText) {
  try {
    const cleanPrompt = promptText.trim() || "beautiful abstract artwork";
    const encodedPrompt = encodeURIComponent(cleanPrompt);
    const seed = Math.floor(Math.random() * 1000000);
    const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=512&height=512&seed=${seed}&nologo=true`;

    return `
      ${avenoIcon("image")} Generated Picture for: "${cleanPrompt}"
      <div style="margin-top:12px; display:flex; flex-direction:column; align-items:flex-start; gap:10px;">
        <img src="${imageUrl}" alt="${escapeHtml(cleanPrompt)}" style="max-width:100%; width:280px; border-radius:10px; border:1px solid var(--border-color); box-shadow:0 4px 12px rgba(0,0,0,0.15);" />
        <div style="display:flex; gap:8px;">
          <button type="button" onclick="openImageModal('${imageUrl}')" style="background:#0284c7; color:#fff; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:600; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("zoom", 13)} View Larger</button>
          <a href="${imageUrl}" download="aveno_image.jpg" target="_blank" style="background:#16a34a; color:#fff; text-decoration:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:600; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("download", 13)} Download</a>
        </div>
      </div>
    `;
  } catch (err) {
    console.error("Picture Generation Error:", err);
    return `${avenoIcon("alert")} Error generating picture.`;
  }
}

async function checkForAvenoLogo() {
  return `${avenoIcon("sparkle")} I see you uploaded an image. Looking at its geometry... that has the diamond chevron shape and smile of **my official Aveno logo**. How can I help you work with this image today?`;
}

const REMOVE_BG_API_KEY = "nH4WMe7gnNATUANTgLL6fmNW";

async function processImageBackgroundRemoval() {
  if (!uploadedImageBase64) {
    return `${avenoIcon("alert")} Please upload an image first using the file button.`;
  }

  try {
    const formData = new FormData();
    formData.append("image_file_b64", uploadedImageBase64);
    formData.append("size", "auto");

    const response = await fetch("https://api.remove.bg/v1.0/removebg", {
      method: "POST",
      headers: {
        "X-Api-Key": REMOVE_BG_API_KEY
      },
      body: formData
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      console.error("Remove.bg Error:", err);
      return `${avenoIcon("alert")} Remove.bg API Error (${response.status}): ${err.errors?.[0]?.title || 'Failed to process image.'}`;
    }

    const blob = await response.blob();
    const transparentImageUrl = URL.createObjectURL(blob);

    uploadedImageBase64 = null;
    uploadedImageMimeType = null;

    return `
      ${avenoIcon("sparkle")} Background Removed Successfully via remove.bg.
      <div style="margin-top:12px; display:flex; flex-direction:column; align-items:flex-start; gap:10px;">
        <img src="${transparentImageUrl}" alt="Background Removed Image" style="max-width:100%; width:280px; border-radius:10px; border:1px solid var(--border-color); background: repeating-conic-gradient(#334155 0% 25%, #1e293b 0% 50%) 50% / 16px 16px; box-shadow:0 4px 12px rgba(0,0,0,0.15);" />
        <div style="display:flex; gap:8px;">
          <button type="button" onclick="openImageModal('${transparentImageUrl}')" style="background:#0284c7; color:#fff; border:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:600; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("zoom", 13)} View Larger</button>
          <a href="${transparentImageUrl}" download="aveno_no_bg.png" target="_blank" style="background:#16a34a; color:#fff; text-decoration:none; padding:6px 12px; border-radius:6px; cursor:pointer; font-size:0.8rem; font-weight:600; display:inline-flex; align-items:center; gap:5px;">${avenoIcon("download", 13)} Download</a>
        </div>
      </div>
    `;
  } catch (err) {
    console.error("Remove.bg Fetch Error:", err);
    return `${avenoIcon("alert")} Network error connecting to remove.bg API.`;
  }
}

const FaviconSpinner = {
  originalHref: "Aveno-removebg-preview.png",
  canvas: document.createElement("canvas"),
  angle: 0,
  animationId: null,

  start() {
    if (this.animationId) return;

    const favicon = document.getElementById("favicon");
    if (!favicon) return;

    this.canvas.width = 32;
    this.canvas.height = 32;
    const ctx = this.canvas.getContext("2d");

    const animate = () => {
      ctx.clearRect(0, 0, 32, 32);

      ctx.beginPath();
      ctx.arc(16, 16, 12, this.angle, this.angle + (Math.PI * 1.5));
      ctx.strokeStyle = "#ff9500";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.stroke();

      favicon.href = this.canvas.toDataURL("image/png");

      this.angle += 0.2;
      this.animationId = requestAnimationFrame(animate);
    };

    animate();
  },

  stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    const favicon = document.getElementById("favicon");
    if (favicon) {
      favicon.href = this.originalHref;
    }
  }
};

function calculateMathExpression(expr) {
  try {
    const sanitized = expr.replace(/[^0-9+\-*/.()%\s^]/g, '').replace(/\^/g, '**');
    if (!sanitized.trim()) return null;

    const result = Function(`"use strict"; return (${sanitized})`)();
    if (typeof result === "number" && !isNaN(result)) {
      return result;
    }
  } catch (e) {
    return null;
  }
  return null;
}

async function fetchGeminiResponse(userPrompt) {
  try {
    const lower = userPrompt.toLowerCase().trim();
    if (
      lower.includes("who are you") ||
      lower.includes("what are you") ||
      lower.includes("who is you") ||
      lower.includes("your name") ||
      lower.includes("created you") ||
      lower.includes("made you")
    ) {
      return "I am **Aveno**, your custom-built intelligent AI workspace and assistant.";
    }

    if (
      lower.includes("your logo") ||
      lower.includes("my logo") ||
      lower.includes("your logo shape") ||
      lower.includes("recognize your logo") ||
      lower.includes("what does your logo look like")
    ) {
      return `My logo is structured with distinct geometric shapes: 
      1. **The Diamond Frame:** Formed by two opposing chevron polylines (a top roof angle and a bottom V angle) creating a diamond border.
      2. **The Face:** Inside the center, I have two small diamond/square eyes and a cheerful upward-pointing chevron smile.
      
      If you upload an image of it or reference its shape, my visual parser recognizes those chevron and diamond boundaries.`;
    }

    const boundedPrompt = userPrompt.length > 3500
      ? `${userPrompt.slice(0, 3500)}\n\n[Truncated for request safety]`
      : userPrompt;

    const wantsCodeOutput = isLikelyCodeRequest(userPrompt);
    const styleRule = wantsCodeOutput
      ? "The user is asking for code or a webpage. When writing a webpage or styled UI, put all CSS inside a <style> tag inside a single ```html code block so the live preview renders complete styling."
      : "Reply in plain, natural conversational text. Do NOT use code blocks or HTML unless the user explicitly asks for code or a webpage.";

    const contextualPrompt = `You are Aveno, a custom web workspace assistant. Never mention ChatGPT or OpenAI. Your logo is a diamond shape formed by two chevrons with two square eyes and a smiling chevron inside. ${styleRule} Prompt: ${boundedPrompt}`;
    const encodedPrompt = encodeURIComponent(contextualPrompt);
    const response = await fetch(`[https://text.pollinations.ai/$](https://text.pollinations.ai/$){encodedPrompt}`);

    if (!response.ok) {
      return `${avenoIcon("alert")} Error connecting to AI service.`;
    }

    let textData = await response.text();
    if (textData) {
      textData = textData.replace(/ChatGPT|OpenAI|Google/gi, "Aveno");
    }

    return textData || "No response received from Aveno intelligence.";
  } catch (err) {
    console.error("Pollinations Text Error:", err);
    return `${avenoIcon("alert")} Network error connecting to AI.`;
  }
}

function handleLocalCommands(input) {
  if (!input || input.length > 200) return null;

  const cmd = input.replace(/\s+/g, " ").replace(/[.!?,;:\s]+$/g, "").trim();
  const filler = "(?:(?:please|aveno|hey aveno|can you|could you)\\s+)*";

  const themeRe = new RegExp(
    "^" + filler +
    "(?:(?:switch|turn|change|set|go|enable|activate|use|put)\\s+(?:(?:on|to|into)\\s+)?)?" +
    "(?:the\\s+)?(light|day|bright|dark|night)\\s+(?:mode|theme)(?:\\s+(?:on|please))*$", "i");
  const themeMatch = cmd.match(themeRe);
  if (themeMatch) {
    const mode = /^(dark|night)$/i.test(themeMatch[1]) ? "dark" : "light";
    const icon = avenoIcon(mode === "dark" ? "moon" : "sun", 15);
    if ((mode === "dark") === document.body.classList.contains("dark-theme")) {
      return `${icon} Already in **${mode} mode**.`;
    }
    applyAvenoTheme(mode);
    return `${icon} Switched to **${mode} mode**.`;
  }

  const showA = new RegExp(
    "^" + filler + "(?:show|list|open|view|display|see|read)(?:\\s+me)?\\s+(?:(?:all|my|the|our)\\s+)*(?:to-?do|todo|tasks?)(?:\\s+list)?$", "i");
  const showB = /^(?:what(?:['’]s|\s+is|\s+are)?\s+(?:on\s+)?my\s+(?:to-?do|todo|tasks?)(?:\s+list)?|what\s+tasks?\s+do\s+i\s+have|my\s+(?:to-?do|todo|tasks?)(?:\s+list)?)$/i;
  if (showA.test(cmd) || showB.test(cmd)) {
    const drawer = document.getElementById("tasksDrawer");
    if (drawer) drawer.style.right = "0";
    if (avenoTasks.length === 0) {
      return "You have no tasks yet. Say **add task** followed by what you need to do.";
    }
    const openCount = avenoTasks.filter(t => !t.completed).length;
    const lines = avenoTasks.map((t, i) => `${i + 1}. ${escapeHtml(t.title)}${t.completed ? " (done)" : ""}`);
    return `You have **${avenoTasks.length} task${avenoTasks.length === 1 ? "" : "s"}** (${openCount} still open):\n${lines.join("\n")}`;
  }

  const addRe = new RegExp(
    "^" + filler + "(?:add|create|make|new)\\s+(?:(?:a|an|new)\\s+)*task\\b\\s*(?:(?:to|called|named|for|that says|saying)\\s+)?[:\\-]?\\s*(.*)$", "i");
  const addAltRe = new RegExp(
    "^" + filler + "add\\s+(.+?)\\s+to\\s+(?:my|the)\\s+(?:tasks?|to-?do|todo)(?:\\s+list)?$", "i");
  const addMatch = cmd.match(addRe);
  const addAltMatch = addMatch ? null : cmd.match(addAltRe);
  if (addMatch || addAltMatch) {
    let title = ((addMatch ? addMatch[1] : addAltMatch[1]) || "")
      .replace(/\s+to\s+(?:my|the)\s+(?:tasks?|to-?do|todo)(?:\s+list)?$/i, "")
      .trim();
    if (!title) {
      return "What should the task be? Say **add task** followed by the task, for example: *add task buy milk*.";
    }
    title = title.charAt(0).toUpperCase() + title.slice(1);
    avenoTasks.push({ id: Date.now(), title, completed: false });
    saveAvenoTasks();
    renderTasksList();
    return `${avenoIcon("task", 15)} Added task: **${escapeHtml(title)}**`;
  }

  return null;
}

async function evaluateAPIRoutes(input) {
  const lower = input.toLowerCase().trim();

  const localReply = handleLocalCommands(input);
  if (localReply) return localReply;

  if (
    lower.includes("who are you") ||
    lower.includes("what are you") ||
    lower.includes("who is you") ||
    lower.includes("your name") ||
    lower.includes("created you") ||
    lower.includes("made you")
  ) {
    return "I am **Aveno**, your custom-built intelligent AI workspace and assistant.";
  }

  if (
    lower.includes("remove background") ||
    lower.includes("bg remove") ||
    lower.includes("transparent background") ||
    lower.includes("remove the background") ||
    lower.includes("clear background") ||
    lower.includes("delete background")
  ) {
    return await processImageBackgroundRemoval();
  }

  if (
    lower.startsWith("generate picture") ||
    lower.startsWith("generate image") ||
    lower.startsWith("create image") ||
    lower.startsWith("create picture") ||
    lower.startsWith("draw") ||
    lower.includes("make a picture of") ||
    lower.includes("generate a picture of") ||
    lower.includes("draw a picture of") ||
    lower.includes("create a picture of")
  ) {
    const imgPrompt = input.replace(/^(generate picture|generate image|create image|create picture|draw|make a picture of|generate a picture of|draw a picture of|create a picture of)\s*/i, '');
    return await generatePictureResponse(imgPrompt || input);
  }

  const mathQuery = lower.replace(/^(calculate|calc|what is|compute|evaluate)\s+/i, '');
  if (/^[0-9\s+\-*/.()%\^]+$/.test(mathQuery) && /[0-9]/.test(mathQuery) && /[\+\-\*\/\%\^]/.test(mathQuery)) {
    const calcResult = calculateMathExpression(mathQuery);
    if (calcResult !== null) {
      return `${avenoIcon("calc")} Calculation Result:\n\`${mathQuery.trim()}\` = ${calcResult}`;
    }
  }

  if (lower.includes("list voices") || lower.includes("show voices")) {
    loadAvenoVoices();
    if (availableVoices.length === 0) return `${avenoIcon("alert")} No synthetic voices found in your browser.`;

    let voiceList = `${avenoIcon("volumeOn")} Available Browser Voices:\n`;
    availableVoices.slice(0, 10).forEach((v, index) => {
      voiceList += `${index + 1}. ${v.name} (${v.lang})\n`;
    });
    voiceList += "\n*Type `set voice [number]` to select one.*";
    return voiceList;
  }

  const voiceSelectMatch = lower.match(/set\s*voice\s*(\d+)/i);
  if (voiceSelectMatch) {
    loadAvenoVoices();
    const idx = parseInt(voiceSelectMatch[1], 10) - 1;
    if (availableVoices[idx]) {
      selectedVoiceIndex = idx;
      return `${avenoIcon("volumeOn")} Voice successfully switched to ${availableVoices[idx].name}.`;
    }
    return "Invalid voice number. Type list voices to check available options.";
  }

  const timerMatch = lower.match(/(?:set\s*timer\s*for|timer|remind\s*me\s*in)\s*(\d+)\s*(second|sec|minute|min)/i);
  if (timerMatch) {
    const duration = parseInt(timerMatch[1], 10);
    const unit = timerMatch[2].toLowerCase();
    const ms = unit.startsWith("min") ? duration * 60000 : duration * 1000;

    if (activeTimer) clearTimeout(activeTimer);
    activeTimer = setTimeout(() => {
      addMessage(`${avenoIcon("clock")} Timer complete: your ${duration} ${unit} timer is up.`, "bot", { skipTitleGen: true });
      playTimerSound();
    }, ms);

    return `${avenoIcon("clock")} Timer set for ${duration} ${unit}(s).`;
  }

  const weatherMatch = lower.match(/(?:weather\s*in|weather\s*for|weather)\s+([a-zA-Z\s]+)/i);
  if (weatherMatch && !lower.includes("checker")) {
    const city = weatherMatch[1].trim();
    if (city && city !== "today" && city !== "now") {
      const weatherReport = await fetchWeather(city);
      if (weatherReport) return weatherReport;
      return `Sorry, I couldn't fetch live weather data for ${city}.`;
    }
  }

  if (lower.includes("news") || lower.includes("headlines") || lower.includes("top news")) {
    const newsReport = await fetchNews();
    if (newsReport) return newsReport;
    return `${avenoIcon("news")} Unable to fetch live news at the moment.`;
  }

  const wikiMatch = lower.match(/(?:wikipedia|wiki|who is|what is a|search wiki)\s+([a-zA-Z0-9\s]+)/i);
  if (wikiMatch) {
    const query = wikiMatch[1].trim();
    if (query) {
      const wikiSummary = await searchWikipedia(query);
      if (wikiSummary) return wikiSummary;
    }
  }

  return null;
}

// Master Input Handler
async function handleUserInput() {
  if (!userInput) return;
  let text = userInput.value.trim();
  if (!text && !uploadedCodeContent && uploadedFilesStore.length === 0 && !uploadedImageBase64) return;

  const rawPromptForTab = text || uploadedCodeFileName || "Workspace file analysis";
  const wantsCode = isLikelyCodeRequest(rawPromptForTab) || Boolean(uploadedCodeContent);

  if (uploadedCodeContent) {
    text = `Here is the contents of the code file "${uploadedCodeFileName}":\n\`\`\`\n${uploadedCodeContent}\n\`\`\`\n\nUser Request: ${text || "Please analyze and explain this code."}`;
    uploadedCodeContent = null;
    uploadedCodeFileName = null;
  }

  if (uploadedFilesStore.length > 0) {
    let fileContextBlock = "\n\n--- ATTACHED WORKSPACE FILES ---\n";
    uploadedFilesStore.forEach(f => {
      fileContextBlock += `File: ${f.name}\n\`\`\`${f.type}\n${f.content}\n\`\`\`\n\n`;
    });

    text = fileContextBlock + `User Request: ${text || "Please analyze, review, and help me with these files."}`;
    uploadedFilesStore = [];
  }

  const displayMessage = text || "Submitted workspace files for analysis.";
  addMessage(displayMessage, "user", { titleSource: rawPromptForTab });
  userInput.value = "";

  const apiRouteReply = await evaluateAPIRoutes(text);
  if (apiRouteReply) {
    botReply(apiRouteReply);
    return;
  }

  if (wantsCode) {
    setCodeTabThinking(true, rawPromptForTab);
  }

  FaviconSpinner.start();

  const typing = document.createElement("div");
  typing.classList.add("message", "bot");
  typing.style.cssText = "background:var(--bg-card); border:1px solid var(--border-color); padding:12px 16px; border-radius:14px; margin:10px 0;";
  typing.innerHTML = `<div class="message-content">${createAvenoLoaderMarkup(wantsCode ? "Generating code..." : "Thinking...")}</div>`;
  chatBox.appendChild(typing);
  chatBox.scrollTop = chatBox.scrollHeight;

  const apiReply = await fetchGeminiResponse(displayMessage);

  FaviconSpinner.stop();
  typing.remove();
  setCodeTabThinking(false);

  if (apiReply) {
    addMessage(apiReply, "bot", { openCodeTab: wantsCode, skipTitleGen: true });
    return;
  }

  botReply(`I received: "${displayMessage}".`);
}

if (sendBtn) sendBtn.addEventListener("click", handleUserInput);

document.addEventListener("click", () => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (AudioContext) {
      const tempCtx = new AudioContext();
      if (tempCtx.state === "suspended") {
        tempCtx.resume();
      }
    }
  } catch (e) {
    console.error("AudioContext unlock error:", e);
  }
}, { once: true });

initUserSession();