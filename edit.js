// Úprava článku priamo v prehliadači.
// Zapne sa len vtedy, keď stránku zobrazuje lokálny server serve.py
// (na GitHub Pages adresa /__edit neexistuje, takže sa nič nezobrazí).
(async () => {
  try {
    const r = await fetch("/__edit", { cache: "no-store" });
    if (!r.ok || !(await r.json()).ok) return;
  } catch (e) { return; }

  const article = document.querySelector("article");
  if (!article) return;

  const EDITABLE = [".kicker", "h1", ".perex", ".byline", ".body", ".sources ul"];
  const graphicsAtStart = article.querySelectorAll(".graphic iframe").length;
  let editing = false;
  let dirty = false;
  let saving = false;

  // ---- styles -------------------------------------------------------------
  const css = document.createElement("style");
  css.textContent = `
    .edit-bar { position: fixed; right: 16px; bottom: 16px; z-index: 1000;
      display: flex; align-items: center; gap: 8px; flex-wrap: wrap; justify-content: flex-end;
      max-width: calc(100vw - 32px); padding: 8px; border-radius: 10px;
      background: var(--bg); border: 1px solid var(--rule);
      box-shadow: 0 4px 18px rgba(0,0,0,.14);
      font: 500 .88rem "IBM Plex Sans", sans-serif; color: var(--ink-2); }
    .edit-bar button { font: 600 .88rem "IBM Plex Sans", sans-serif; cursor: pointer;
      padding: 8px 14px; border-radius: 7px; border: 1px solid var(--rule);
      background: var(--bg); color: var(--ink); }
    .edit-bar button.primary { background: var(--accent); border-color: var(--accent); color: #fff; }
    .edit-bar button:disabled { opacity: .5; cursor: default; }
    .edit-bar .status { padding: 0 4px; }
    .edit-bar .status.warn { color: #b3261e; }
    .edit-tip { position: fixed; left: 16px; bottom: 16px; z-index: 999; max-width: 320px;
      padding: 10px 12px; border-radius: 10px; background: var(--quote); border: 1px solid var(--rule);
      font: 400 .8rem/1.5 "IBM Plex Sans", sans-serif; color: var(--ink-2); }
    .edit-tip kbd { font: 600 .75rem "IBM Plex Sans", sans-serif; padding: 1px 5px;
      border: 1px solid var(--rule); border-radius: 4px; background: var(--bg); }
    body.is-editing [contenteditable="true"] { outline: 1px dashed var(--rule); outline-offset: 6px; border-radius: 2px; }
    body.is-editing [contenteditable="true"]:focus { outline: 2px solid var(--accent); }
    body.is-editing .graphic { opacity: .55; }
    @media (max-width: 760px) { .edit-tip { display: none; } }
  `;
  document.head.appendChild(css);

  // ---- toolbar ------------------------------------------------------------
  const bar = document.createElement("div");
  bar.className = "edit-bar";
  bar.innerHTML = `
    <span class="status"></span>
    <button type="button" data-act="cancel" hidden>Zrušiť zmeny</button>
    <button type="button" data-act="save" class="primary" hidden>Uložiť</button>
    <button type="button" data-act="edit" class="primary">✎ Upraviť text</button>`;
  document.body.appendChild(bar);
  const status = bar.querySelector(".status");
  const btn = act => bar.querySelector(`[data-act="${act}"]`);

  const tip = document.createElement("div");
  tip.className = "edit-tip";
  tip.hidden = true;
  tip.innerHTML = `Klikni do textu a píš.<br>
    <kbd>Enter</kbd> nový odsek · <kbd>⌘B</kbd> tučné · <kbd>⌘I</kbd> kurzíva · <kbd>⌘Z</kbd> späť · <kbd>⌘S</kbd> uložiť<br>
    Grafy sa upravujú v ich vlastných súboroch.`;
  document.body.appendChild(tip);

  function setStatus(text, warn = false) {
    status.textContent = text;
    status.classList.toggle("warn", warn);
  }

  // ---- edit mode ----------------------------------------------------------
  function startEditing() {
    editing = true;
    document.body.classList.add("is-editing");
    EDITABLE.forEach(sel => article.querySelectorAll(sel).forEach(el => {
      el.setAttribute("contenteditable", "true");
      el.setAttribute("spellcheck", "true");
    }));
    article.querySelectorAll(".graphic, .photo").forEach(el => el.setAttribute("contenteditable", "false"));
    article.querySelectorAll(".photo figcaption").forEach(el => el.setAttribute("contenteditable", "true"));
    try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}
    btn("edit").hidden = true;
    btn("save").hidden = false;
    btn("cancel").hidden = false;
    tip.hidden = false;
    setStatus("Režim úprav");
  }

  article.addEventListener("input", () => {
    if (!editing) return;
    dirty = true;
    setStatus("Neuložené zmeny", true);
  });

  // Paste plain text only, so no foreign formatting sneaks into the article.
  article.addEventListener("paste", e => {
    if (!editing) return;
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData("text/plain");
    document.execCommand("insertText", false, text);
  });

  // ---- save ---------------------------------------------------------------
  function cleanCopy() {
    const copy = article.cloneNode(true);
    copy.querySelectorAll("[contenteditable]").forEach(el => el.removeAttribute("contenteditable"));
    copy.querySelectorAll("[spellcheck]").forEach(el => el.removeAttribute("spellcheck"));
    copy.querySelectorAll("iframe[style]").forEach(el => el.removeAttribute("style"));
    // Inline styles and <font>/<span> wrappers that the browser adds while editing.
    copy.querySelectorAll(".body [style], .perex [style], h1 [style], .kicker [style], .byline [style], .sources [style]")
      .forEach(el => el.removeAttribute("style"));
    copy.querySelectorAll("font, span:not([class])").forEach(el => {
      if (el.closest(".byline") && el.parentElement.classList.contains("byline")) return; // byline keeps its spans
      el.replaceWith(...el.childNodes);
    });
    // Empty paragraphs left behind by Enter / Backspace.
    copy.querySelectorAll(".body p, .body h2, .body div").forEach(el => {
      if (!el.textContent.trim() && !el.querySelector("iframe, img")) el.remove();
    });
    // Keep the saved HTML readable: one block per line inside the body.
    const body = copy.querySelector(".body");
    if (body) {
      [...body.children].forEach(el => {
        const prev = el.previousSibling;
        if (!prev || prev.nodeType !== 3 || !prev.textContent.includes("\n")) {
          body.insertBefore(document.createTextNode("\n    "), el);
        }
      });
    }
    return copy;
  }

  async function save() {
    if (!editing || saving) return;
    const copy = cleanCopy();
    const graphicsNow = copy.querySelectorAll(".graphic iframe").length;
    if (graphicsNow < graphicsAtStart &&
        !confirm(`Z článku zmizol graf (bolo ich ${graphicsAtStart}, teraz ${graphicsNow}). Uložiť aj tak?`)) {
      return;
    }
    saving = true;
    btn("save").disabled = true;
    setStatus("Ukladám…");
    try {
      const h1 = copy.querySelector("h1");
      const r = await fetch("/__save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ article: copy.innerHTML, title: h1 ? h1.textContent.trim() : "" })
      });
      const res = await r.json();
      if (!res.ok) throw new Error(res.error || "Neznáma chyba");
      dirty = false;
      const t = new Date().toLocaleTimeString("sk-SK", { hour: "2-digit", minute: "2-digit" });
      setStatus(`Uložené o ${t} ✓`);
    } catch (e) {
      setStatus("Uloženie zlyhalo: " + e.message, true);
      alert("Uloženie zlyhalo: " + e.message + "\n\nBeží ešte serve.py?");
    } finally {
      saving = false;
      btn("save").disabled = false;
    }
  }

  function cancel() {
    if (dirty && !confirm("Zahodiť neuložené zmeny a načítať poslednú uloženú verziu?")) return;
    dirty = false;
    location.reload();
  }

  bar.addEventListener("click", e => {
    const act = e.target.closest("button")?.dataset.act;
    if (act === "edit") startEditing();
    if (act === "save") save();
    if (act === "cancel") cancel();
  });

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s" && editing) {
      e.preventDefault();
      save();
    }
  });

  window.addEventListener("beforeunload", e => {
    if (dirty) { e.preventDefault(); e.returnValue = ""; }
  });
})();
