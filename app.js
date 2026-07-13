(() => {
  const data = window.BOTANY_DATA;
  const fields = data.meta.fields;

  const fieldConfig = [
    {
      key: "植株类型",
      hint: "例如：多年生草本、木质藤本、水生、具乳汁",
      chips: ["草本", "木本", "乔木", "灌木", "藤本", "水生", "肉质", "寄生", "具乳汁", "芳香"],
    },
    {
      key: "叶形",
      hint: "例如：单叶互生、对生、全缘、羽状脉、有托叶",
      chips: ["单叶", "复叶", "互生", "对生", "轮生", "基生", "全缘", "锯齿", "掌状脉", "羽状脉", "平行脉", "托叶", "无托叶"],
    },
    {
      key: "花序类型",
      hint: "例如：头状花序、穗状花序、肉穗花序、花单生",
      chips: ["单生", "总状花序", "穗状花序", "圆锥花序", "聚伞花序", "头状花序", "伞形花序", "肉穗花序", "佛焰苞", "小穗"],
    },
    {
      key: "花部构造",
      hint: "例如：花两性、两侧对称、雄蕊多数、子房下位",
      chips: ["花两性", "单性", "辐射对称", "两侧对称", "花被片6枚", "雄蕊多数", "子房上位", "子房下位", "四强雄蕊", "2强雄蕊", "聚药雄蕊", "唇形花冠"],
    },
    {
      key: "果实类型",
      hint: "例如：蒴果、浆果、核果、颖果、双悬果",
      chips: ["蒴果", "浆果", "核果", "瘦果", "坚果", "小坚果", "蓇葖果", "荚果", "颖果", "双悬果", "翅果"],
    },
    {
      key: "特殊特征",
      hint: "例如：托叶环痕、茎四棱、冠毛、刺座、卷须",
      chips: ["托叶环痕", "四棱形", "乳汁", "芳香油", "卷须", "佛焰苞", "冠毛", "刺座", "三棱形", "闭合叶鞘", "托叶鞘", "蝶形花冠"],
    },
  ];

  const knownTerms = [
    "一年生", "二年生", "多年生", "草本", "木本", "乔木", "灌木", "藤本", "木质藤本", "草质藤本", "水生", "湿生", "沉水",
    "浮水", "挺水", "肉质", "寄生", "半寄生", "无叶绿素", "具乳汁", "乳汁", "芳香", "有毒", "具刺", "刺",
    "单叶", "复叶", "羽状复叶", "掌状复叶", "三出复叶", "互生", "对生", "轮生", "基生", "簇生", "二列", "螺旋状",
    "全缘", "锯齿", "有齿", "浅裂", "深裂", "分裂", "线形", "披针形", "卵形", "心形", "箭形", "盾形", "掌状脉",
    "羽状脉", "平行脉", "弧形脉", "托叶", "无托叶", "托叶鞘", "叶鞘", "闭合叶鞘", "叶舌", "叶耳", "革质",
    "花单生", "单生", "总状花序", "穗状花序", "圆锥花序", "聚伞花序", "头状花序", "伞形花序", "复伞形花序",
    "肉穗花序", "葇荑花序", "小穗", "佛焰苞", "总苞", "花葶", "腋生", "顶生", "与叶对生",
    "花两性", "两性", "单性", "雌雄异株", "雌雄同株", "辐射对称", "两侧对称", "无花被", "花被片", "萼片", "花瓣",
    "合瓣", "离生", "雄蕊多数", "雄蕊3枚", "雄蕊4枚", "雄蕊5枚", "雄蕊6枚", "雄蕊10枚", "四强雄蕊", "2强雄蕊",
    "二体雄蕊", "聚药雄蕊", "合蕊柱", "心皮多数", "心皮离生", "心皮合生", "子房上位", "子房下位", "半下位",
    "侧膜胎座", "中轴胎座", "基底胎座", "唇形花冠", "蝶形花冠", "十字形", "花粉块", "冠毛",
    "蒴果", "浆果", "核果", "瘦果", "坚果", "小坚果", "蓇葖果", "聚合蓇葖果", "聚合瘦果", "聚合坚果", "聚花果",
    "荚果", "颖果", "双悬果", "长角果", "短角果", "翅果", "胞果", "分果", "柑果", "梨果", "聚合浆果",
    "托叶环痕", "茎四棱", "四棱形", "卷须", "叶柄卷须", "刺座", "气生根", "支柱根", "假鳞茎", "根状茎", "鳞茎",
    "块茎", "块根", "油腺点", "透明腺点", "辛辣气味", "腐臭气味", "芳香油", "生物碱", "草酸钙针晶", "假种皮",
    "三棱形", "扁平", "宿存", "药用", "观赏", "食虫", "捕虫器", "瓶状", "肉质茎",
    ...fieldConfig.flatMap((field) => field.chips),
    ...data.families.flatMap((family) => [family.nameCn, family.nameLatin, family.orderCn, family.orderLatin, family.section, family.clade].filter(Boolean)),
  ]
    .map(normalize)
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  const state = {
    global: "",
    traits: Object.fromEntries(fields.map((field) => [field, ""])),
    section: "all",
    order: "all",
    hitsOnly: true,
    selectedId: data.families[0]?.id || null,
    latestScores: [],
    updateTick: 0,
  };

  const els = {
    familyCount: document.querySelector("#family-count"),
    orderCount: document.querySelector("#order-count"),
    globalQuery: document.querySelector("#global-query"),
    sectionFilter: document.querySelector("#section-filter"),
    orderFilter: document.querySelector("#order-filter"),
    hitsOnly: document.querySelector("#hits-only"),
    traitFields: document.querySelector("#trait-fields"),
    resultSummary: document.querySelector("#result-summary"),
    resultList: document.querySelector("#result-list"),
    detail: document.querySelector("#family-detail"),
    backdrop: document.querySelector("#living-backdrop"),
    taxonomyRibbon: document.querySelector("#taxonomy-ribbon"),
    sampleMagnolia: document.querySelector("#sample-magnolia"),
    sampleLamiaceae: document.querySelector("#sample-lamiaceae"),
    resetAll: document.querySelector("#reset-all"),
  };

  function init() {
    els.familyCount.textContent = String(data.meta.familyCount);
    els.orderCount.textContent = String(data.orders.length);
    renderTraitFields();
    renderFilters();
    renderTaxonomyRibbon();
    bindEvents();
    initLivingBackdrop();
    update();
  }

  function renderTraitFields() {
    els.traitFields.innerHTML = fieldConfig
      .map((config, index) => {
        const fieldId = `field-${index}`;
        const chips = config.chips
          .map((chip) => `<button class="chip" type="button" data-field="${escapeAttr(config.key)}" data-chip="${escapeAttr(chip)}">${escapeHtml(chip)}</button>`)
          .join("");

        return `
          <section class="trait-field">
            <label for="${fieldId}">
              <span class="field-title">
                <span>${index + 1}. ${escapeHtml(config.key)}</span>
                <span class="field-index">F-${String(index + 1).padStart(2, "0")}</span>
              </span>
              <textarea id="${fieldId}" data-trait="${escapeAttr(config.key)}" placeholder="${escapeAttr(config.hint)}"></textarea>
            </label>
            <div class="chip-row" aria-label="${escapeAttr(config.key)}常用词">
              ${chips}
            </div>
          </section>
        `;
      })
      .join("");
  }

  function renderFilters() {
    els.sectionFilter.insertAdjacentHTML(
      "beforeend",
      data.sections
        .map((section) => `<option value="${escapeAttr(section)}">${escapeHtml(section)}</option>`)
        .join(""),
    );
    renderOrderOptions();
  }

  function renderOrderOptions() {
    const orders = data.orders.filter((order) => state.section === "all" || order.section === state.section);
    els.orderFilter.innerHTML = `<option value="all">全部目</option>${orders
      .map((order) => {
        const value = `${order.nameCn}|${order.nameLatin}`;
        return `<option value="${escapeAttr(value)}">${escapeHtml(order.nameCn)} · ${escapeHtml(order.nameLatin)} (${order.count})</option>`;
      })
      .join("")}`;
    if (![...els.orderFilter.options].some((option) => option.value === state.order)) {
      state.order = "all";
    }
    els.orderFilter.value = state.order;
  }

  function renderTaxonomyRibbon() {
    const total = data.families.length;
    const palette = [
      "oklch(0.35 0.085 145)",
      "oklch(0.45 0.105 140)",
      "oklch(0.57 0.115 116)",
      "oklch(0.42 0.086 198)",
      "oklch(0.52 0.108 65)",
    ];

    els.taxonomyRibbon.innerHTML = data.sections
      .map((section, index) => {
        const count = data.families.filter((family) => family.section === section).length;
        const percent = Math.max(3, (count / total) * 100);
        const wide = percent >= 12;
        return `
          <button
            class="ribbon-segment"
            type="button"
            data-section="${escapeAttr(section)}"
            data-wide="${wide}"
            aria-label="${escapeAttr(`筛选 ${section}，${count} 科`)}"
            aria-pressed="false"
            style="flex-basis:${percent.toFixed(2)}%; background:${palette[index % palette.length]}"
            title="${escapeAttr(`${section}：${count} 科`)}"
          >
            <span>${escapeHtml(section)}<br>${count} 科</span>
          </button>
        `;
      })
      .join("");
  }

  function bindEvents() {
    els.globalQuery.addEventListener("input", (event) => {
      state.global = event.target.value;
      update();
    });

    els.sectionFilter.addEventListener("change", (event) => {
      state.section = event.target.value;
      renderOrderOptions();
      update();
    });

    els.orderFilter.addEventListener("change", (event) => {
      state.order = event.target.value;
      update();
    });

    els.hitsOnly.addEventListener("change", (event) => {
      state.hitsOnly = event.target.checked;
      update();
    });

    document.querySelector(".site-header")?.addEventListener("pointermove", (event) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const target = event.currentTarget;
      const rect = target.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width - 0.5).toFixed(3);
      const y = ((event.clientY - rect.top) / rect.height - 0.5).toFixed(3);
      target.style.setProperty("--mx", x);
      target.style.setProperty("--my", y);
    });

    els.traitFields.addEventListener("input", (event) => {
      const trait = event.target.dataset.trait;
      if (!trait) return;
      state.traits[trait] = event.target.value;
      update();
    });

    els.traitFields.addEventListener("click", (event) => {
      const chip = event.target.closest("[data-chip]");
      if (!chip) return;
      flashPress(chip);
      const field = chip.dataset.field;
      const value = chip.dataset.chip;
      appendTrait(field, value);
    });

    els.resultList.addEventListener("click", (event) => {
      const item = event.target.closest("[data-family-id]");
      if (!item) return;
      state.selectedId = item.dataset.familyId;
      state.updateTick += 1;
      renderResults();
      renderDetail();
    });

    els.taxonomyRibbon.addEventListener("click", (event) => {
      const segment = event.target.closest("[data-section]");
      if (!segment) return;
      state.section = state.section === segment.dataset.section ? "all" : segment.dataset.section;
      els.sectionFilter.value = state.section;
      renderOrderOptions();
      update();
    });

    els.sampleMagnolia.addEventListener("click", () => {
      flashPress(els.sampleMagnolia);
      loadSample({
        "植株类型": "常绿或落叶乔木 灌木 树皮叶和花有香气",
        "叶形": "单叶 互生 全缘 托叶大 脱落后留下托叶环痕",
        "花序类型": "花大 单生枝顶或叶腋",
        "花部构造": "花两性 花被片3数 多轮 雄蕊多数 心皮多数 螺旋排列 子房上位",
        "果实类型": "聚合蓇葖果 种子悬挂",
        "特殊特征": "托叶环痕 原始被子植物特征 花部多数 离生 螺旋排列",
      });
    });

    els.sampleLamiaceae.addEventListener("click", () => {
      flashPress(els.sampleLamiaceae);
      loadSample({
        "植株类型": "一年生或多年生草本 稀灌木 茎常四棱形 常含芳香油",
        "叶形": "单叶 对生 无托叶",
        "花序类型": "轮伞花序 聚伞花序 排成穗状 总状或圆锥状",
        "花部构造": "花两性 两侧对称 花冠合瓣 2唇形 雄蕊4枚 2强雄蕊 子房上位",
        "果实类型": "4枚小坚果",
        "特殊特征": "茎四棱 叶对生 唇形花冠 2强雄蕊 4小坚果",
      });
    });

    els.resetAll.addEventListener("click", () => {
      flashPress(els.resetAll);
      state.global = "";
      state.traits = Object.fromEntries(fields.map((field) => [field, ""]));
      state.section = "all";
      state.order = "all";
      state.hitsOnly = true;
      state.selectedId = data.families[0]?.id || null;
      syncControls();
      update();
    });
  }

  function appendTrait(field, value) {
    const textarea = document.querySelector(`[data-trait="${cssEscape(field)}"]`);
    const current = state.traits[field].trim();
    const next = current.includes(value) ? current : `${current}${current ? " " : ""}${value}`;
    state.traits[field] = next;
    textarea.value = next;
    textarea.focus();
    pulseField(textarea.closest(".trait-field"));
    update();
  }

  function loadSample(sample) {
    state.global = "";
    state.section = "all";
    state.order = "all";
    state.hitsOnly = true;
    state.traits = { ...state.traits, ...sample };
    syncControls();
    refreshTraitFieldStates();
    update();
  }

  function syncControls() {
    els.globalQuery.value = state.global;
    els.sectionFilter.value = state.section;
    renderOrderOptions();
    els.orderFilter.value = state.order;
    els.hitsOnly.checked = state.hitsOnly;
    for (const field of fields) {
      const textarea = document.querySelector(`[data-trait="${cssEscape(field)}"]`);
      if (textarea) textarea.value = state.traits[field] || "";
    }
    refreshTraitFieldStates();
  }

  function update() {
    state.updateTick += 1;
    document.body.classList.toggle("has-query", getQueryTokens().all.length > 0);
    state.latestScores = scoreFamilies();
    const visible = getVisibleScores();
    if (!visible.some((item) => item.family.id === state.selectedId)) {
      state.selectedId = visible[0]?.family.id || data.families[0]?.id || null;
    }
    updateRibbonState();
    renderResults();
    renderDetail();
  }

  function updateRibbonState() {
    els.taxonomyRibbon.querySelectorAll("[data-section]").forEach((segment) => {
      const isActive = state.section === segment.dataset.section;
      segment.classList.toggle("is-active", isActive);
      segment.setAttribute("aria-pressed", String(isActive));
    });
  }

  function scoreFamilies() {
    const tokenMap = getQueryTokens();
    const hasQuery = tokenMap.all.length > 0;

    return data.families
      .filter((family) => {
        if (state.section !== "all" && family.section !== state.section) return false;
        if (state.order !== "all" && `${family.orderCn}|${family.orderLatin}` !== state.order) return false;
        return true;
      })
      .map((family) => scoreFamily(family, tokenMap, hasQuery))
      .sort((a, b) => {
        if (hasQuery && b.score !== a.score) return b.score - a.score;
        if (hasQuery && b.directMatches !== a.directMatches) return b.directMatches - a.directMatches;
        return a.family.number - b.family.number;
      });
  }

  function getVisibleScores() {
    const hasQuery = getQueryTokens().all.length > 0;
    if (!hasQuery || !state.hitsOnly) return state.latestScores;
    return state.latestScores.filter((item) => item.score > 0);
  }

  function getQueryTokens() {
    const byField = Object.fromEntries(fields.map((field) => [field, tokenize(state.traits[field])]));
    const globalTokens = tokenize(state.global);
    const all = unique([...globalTokens, ...fields.flatMap((field) => byField[field])]);
    return { byField, globalTokens, all };
  }

  function scoreFamily(family, tokenMap, hasQuery) {
    let score = 0;
    let maxScore = 0;
    let directMatches = 0;
    const evidence = {};
    const searchText = normalize(family.searchText);

    for (const token of tokenMap.globalTokens) {
      maxScore += 8;
      if (searchText.includes(token)) {
        score += nameOrTaxonomyHit(family, token) ? 14 : 8;
        directMatches += 1;
        addEvidence(evidence, "全文", token);
      }
    }

    for (const field of fields) {
      const fieldText = normalize(family.traits[field] || "");
      for (const token of tokenMap.byField[field]) {
        maxScore += 12;
        if (fieldText.includes(token)) {
          score += 12 + Math.min(6, token.length * 0.6);
          directMatches += 1;
          addEvidence(evidence, field, token);
        } else if (searchText.includes(token)) {
          score += 4;
          addEvidence(evidence, "跨字段", token);
        }
      }
    }

    const confidence = hasQuery && maxScore > 0 ? Math.min(99, Math.round((score / maxScore) * 100)) : 0;
    return { family, score, confidence, directMatches, evidence };
  }

  function nameOrTaxonomyHit(family, token) {
    return [family.nameCn, family.nameLatin, family.orderCn, family.orderLatin, family.section, family.clade]
      .filter(Boolean)
      .some((value) => normalize(value).includes(token));
  }

  function addEvidence(evidence, field, token) {
    evidence[field] ||= new Set();
    evidence[field].add(token);
  }

  function renderResults() {
    const visible = getVisibleScores();
    const hasQuery = getQueryTokens().all.length > 0;
    const total = state.latestScores.length;

    if (!visible.length) {
      els.resultSummary.textContent = `0 / ${total} 个候选`;
      els.resultList.classList.add("is-updating");
      els.resultList.innerHTML = `
        <div class="no-results">
          <strong>没有明确命中。</strong>
          <p>可尝试缩短关键词，例如把“叶子对生且茎四棱形”拆成“对生 四棱形”。</p>
        </div>
      `;
      window.setTimeout(() => els.resultList.classList.remove("is-updating"), 280);
      return;
    }

    els.resultSummary.textContent = hasQuery
      ? `${visible.length} / ${total} 个候选 · 按证据排序`
      : `${visible.length} 个科 · 按文章顺序浏览`;

    els.resultList.classList.add("is-updating");
    els.resultList.innerHTML = visible
      .map((item, index) => renderResultItem(item, hasQuery, index))
      .join("");
    window.setTimeout(() => els.resultList.classList.remove("is-updating"), 280);
  }

  function renderResultItem(item, hasQuery, index) {
    const family = item.family;
    const active = family.id === state.selectedId ? " is-active" : "";
    const evidenceTags = flattenEvidence(item.evidence)
      .slice(0, 4)
      .map((entry, tagIndex) => `<span class="evidence-tag" style="--tag-i:${tagIndex}">${escapeHtml(entry.field)} · ${escapeHtml(entry.token)}</span>`)
      .join("");
    const clade = family.clade ? ` · ${family.clade}` : "";
    const score = hasQuery
      ? `<span class="score-pill">${item.confidence}%</span>`
      : `<span class="score-pill browse-pill">NO.${family.number}</span>`;

    return `
      <button
        class="result-item${active}"
        type="button"
        data-family-id="${escapeAttr(family.id)}"
        style="--i:${Math.min(index, 12)}; --row-delay:${Math.min(index, 12) * 26}ms"
        aria-pressed="${family.id === state.selectedId}"
        aria-label="${escapeAttr(`${family.nameCn}，${hasQuery ? `匹配度 ${item.confidence}%` : `第 ${family.number} 号条目`}`)}"
      >
        <span class="result-topline">
          <span class="result-name">
            <strong>${escapeHtml(family.nameCn)}</strong>
            <span class="latin">${escapeHtml(family.nameLatin)}</span>
          </span>
          ${score}
        </span>
        <span class="result-meta">${escapeHtml(family.section)}${escapeHtml(clade)} · ${escapeHtml(family.orderCn)}</span>
        <span class="evidence-line">${evidenceTags || "原文条目浏览"}</span>
      </button>
    `;
  }

  function renderDetail() {
    const selected = state.latestScores.find((item) => item.family.id === state.selectedId)
      || state.latestScores[0]
      || { family: data.families[0], confidence: 0, evidence: {} };
    const family = selected.family;
    if (!family) return;

    const tokenMap = getQueryTokens();
    const activeTokens = tokenMap.all;
    const clade = family.clade ? ` · ${family.clade}` : "";
    const confidenceText = tokenMap.all.length ? `${selected.confidence}%` : "浏览";
    const hue = 118 + (family.number % 8) * 14;
    const platePosition = `${32 + (family.number % 5) * 9}% ${8 + (family.number % 7) * 4}%`;

    els.detail.classList.add("is-changing");
    els.detail.innerHTML = `
      <div class="detail-sheet" style="--specimen-hue:${hue}; --plate-position:${platePosition}">
        <div class="detail-visual" aria-hidden="true">
          <img src="./assets/detail-plate.svg" alt="" />
        </div>
        <header class="specimen-head">
          <div>
            <p class="specimen-number">SPECIMEN NO. ${String(family.number).padStart(3, "0")}</p>
            <h2 id="detail-title">${escapeHtml(family.nameCn)}</h2>
            <p class="latin">${escapeHtml(family.nameLatin)}</p>
            <p class="taxonomy-line">${escapeHtml(family.section)}${escapeHtml(clade)} · ${escapeHtml(family.orderCn)} ${escapeHtml(family.orderLatin)}</p>
          </div>
          <div class="confidence-block" aria-label="匹配度">
            <span class="confidence-value">${escapeHtml(confidenceText)}</span>
            <span class="confidence-caption">${tokenMap.all.length ? "匹配度" : "资料模式"}</span>
          </div>
        </header>

        <section class="trait-grid" aria-label="原文分类特征">
          ${fields
            .map((field, index) => renderTraitCard(field, family.traits[field], activeTokens, index))
            .join("")}
        </section>

        <div class="detail-actions">
          <button class="small-button" type="button" data-copy-summary>复制判别摘要</button>
          <button class="small-button" type="button" data-focus-result>定位候选</button>
        </div>
      </div>
    `;
    window.setTimeout(() => els.detail.classList.remove("is-changing"), 540);

    els.detail.querySelector("[data-copy-summary]").addEventListener("click", () => copySummary(selected));
    els.detail.querySelector("[data-focus-result]").addEventListener("click", () => {
      const item = els.resultList.querySelector(`[data-family-id="${cssEscape(family.id)}"]`);
      item?.scrollIntoView({ block: "center", behavior: "smooth" });
      item?.focus();
    });
  }

  function renderTraitCard(field, text, activeTokens, index) {
    const body = text
      ? highlightText(text, activeTokens)
      : `<span class="missing-text">原文未列出。</span>`;

    return `
      <section class="trait-card" style="--trait-i:${index}">
        <h3>
          <span>${index + 1}. ${escapeHtml(field)}</span>
          <span class="field-index">T-${String(index + 1).padStart(2, "0")}</span>
        </h3>
        <p>${body}</p>
      </section>
    `;
  }

  function copySummary(item) {
    const family = item.family;
    const evidence = flattenEvidence(item.evidence)
      .map((entry) => `${entry.field}:${entry.token}`)
      .join("；") || "无输入证据";
    const summary = [
      `${family.nameCn} ${family.nameLatin}`,
      `${family.section}${family.clade ? ` · ${family.clade}` : ""} · ${family.orderCn} ${family.orderLatin}`,
      `匹配度：${item.confidence || 0}%`,
      `证据：${evidence}`,
    ].join("\n");

    const button = els.detail.querySelector("[data-copy-summary]");
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(summary).then(() => {
        confirmAction(button, "已复制");
        showToast("判别摘要已复制");
      }).catch(() => fallbackCopy(summary, button));
    } else {
      fallbackCopy(summary, button);
    }
  }

  function fallbackCopy(text, button) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.append(textarea);
    textarea.select();
    document.execCommand("copy");
    textarea.remove();
    confirmAction(button, "已复制");
    showToast("判别摘要已复制");
  }

  function flashPress(element) {
    if (!element) return;
    element.classList.remove("is-pressing");
    void element.offsetWidth;
    element.classList.add("is-pressing");
    window.setTimeout(() => element.classList.remove("is-pressing"), 430);
  }

  function pulseField(fieldElement) {
    if (!fieldElement) return;
    fieldElement.classList.remove("is-pulsing");
    void fieldElement.offsetWidth;
    fieldElement.classList.add("is-pulsing");
    window.setTimeout(() => fieldElement.classList.remove("is-pulsing"), 340);
    refreshTraitFieldStates();
  }

  function refreshTraitFieldStates() {
    els.traitFields.querySelectorAll(".trait-field").forEach((fieldElement) => {
      const textarea = fieldElement.querySelector("[data-trait]");
      fieldElement.classList.toggle("has-value", Boolean(textarea?.value.trim()));
    });
  }

  function confirmAction(button, label) {
    if (!button) return;
    const original = button.textContent;
    button.textContent = label;
    button.classList.add("is-success");
    window.setTimeout(() => {
      button.textContent = original;
      button.classList.remove("is-success");
    }, 1150);
  }

  function showToast(message) {
    let toast = document.querySelector(".toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "toast";
      toast.setAttribute("role", "status");
      document.body.append(toast);
    }
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(() => toast.classList.remove("is-visible"), 1800);
  }

  function initLivingBackdrop() {
    const canvas = els.backdrop;
    if (!canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const context = canvas.getContext("2d");
    const particles = Array.from({ length: 34 }, (_, index) => ({
      x: (index * 97) % 1000,
      y: (index * 211) % 700,
      length: 36 + (index % 7) * 18,
      speed: 0.12 + (index % 5) * 0.035,
      drift: 0.4 + (index % 6) * 0.08,
      alpha: 0.12 + (index % 4) * 0.04,
    }));

    let width = 0;
    let height = 0;
    let raf = 0;

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function drawLeaf(x, y, length, angle, alpha) {
      context.save();
      context.translate(x, y);
      context.rotate(angle);
      context.strokeStyle = `rgba(217, 188, 116, ${alpha})`;
      context.fillStyle = `rgba(93, 126, 83, ${alpha * 0.45})`;
      context.lineWidth = 1.2;
      context.beginPath();
      context.moveTo(0, 0);
      context.bezierCurveTo(length * 0.28, -length * 0.22, length * 0.72, -length * 0.2, length, 0);
      context.bezierCurveTo(length * 0.72, length * 0.2, length * 0.28, length * 0.22, 0, 0);
      context.fill();
      context.stroke();
      context.beginPath();
      context.moveTo(length * 0.08, 0);
      context.lineTo(length * 0.92, 0);
      context.stroke();
      context.restore();
    }

    function tick(time) {
      context.clearRect(0, 0, width, height);
      particles.forEach((particle, index) => {
        const x = (particle.x + time * particle.speed) % (width + 220) - 110;
        const y = (particle.y + Math.sin(time * 0.00035 + index) * particle.drift * 24) % (height + 120) - 60;
        const angle = Math.sin(time * 0.00022 + index * 0.7) * 0.45;
        drawLeaf(x, y, particle.length, angle, particle.alpha);
      });
      raf = window.requestAnimationFrame(tick);
    }

    resize();
    window.addEventListener("resize", resize, { passive: true });
    raf = window.requestAnimationFrame(tick);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.cancelAnimationFrame(raf);
        return;
      }
      if (!reducedMotion.matches) {
        raf = window.requestAnimationFrame(tick);
      }
    });

    reducedMotion.addEventListener?.("change", (event) => {
      if (event.matches) {
        window.cancelAnimationFrame(raf);
        context.clearRect(0, 0, width, height);
      } else {
        resize();
        raf = window.requestAnimationFrame(tick);
      }
    });
  }

  function flattenEvidence(evidence) {
    return Object.entries(evidence).flatMap(([field, tokens]) => [...tokens].map((token) => ({ field, token })));
  }

  function tokenize(value) {
    const source = normalize(value);
    if (!source) return [];

    const tokens = new Set();
    const fragments = source
      .split(/[\s,，、。；;：:|/]+/u)
      .map((part) => part.trim())
      .filter(Boolean);

    for (const fragment of fragments) {
      for (const term of knownTerms) {
        if (term.length >= 2 && fragment.includes(term)) {
          tokens.add(term);
        }
      }
      if (fragment.length >= 2 && fragment.length <= 18) {
        tokens.add(fragment);
      }
    }

    return unique([...tokens]).sort((a, b) => b.length - a.length);
  }

  function highlightText(text, tokens) {
    if (!tokens.length) return escapeHtml(text);
    const escaped = escapeHtml(text);
    const safeTokens = tokens
      .filter((token) => token.length >= 2)
      .sort((a, b) => b.length - a.length)
      .map(escapeRegExp);
    if (!safeTokens.length) return escaped;

    const pattern = new RegExp(`(${safeTokens.join("|")})`, "gi");
    return escaped.replace(pattern, "<mark>$1</mark>");
  }

  function normalize(value) {
    return String(value || "")
      .toLowerCase()
      .replace(/[()（）［］\[\]【】「」『』]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function unique(values) {
    return [...new Set(values.filter(Boolean))];
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function escapeRegExp(value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function cssEscape(value) {
    if (window.CSS?.escape) return CSS.escape(value);
    return String(value).replace(/["\\]/g, "\\$&");
  }

  init();
})();
