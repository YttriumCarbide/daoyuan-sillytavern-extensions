(() => {
  "use strict";

  const catalog = window.EXTENSION_CATALOG;
  const grid = document.querySelector("#extension-grid");
  const emptyState = document.querySelector("#empty-state");
  const searchInput = document.querySelector("#extension-search");
  const filterList = document.querySelector("#filter-list");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeFilter = "all";

  const escapeHTML = (value = "") =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const normalize = (value = "") => String(value).trim().toLocaleLowerCase("zh-CN");

  function safeUrl(value) {
    const url = String(value ?? "").trim();
    if (!url) return "";
    try {
      const parsed = new URL(url, window.location.href);
      return ["http:", "https:", "file:"].includes(parsed.protocol) ? url : "";
    } catch {
      return "";
    }
  }

  function setText(selector, value) {
    const element = document.querySelector(selector);
    if (element && value !== undefined && value !== null) element.textContent = value;
  }

  function applySiteConfig(site = {}) {
    setText("#site-eyebrow", site.eyebrow);
    setText("#site-headline", site.headline);
    setText("#site-highlight", site.highlight);
    setText("#site-intro", site.intro);
    setText("#site-slogan", site.slogan);
    setText("#footer-author", site.defaultAuthor);

    document.querySelectorAll(".brand strong").forEach((element) => {
      element.textContent = site.title || "道渊";
    });
    document.querySelectorAll(".brand small").forEach((element) => {
      element.textContent = site.subtitle || "酒馆扩展集";
    });

    const aboutTitle = document.querySelector("#about-title");
    if (aboutTitle && site.aboutTitle) {
      aboutTitle.replaceChildren();
      String(site.aboutTitle)
        .split("\n")
        .forEach((line, index) => {
          if (index) aboutTitle.append(document.createElement("br"));
          aboutTitle.append(document.createTextNode(line));
        });
    }

    if (Array.isArray(site.about)) {
      setText("#about-paragraph-one", site.about[0]);
      setText("#about-paragraph-two", site.about[1]);
    }

    const title = [site.title, site.subtitle].filter(Boolean).join(" · ");
    if (title) document.title = title;
    const description = document.querySelector('meta[name="description"]');
    if (description && site.intro) description.setAttribute("content", site.intro);
  }

  function normalizeImages(extension) {
    if (!Array.isArray(extension.images)) return [];
    return extension.images
      .map((image, index) => {
        const isObject = image && typeof image === "object";
        const url = safeUrl(isObject ? image.url : image);
        if (!url) return null;
        return {
          url,
          alt: isObject && image.alt ? String(image.alt) : `${extension.name}展示图 ${index + 1}`
        };
      })
      .filter(Boolean);
  }

  function renderMedia(extension) {
    const images = normalizeImages(extension);
    const symbol = escapeHTML(String(extension.symbol || extension.name || "扩").slice(0, 1));
    const allowedThemes = ["jade", "mist", "rose", "amber", "violet", "ink"];
    const theme = allowedThemes.includes(extension.theme) ? extension.theme : "jade";

    if (!images.length) {
      return `
        <div class="card-media media-placeholder theme-${theme}" aria-label="${escapeHTML(extension.name)}暂无展示图片">
          <span class="media-symbol" aria-hidden="true">${symbol}</span>
          <span class="media-hint">暂无展示图</span>
        </div>`;
    }

    const slides = images
      .map(
        (image, index) => `
          <figure class="gallery-slide${index === 0 ? " current" : ""}" data-fallback="${symbol}" aria-hidden="${index !== 0}">
            <img src="${escapeHTML(image.url)}" alt="${escapeHTML(image.alt)}" loading="lazy" decoding="async" />
          </figure>`
      )
      .join("");

    const controls =
      images.length > 1
        ? `
          <button class="gallery-arrow gallery-prev" type="button" aria-label="上一张图片">‹</button>
          <button class="gallery-arrow gallery-next" type="button" aria-label="下一张图片">›</button>
          <div class="gallery-dots" role="group" aria-label="选择图片">
            ${images
              .map(
                (_, index) =>
                  `<button type="button" class="gallery-dot${index === 0 ? " active" : ""}" data-slide="${index}" aria-label="第 ${index + 1} 张图片" aria-pressed="${index === 0}"></button>`
              )
              .join("")}
          </div>
          <span class="gallery-count" aria-live="polite">1 / ${images.length}</span>`
        : "";

    return `
      <div class="card-media gallery theme-${theme}" data-carousel tabindex="0" aria-label="${escapeHTML(extension.name)}图片展示">
        <div class="gallery-track">${slides}</div>
        ${controls}
      </div>`;
  }

  function renderFile(file) {
    const url = safeUrl(file?.url);
    if (!url) return "";
    const type = ["worldbook", "script", "other"].includes(file.type) ? file.type : "other";
    const icon = type === "worldbook" ? "书" : type === "script" ? "令" : "件";
    const label = file.label || (type === "worldbook" ? "下载世界书" : type === "script" ? "下载助手脚本" : "下载文件");
    const note = file.note || url.split("/").pop() || "点击下载";

    return `
      <a class="file-download" href="${escapeHTML(url)}" download>
        <span class="file-icon ${type}-icon" aria-hidden="true">${icon}</span>
        <span><strong>${escapeHTML(label)}</strong><small>${escapeHTML(note)}</small></span>
        <span class="download-arrow" aria-hidden="true">↓</span>
      </a>`;
  }

  function renderCard(extension, index, defaultAuthor) {
    const files = Array.isArray(extension.files) ? extension.files.filter((file) => safeUrl(file?.url)) : [];
    const tags = Array.isArray(extension.tags) ? extension.tags.filter(Boolean) : [];
    const searchText = [
      extension.name,
      extension.category,
      extension.description,
      extension.author,
      ...tags,
      ...files.map((file) => `${file.label || ""} ${file.note || ""}`)
    ].join(" ");

    return `
      <article class="extension-card reveal" data-category="${escapeHTML(extension.category || "其他")}" data-search="${escapeHTML(searchText)}">
        ${renderMedia(extension)}
        <div class="card-content">
          <div class="card-overline">
            <p class="card-number">EXTENSION · ${String(index + 1).padStart(2, "0")}</p>
            <span class="version">v${escapeHTML(extension.version || "1.0")}</span>
          </div>
          <h3>${escapeHTML(extension.name || `未命名扩展 ${index + 1}`)}</h3>
          <p>${escapeHTML(extension.description || "暂未填写简介。")}</p>
          <div class="card-tags" aria-label="扩展标签">
            <span class="tag">${escapeHTML(extension.category || "其他")}扩展</span>
            ${tags.map((tag) => `<span class="soft-tag">${escapeHTML(tag)}</span>`).join("")}
          </div>
        </div>
        <div class="file-list" aria-label="${escapeHTML(extension.name)}下载">
          ${files.map(renderFile).join("") || '<p class="no-files">暂未配置下载文件</p>'}
        </div>
        <footer class="card-footer">
          <span>作者 · ${escapeHTML(extension.author || defaultAuthor || "未署名")}</span>
          <span>${files.length} 个文件</span>
        </footer>
      </article>`;
  }

  function renderFilters(extensions) {
    const categories = [...new Set(extensions.map((item) => item.category || "其他"))];
    filterList.innerHTML = `
      <button class="filter active" type="button" data-filter="all" aria-pressed="true">全部</button>
      ${categories
        .map(
          (category) =>
            `<button class="filter" type="button" data-filter="${escapeHTML(category)}" aria-pressed="false">${escapeHTML(category)}</button>`
        )
        .join("")}`;

    filterList.querySelectorAll(".filter").forEach((button) => {
      button.addEventListener("click", () => {
        activeFilter = button.dataset.filter;
        filterList.querySelectorAll(".filter").forEach((item) => {
          const isActive = item === button;
          item.classList.toggle("active", isActive);
          item.setAttribute("aria-pressed", String(isActive));
        });
        updateCatalog();
      });
    });
  }

  function updateCatalog() {
    const query = normalize(searchInput?.value);
    const cards = [...grid.querySelectorAll(".extension-card")];
    let visibleCount = 0;

    cards.forEach((card) => {
      const searchableText = normalize(`${card.dataset.search} ${card.textContent}`);
      const matchesSearch = !query || searchableText.includes(query);
      const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
      const visible = matchesSearch && matchesFilter;
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    emptyState.hidden = visibleCount !== 0;
  }

  function setupCarousels() {
    grid.querySelectorAll("[data-carousel]").forEach((carousel) => {
      const track = carousel.querySelector(".gallery-track");
      const slides = [...carousel.querySelectorAll(".gallery-slide")];
      const dots = [...carousel.querySelectorAll(".gallery-dot")];
      const count = carousel.querySelector(".gallery-count");
      let current = 0;
      let touchStartX = 0;

      slides.forEach((slide) => {
        const image = slide.querySelector("img");
        image?.addEventListener("error", () => slide.classList.add("broken"));
      });

      const goTo = (nextIndex) => {
        current = (nextIndex + slides.length) % slides.length;
        track.style.transform = `translate3d(-${current * 100}%, 0, 0)`;
        slides.forEach((slide, index) => {
          const active = index === current;
          slide.classList.toggle("current", active);
          slide.setAttribute("aria-hidden", String(!active));
        });
        dots.forEach((dot, index) => {
          const active = index === current;
          dot.classList.toggle("active", active);
          dot.setAttribute("aria-pressed", String(active));
        });
        if (count) count.textContent = `${current + 1} / ${slides.length}`;
      };

      carousel.querySelector(".gallery-prev")?.addEventListener("click", () => goTo(current - 1));
      carousel.querySelector(".gallery-next")?.addEventListener("click", () => goTo(current + 1));
      dots.forEach((dot) => dot.addEventListener("click", () => goTo(Number(dot.dataset.slide))));

      carousel.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goTo(current - 1);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          goTo(current + 1);
        }
      });

      carousel.addEventListener("touchstart", (event) => {
        touchStartX = event.changedTouches[0].clientX;
      }, { passive: true });
      carousel.addEventListener("touchend", (event) => {
        const distance = event.changedTouches[0].clientX - touchStartX;
        if (Math.abs(distance) > 45) goTo(current + (distance < 0 ? 1 : -1));
      }, { passive: true });
    });
  }

  function setupReveal() {
    const items = document.querySelectorAll(".reveal");
    if (reducedMotion || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.08 }
    );
    items.forEach((item) => observer.observe(item));
  }

  function showConfigError(message) {
    grid.innerHTML = `
      <div class="config-error">
        <strong>配置没有读取成功</strong>
        <p>${escapeHTML(message)}</p>
        <p>请使用“配置工具.html”重新生成 extensions-config.js。</p>
      </div>`;
  }

  if (!catalog || !Array.isArray(catalog.extensions)) {
    showConfigError("没有找到有效的 EXTENSION_CATALOG 配置。");
    return;
  }

  try {
    const extensions = catalog.extensions.filter((item) => item && typeof item === "object");
    applySiteConfig(catalog.site || {});
    renderFilters(extensions);
    grid.innerHTML = extensions
      .map((extension, index) => renderCard(extension, index, catalog.site?.defaultAuthor))
      .join("");

    const fileCount = extensions.reduce(
      (total, extension) => total + (Array.isArray(extension.files) ? extension.files.filter((file) => safeUrl(file?.url)).length : 0),
      0
    );
    setText("#extension-count", extensions.length);
    setText("#file-count", fileCount);
    setText("#current-year", new Date().getFullYear());

    searchInput?.addEventListener("input", updateCatalog);
    setupCarousels();
    setupReveal();
  } catch (error) {
    showConfigError(error instanceof Error ? error.message : "未知配置错误");
  }
})();
