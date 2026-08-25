(() => {
  "use strict";

  const source = window.EXTENSION_CATALOG || { site: {}, extensions: [] };
  const state = typeof structuredClone === "function"
    ? structuredClone(source)
    : JSON.parse(JSON.stringify(source));
  const original = JSON.stringify(source);
  const list = document.querySelector("#extension-list");
  const total = document.querySelector("#extension-total");
  const dialog = document.querySelector("#extension-dialog");
  const form = document.querySelector("#extension-form");
  const fileRows = document.querySelector("#file-rows");
  const template = document.querySelector("#file-row-template");
  const siteForm = document.querySelector("#site-settings-form");
  const toast = document.querySelector("#toast");
  let editingIndex = -1;
  let toastTimer;

  const escapeHTML = (value = "") => String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

  function notify(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
  }

  function fillSiteForm() {
    const site = state.site || (state.site = {});
    const values = {
      ...site,
      about0: Array.isArray(site.about) ? site.about[0] : "",
      about1: Array.isArray(site.about) ? site.about[1] : ""
    };
    siteForm.querySelectorAll("[name]").forEach((input) => {
      input.value = values[input.name] || "";
      input.addEventListener("input", syncSiteForm);
    });
  }

  function syncSiteForm() {
    const data = Object.fromEntries(
      [...siteForm.querySelectorAll("[name]")].map((input) => [input.name, input.value])
    );
    state.site = {
      ...state.site,
      title: data.title,
      subtitle: data.subtitle,
      eyebrow: data.eyebrow,
      defaultAuthor: data.defaultAuthor,
      headline: data.headline,
      highlight: data.highlight,
      intro: data.intro,
      slogan: data.slogan,
      aboutTitle: data.aboutTitle,
      about: [data.about0, data.about1]
    };
  }

  function renderList() {
    const extensions = state.extensions || (state.extensions = []);
    total.textContent = extensions.length;
    if (!extensions.length) {
      list.innerHTML = '<div class="empty-list">还没有扩展，点击“添加扩展”开始。</div>';
      return;
    }

    list.innerHTML = extensions.map((item, index) => `
      <article class="extension-item" data-index="${index}">
        <span class="extension-symbol">${escapeHTML(String(item.symbol || item.name || "扩").slice(0, 1))}</span>
        <div class="extension-summary">
          <h3>${escapeHTML(item.name || "未命名扩展")} <small>v${escapeHTML(item.version || "1.0")}</small></h3>
          <p>${escapeHTML(item.category || "其他")} · ${Array.isArray(item.images) ? item.images.length : 0} 张图片 · ${Array.isArray(item.files) ? item.files.length : 0} 个文件 · ${escapeHTML(item.description || "暂无简介")}</p>
        </div>
        <div class="extension-actions">
          <button class="item-button" type="button" data-action="up" title="上移">↑</button>
          <button class="item-button" type="button" data-action="down" title="下移">↓</button>
          <button class="item-button" type="button" data-action="duplicate">复制</button>
          <button class="item-button" type="button" data-action="edit">编辑</button>
          <button class="item-button danger" type="button" data-action="delete">删除</button>
        </div>
      </article>`).join("");
  }

  function addFileRow(file = {}) {
    const fragment = template.content.cloneNode(true);
    const row = fragment.querySelector(".file-row");
    row.querySelectorAll("[data-field]").forEach((input) => {
      input.value = file[input.dataset.field] || "";
    });
    row.querySelector(".remove-file").addEventListener("click", () => row.remove());
    fileRows.append(fragment);
  }

  function openEditor(index = -1) {
    editingIndex = index;
    const item = index >= 0 ? state.extensions[index] : {
      name: "",
      version: "1.0",
      author: state.site?.defaultAuthor || "",
      category: "其他",
      symbol: "扩",
      theme: "jade",
      description: "",
      tags: [],
      images: [],
      files: []
    };

    document.querySelector("#dialog-title").textContent = index >= 0 ? "编辑扩展" : "添加扩展";
    form.elements.name.value = item.name || "";
    form.elements.version.value = item.version || "1.0";
    form.elements.author.value = item.author || "";
    form.elements.category.value = item.category || "其他";
    form.elements.symbol.value = item.symbol || "";
    form.elements.theme.value = item.theme || "jade";
    form.elements.description.value = item.description || "";
    form.elements.tags.value = Array.isArray(item.tags) ? item.tags.join(", ") : "";
    form.elements.images.value = Array.isArray(item.images)
      ? item.images.map((image) => typeof image === "string" ? image : image.url || "").filter(Boolean).join("\n")
      : "";
    fileRows.replaceChildren();
    (Array.isArray(item.files) ? item.files : []).forEach(addFileRow);
    if (!fileRows.children.length) addFileRow({ type: "worldbook", label: "下载世界书" });
    dialog.showModal();
    requestAnimationFrame(() => form.elements.name.focus());
  }

  function collectFiles() {
    return [...fileRows.querySelectorAll(".file-row")].map((row) => {
      const file = {};
      row.querySelectorAll("[data-field]").forEach((input) => {
        file[input.dataset.field] = input.value.trim();
      });
      return file;
    }).filter((file) => file.url);
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const symbol = String(data.get("symbol") || "").trim().slice(0, 1) || name.slice(0, 1) || "扩";
    const item = {
      name,
      version: String(data.get("version") || "1.0").trim(),
      author: String(data.get("author") || "").trim(),
      category: String(data.get("category") || "其他").trim(),
      symbol,
      theme: String(data.get("theme") || "jade"),
      description: String(data.get("description") || "").trim(),
      tags: String(data.get("tags") || "").split(/[,，]/).map((tag) => tag.trim()).filter(Boolean),
      images: String(data.get("images") || "").split(/\r?\n/).map((url) => url.trim()).filter(Boolean),
      files: collectFiles()
    };

    if (editingIndex >= 0) state.extensions[editingIndex] = item;
    else state.extensions.push(item);
    renderList();
    dialog.close();
    notify(editingIndex >= 0 ? "扩展修改已保存" : "新扩展已添加");
  });

  list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    const item = event.target.closest("[data-index]");
    if (!button || !item) return;
    const index = Number(item.dataset.index);
    const action = button.dataset.action;

    if (action === "edit") openEditor(index);
    if (action === "duplicate") {
      const copy = JSON.parse(JSON.stringify(state.extensions[index]));
      copy.name = `${copy.name}（副本）`;
      state.extensions.splice(index + 1, 0, copy);
      renderList();
      notify("已复制扩展");
    }
    if (action === "delete" && window.confirm(`确定删除“${state.extensions[index].name}”的配置吗？这不会删除实际文件。`)) {
      state.extensions.splice(index, 1);
      renderList();
      notify("扩展配置已删除");
    }
    if (action === "up" && index > 0) {
      [state.extensions[index - 1], state.extensions[index]] = [state.extensions[index], state.extensions[index - 1]];
      renderList();
    }
    if (action === "down" && index < state.extensions.length - 1) {
      [state.extensions[index + 1], state.extensions[index]] = [state.extensions[index], state.extensions[index + 1]];
      renderList();
    }
  });

  document.querySelector("#add-extension").addEventListener("click", () => openEditor());
  document.querySelector("#add-file").addEventListener("click", () => addFileRow({ type: "other", label: "下载文件" }));
  document.querySelector("#close-dialog").addEventListener("click", () => dialog.close());
  document.querySelector("#cancel-edit").addEventListener("click", () => dialog.close());

  document.querySelector("#download-config").addEventListener("click", () => {
    syncSiteForm();
    const content = `/* 由“配置工具.html”自动生成，请勿删除第一行的变量名。 */\nwindow.EXTENSION_CATALOG = ${JSON.stringify(state, null, 2)};\n`;
    const blob = new Blob([content], { type: "text/javascript;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "extensions-config.js";
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    notify("配置文件已下载，请上传到 GitHub 覆盖旧文件");
  });

  document.querySelector("#reset-config").addEventListener("click", () => {
    if (JSON.stringify(state) === original || window.confirm("确定撤销本次打开页面后的全部修改吗？")) window.location.reload();
  });

  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });

  fillSiteForm();
  renderList();
})();
