codexPlus.extension(ctx => {
  const id = 'project-tints';
  const row = '[data-app-action-sidebar-project-row][data-app-action-sidebar-project-id]';
  const group = '[data-sidebar-project-container-id]:not([data-sidebar-project-drop-zone])';
  const palette = {
    雾蓝:'#70acfa', 琥珀:'#ecad56', 松绿:'#51cfab', 烟紫:'#b499fa',
    陶红:'#ee8670', 湖青:'#53c6e0', 玫瑰:'#e581ad', 橄榄:'#b2ca68'
  };
  function defaultTint(name) {
    if (/科研|三代|测序|长读长|实验|单细胞|基因|组学|转录|胎脑|胶质瘤|猕猴|GBM|seq|RNA|DNA|Hi-C/i.test(name)) return palette.雾蓝;
    if (/学习|课程|读书|笔记/.test(name)) return palette.烟紫;
    if (/摄影|照片|修图|视频|影像/.test(name)) return palette.琥珀;
    if (/娱乐|购物|游戏|杂项/.test(name)) return palette.玫瑰;
    if (/运维|服务器|维护|网络/.test(name)) return palette.湖青;
    if (/coding|编程|开发|工具|脚本|拓展|自动化/i.test(name)) return palette.松绿;
    if (/总览|文书|行政|办公|管理/.test(name)) return palette.橄榄;
    if (/合唱|音乐|声乐/.test(name)) return palette.陶红;
    return null;
  }
  function tint(header) {
    const key = header.dataset.appActionSidebarProjectId;
    return saved.has(key) ? saved.get(key) : defaultTint(header.dataset.appActionSidebarProjectLabel || '');
  }
  const saved = new Map(ctx.storage.get('projects', []));
  function element(tag) {
    const node = document.createElement(tag);
    node.dataset.codexPlusExt = id;
    return node;
  }
  const style = element('style');
  style.id = 'codex-plus-ext-project-tints-style';
  const panel = element('div');
  panel.id = 'project-tints-picker';
  panel.popover = 'auto';
  const css = `
    ${group}[data-project-tint] {
      border-radius:10px;
      background-color:color-mix(in srgb,var(--project-tint) 5%,transparent);
      box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--project-tint) 24%,transparent);
    }
    #project-tints-picker {
      position:fixed; inset:auto; margin:0; padding:12px; border-radius:14px;
      background:var(--codex-plus-bg-elevated,#272727); color:var(--codex-plus-text,#eee);
      border:1px solid var(--codex-plus-border,#444); box-shadow:0 8px 28px #0005;
      font-size:13px; width:232px;
    }
    #project-tints-picker button {cursor:pointer;border-radius:7px;padding:5px}
    #project-tints-picker button:hover {outline:1px solid currentColor}
    #project-tints-picker input {width:30px;height:25px;cursor:pointer}
  `;
  function paint() {
    const rules = new Set();
    for (const header of document.querySelectorAll(row)) {
      const box = header.closest(group);
      if (!box) continue;
      const color = tint(header);
      if (!color) {
        box.removeAttribute('data-project-tint');
        continue;
      }
      if (box.dataset.projectTint !== color) box.dataset.projectTint = color;
      rules.add('[data-project-tint="' + color + '"]{--project-tint:' + color + '}');
    }
    const next = css + [...rules].join('\n');
    if (style.textContent !== next) style.textContent = next;
  }
  function open(header) {
    const key = header.dataset.appActionSidebarProjectId;
    function choose(color) {
      if (color === undefined) saved.delete(key);
      else saved.set(key, color);
      ctx.storage.set('projects', [...saved]);
      paint();
      panel.hidePopover();
    }
    const title = element('strong');
    title.textContent = header.getAttribute('aria-label');
    const grid = element('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0';
    for (const [name, color] of Object.entries(palette)) {
      const button = element('button');
      button.textContent = name;
      button.style.background = color + '44';
      button.style.border = '1px solid ' + (tint(header) === color ? color : 'transparent');
      button.onclick = () => choose(color);
      grid.append(button);
    }
    const footer = element('div');
    footer.style.cssText = 'display:flex;align-items:center;gap:6px';
    const label = element('label');
    label.style.cssText = 'display:flex;align-items:center;gap:6px;margin-right:auto';
    const input = element('input');
    input.type = 'color';
    input.value = tint(header) || palette.雾蓝;
    input.onchange = () => choose(input.value);
    label.append(input,'自定义');
    const clear = element('button');
    clear.textContent = '无底色';
    clear.onclick = () => choose(null);
    const auto = element('button');
    auto.textContent = '自动';
    auto.onclick = () => choose(undefined);
    footer.append(label,auto,clear);
    panel.replaceChildren(title,grid,footer);
    panel.showPopover();
    const rect = header.getBoundingClientRect();
    panel.style.left = Math.max(6,Math.min(rect.left+12,innerWidth-panel.offsetWidth-6))+'px';
    panel.style.top = Math.max(6,Math.min(rect.bottom,innerHeight-panel.offsetHeight-6))+'px';
  }
  ctx.effect(() => {
    document.head.append(style);
    document.body.append(panel);
    paint();
    return () => {
      style.remove();
      panel.remove();
      document.querySelectorAll('[data-project-tint]').forEach(box => box.removeAttribute('data-project-tint'));
    };
  });
  ctx.onScan(paint);
  ctx.listen(document,'click',event => {
    if (!event.altKey) return;
    const header = event.target.closest(row);
    if (!header) return;
    event.preventDefault();
    event.stopPropagation();
    open(header);
  },true);
});