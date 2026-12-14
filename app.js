(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const STORAGE_KEY = 'freecvstudio.web.v1';
  const LANGUAGE_KEY = 'bigmaccv.language';
  const PALETTES = {
    'Formal Black & White': '#111111',
    'Ocean Blue': '#326789',
    'Forest Green': '#426B52',
    'Burgundy': '#873D52',
    'Charcoal': '#374151'
  };
  const state = {
    name: '', title: '', email: '', phone: '', location: '', linkedin: '', summary: '', skills: '', certifications: '',
    template: 'Formal Black & White', layout_mode: 'Single Column', accent: '#111111', font: 'Arial', font_size: 10, margin: 15,
    experience: [blankEntry()], education: [blankEntry()], projects: [blankEntry()], awards: [blankEntry()],
    section_order: ['summary', 'experience', 'education', 'projects', 'awards', 'skills', 'certifications'], custom_styles: {}, inline_html: {}, inline_text: {}
  };
  let selectedFormatKey = null;
  let savedTextRange = null;
  let zoom = 1;
  let saveTimer = null;
  let toastTimer = null;
  let language = 'en';
  try { language = localStorage.getItem(LANGUAGE_KEY) === 'zh' ? 'zh' : 'en'; } catch (_) { /* Storage may be unavailable. */ }

  function blankEntry() { return { organisation: '', role: '', dates: '', location: '', details: '' }; }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch])); }
  function lines(value) { return String(value || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); }
  function splitSkills(value) {
    if (Array.isArray(value)) {
      return value.map(x => String(x || '').trim()).filter(Boolean);
    }

    return String(value || '')
      .split(/[,;\n]+/)
      .map(x => x.trim())
      .filter(Boolean);
  }

  const translations = {
    en: { brandSub: 'Resume builder', build: 'Build your CV', buildSub: 'Edit your details and see changes live.', design: 'Design settings', template: 'Template', layout: 'Layout', palette: 'Colour palette', customColour: 'Custom colour', font: 'Font', fontSize: 'Font size', margins: 'Page margins', personal: 'Personal', summaryTab: 'Summary', experienceTab: 'Experience', educationTab: 'Education', projectsTab: 'Projects', awardsTab: 'Awards', extrasTab: 'Skills & Certifications', fullName: 'Full name', title: 'Professional title', email: 'Email', phone: 'Phone', location: 'Location', linkedin: 'LinkedIn / Website', summaryLabel: 'Professional summary', summaryHint: 'Tip: focus on your experience, strengths and the value you bring to the role.', experienceTitle: 'Work experience', experienceHint: 'Add roles, achievements and responsibilities.', addExperience: '+ Add experience', educationTitle: 'Education', educationHint: 'Add qualifications and relevant details.', addEducation: '+ Add education', projectsTitle: 'Projects', projectsHint: 'Highlight research, projects and outcomes.', addProject: '+ Add project', awardsTitle: 'Awards', awardsHint: 'Add awards, honours and recognitions.', addAward: '+ Add award', skillsLabel: 'Skills', skillsHint: 'Separate skills with commas, semicolons or new lines.', certLabel: 'Certifications', clear: 'Clear CV', footer: 'Designed for local-first editing.', open: 'Open .fcv', save: 'Save .fcv', exportWord: 'Export Word', exportPdf: 'Export PDF', livePreview: 'LIVE PREVIEW', formatting: 'Text formatting', formattingHint: 'Select a word or letters in the CV preview to format only that text; without a selection, formatting applies to the whole block', size: 'Size (pt)', colour: 'Colour', alignment: 'Alignment', lineSpacing: 'Line spacing', reset: 'Reset', selectText: 'Click text in the preview to select it', guide: 'User guide', gotIt: 'Got it', saving: 'Saving…', saved: 'Saved locally', notSaved: 'Not saved', summaryHeading: 'Professional Summary', experienceHeading: 'Work Experience', educationHeading: 'Education', projectsHeading: 'Projects', awardsHeading: 'Awards', skillsHeading: 'Skills', certHeading: 'Certifications', emptyPreview: 'Your CV preview will appear here.', emptyPreviewSub: 'Start by entering your name and professional details.', sectionUpdated: 'Section order updated.', selectFirst: 'Click a text block in the preview first.', selectFirstReset: 'Select a text block in the preview first.', guideTitle: 'User Guide', guide1: 'The system currently includes three layouts. “Classic” is the most versatile general-purpose layout.', guide2: 'Drag the sections to change their order.', guide3: 'Thank you for your support!', close: 'Close guide', selected: 'Selected', textBlock: 'text block', default: 'Default', left: 'Left', center: 'Center', right: 'Right', justify: 'Justify', entryExperience: 'Experience', entryEducation: 'Education', entryProject: 'Project', entryAward: 'Award / Honour', remove: 'Remove', organisation: 'Company / School', role: 'Position / Degree', dates: 'Dates', entryLocation: 'Location', details: 'Responsibilities / Details', orgPlaceholder: 'Company or university', rolePlaceholder: 'Job title or degree', datesPlaceholder: 'Jan 2024 – Mar 2026', locationPlaceholder: 'City, country', detailsPlaceholder: 'Enter each responsibility or achievement on a separate line', formal: 'Formal Black & White', modern: 'Modern', classic: 'Classic', singleColumn: 'Single Column', twoColumns: 'Two Columns', ocean: 'Ocean Blue', forest: 'Forest Green', burgundy: 'Burgundy', charcoal: 'Charcoal', custom: 'Custom...' },
    zh: { brandSub: '简历制作工具', build: '制作你的简历', buildSub: '编辑个人信息，实时查看简历效果。', design: '设计设置', template: '版式', layout: '布局', palette: '配色方案', customColour: '自定义颜色', font: '字体', fontSize: '字号', margins: '页边距', personal: '个人信息', summaryTab: '个人简介', experienceTab: '工作经历', educationTab: '教育经历', projectsTab: '项目经历', awardsTab: '奖项', extrasTab: '技能与证书', fullName: '姓名', title: '职业头衔', email: '电子邮箱', phone: '电话', location: '所在地', linkedin: 'LinkedIn / 个人网站', summaryLabel: '个人简介', summaryHint: '建议突出你的经验、优势以及能为岗位带来的价值。', experienceTitle: '工作经历', experienceHint: '添加职位、工作成果和职责。', addExperience: '+ 添加工作经历', educationTitle: '教育经历', educationHint: '添加学历及相关信息。', addEducation: '+ 添加教育经历', projectsTitle: '项目经历', projectsHint: '突出研究、项目及成果。', addProject: '+ 添加项目', awardsTitle: '奖项', awardsHint: '添加奖项、荣誉和认可。', addAward: '+ 添加奖项', skillsLabel: '技能', skillsHint: '技能之间可用逗号、分号或换行分隔。', certLabel: '证书', clear: '清空简历', footer: '本地编辑，自动保存。', open: '打开 .fcv', save: '保存 .fcv', exportWord: '导出 Word', exportPdf: '导出 PDF', livePreview: '实时预览', formatting: '文本格式', formattingHint: '在简历预览中选中一个字或一段文字即可单独设置格式；未选中文字时则应用于整个文本块', size: '字号（pt）', colour: '颜色', alignment: '对齐方式', lineSpacing: '行距', reset: '重置', selectText: '点击预览中的文字以选择文本块', guide: '使用教程', gotIt: '知道了', saving: '正在保存…', saved: '已在本地保存', notSaved: '未能保存', summaryHeading: '个人简介', experienceHeading: '工作经历', educationHeading: '教育经历', projectsHeading: '项目经历', awardsHeading: '奖项', skillsHeading: '技能', certHeading: '证书', emptyPreview: '你的简历预览会显示在这里。', emptyPreviewSub: '请先填写姓名和个人信息。', sectionUpdated: '板块顺序已更新。', selectFirst: '请先点击预览中的一个文本块。', selectFirstReset: '请先选择一个文本块。', guideTitle: '使用教程', guide1: '目前系统里录入有三种版式，“Classic”是最通用的一款版式。', guide2: '拖动各板块即可实现改变板块的前后顺序。', guide3: '谢谢大家喜欢！', close: '关闭教程', selected: '已选择', textBlock: '文本块', default: '默认', left: '左对齐', center: '居中', right: '右对齐', justify: '两端对齐', entryExperience: '工作经历', entryEducation: '教育经历', entryProject: '项目', entryAward: '奖项 / 荣誉', remove: '删除', organisation: '公司 / 学校', role: '职位 / 学位', dates: '日期', entryLocation: '所在地', details: '工作职责 / 详情', orgPlaceholder: '公司或大学名称', rolePlaceholder: '职位名称或学位', datesPlaceholder: '2024年1月 – 2026年3月', locationPlaceholder: '城市，国家', detailsPlaceholder: '每行填写一项职责或成果', formal: '黑白正式版', modern: '现代版', classic: '经典版', singleColumn: '单栏', twoColumns: '双栏', ocean: '海洋蓝', forest: '森林绿', burgundy: '勃艮第红', charcoal: '炭灰色', custom: '自定义…' }
  };
  const tr = key => (translations[language] || translations.en)[key] || translations.en[key] || key;
  function showTutorial() {
    $('#tutorialTitle').textContent = tr('guideTitle');
    $('#tutorialBody').innerHTML = `<ol><li>${esc(tr('guide1'))}</li><li>${esc(tr('guide2'))}</li><li>${esc(tr('guide3'))}</li></ol><p class="tutorial-signature">— Big Mac</p>`;
    $('#tutorialDoneBtn').textContent = tr('gotIt');
    $('#closeTutorialBtn').setAttribute('aria-label', tr('close'));
    $('#tutorialOverlay').hidden = false;
  }
  function closeTutorial() { $('#tutorialOverlay').hidden = true; }
  function setLabel(controlSelector, key) {
    const control = $(controlSelector); if (!control) return;
    const label = control.closest('label'); if (!label) return;
    const textNode = [...label.childNodes].find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (textNode) textNode.textContent = tr(key) + ' ';
  }
  function applyLanguage() {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
    $('#languageBtn').textContent = language === 'en' ? '中文' : 'English';
    const simple = { '.brand small': 'brandSub', '.panel-heading h1': 'build', '.panel-heading p': 'buildSub', '.settings-card summary': 'design', '.preview-toolbar strong': 'livePreview', '#clearBtn': 'clear', '#openProjectBtn': 'open', '#saveProjectBtn': 'save', '#exportWordBtn': 'exportWord', '#exportPdfBtn': 'exportPdf', '#tutorialBtn': 'guide', '#resetFormat': 'reset', '.editor-footer span': 'footer', '#tab-experience .section-title h2': 'experienceTitle', '#tab-experience .section-title p': 'experienceHint', '#tab-awards .section-title h2': 'awardsTitle', '#tab-awards .section-title p': 'awardsHint', '#tab-education .section-title h2': 'educationTitle', '#tab-education .section-title p': 'educationHint', '#tab-projects .section-title h2': 'projectsTitle', '#tab-projects .section-title p': 'projectsHint', '#tab-summary .hint': 'summaryHint', '#tab-extras .hint': 'skillsHint', '#formatTarget': 'selectText' };
    Object.entries(simple).forEach(([sel, key]) => { const el = $(sel); if (el) el.textContent = tr(key); });
    const formatSummary = $('.format-panel summary'); if (formatSummary) { formatSummary.childNodes[0].textContent = tr('formatting') + ' '; const span = $('span', formatSummary); if (span) span.textContent = tr('formattingHint'); }
    const labelMap = { '#template': 'template', '#layoutMode': 'layout', '#palette': 'palette', '#customAccent': 'customColour', '#font': 'font', '#fontSize': 'fontSize', '#margin': 'margins', '[data-field="name"]': 'fullName', '[data-field="title"]': 'title', '[data-field="email"]': 'email', '[data-field="phone"]': 'phone', '[data-field="location"]': 'location', '[data-field="linkedin"]': 'linkedin', '[data-field="summary"]': 'summaryLabel', '[data-field="skills"]': 'skillsLabel', '[data-field="certifications"]': 'certLabel', '#formatFont': 'font', '#formatSize': 'size', '#formatColor': 'colour', '#formatAlign': 'alignment', '#formatLineHeight': 'lineSpacing' };
    Object.entries(labelMap).forEach(([sel, key]) => setLabel(sel, key));
    const tabMap = { personal: 'personal', summary: 'summaryTab', experience: 'experienceTab', education: 'educationTab', projects: 'projectsTab', awards: 'awardsTab', extras: 'extrasTab' };
    $$('.tab').forEach(el => el.textContent = tr(tabMap[el.dataset.tab]));
    const addMap = { '[data-add="experience"]': 'addExperience', '[data-add="education"]': 'addEducation', '[data-add="projects"]': 'addProject', '[data-add="awards"]': 'addAward' }; Object.entries(addMap).forEach(([sel, key]) => { const el = $(sel); if (el) el.textContent = tr(key) });
    const placeholders = language === 'zh' ? { '[data-field="name"]': '你的姓名', '[data-field="title"]': '职业头衔', '[data-field="email"]': 'name@example.com', '[data-field="phone"]': '+64 ...', '[data-field="location"]': '奥克兰，新西兰', '[data-field="linkedin"]': 'linkedin.com/in/...', '[data-field="summary"]': '填写简洁且针对目标岗位的个人简介。', '[data-field="skills"]': 'HACCP、HPLC、质量保证', '[data-field="certifications"]': '每行填写一项证书' } : { '[data-field="name"]': 'Your Name', '[data-field="title"]': 'Food Scientist', '[data-field="email"]': 'name@example.com', '[data-field="phone"]': '+64 ...', '[data-field="location"]': 'Auckland, New Zealand', '[data-field="linkedin"]': 'linkedin.com/in/...', '[data-field="summary"]': 'Write a concise, role-specific summary.', '[data-field="skills"]': 'HACCP, HPLC, Quality Assurance', '[data-field="certifications"]': 'One certification per line' };
    Object.entries(placeholders).forEach(([sel, value]) => { const el = $(sel); if (el) el.placeholder = value });
    const options = { '#formatFont': [['', 'default']], '#formatSize': [['', 'default']], '#formatAlign': [['', 'default'], ['left', 'left'], ['center', 'center'], ['right', 'right'], ['justify', 'justify']], '#formatLineHeight': [['', 'default']] };
    Object.entries(options).forEach(([sel, values]) => { const el = $(sel); if (el) values.forEach(([value, key]) => { const opt = [...el.options].find(o => o.value === value); if (opt) opt.textContent = tr(key) }) });
    const selectTranslations = {
      '#template': [['Formal Black & White', 'formal'], ['Modern', 'modern'], ['Classic', 'classic']],
      '#layoutMode': [['Single Column', 'singleColumn'], ['Two Columns', 'twoColumns']],
      '#palette': [['Formal Black & White', 'formal'], ['Ocean Blue', 'ocean'], ['Forest Green', 'forest'], ['Burgundy', 'burgundy'], ['Charcoal', 'charcoal'], ['Custom...', 'custom']]
    };
    Object.entries(selectTranslations).forEach(([sel, pairs]) => { const el = $(sel); if (el) pairs.forEach(([value, key]) => { const opt = [...el.options].find(o => o.value === value || o.textContent === value); if (opt) opt.textContent = tr(key); }); });
    ['experience', 'education', 'projects', 'awards'].forEach(kind => renderEntryEditors(kind, readEntries(kind)));
    if (!$('#tutorialOverlay').hidden) showTutorial();
    renderPreview();
  }



  function getData() {
    const data = { ...state };

    // Read all ordinary form fields, including Skills and Certifications
    $$('[data-field]').forEach(el => {
      data[el.dataset.field] = el.value;
    });

    // Read design settings
    data.template = $('#template').value;
    data.layout_mode = $('#layoutMode').value;
    data.palette = $('#palette').value;
    data.custom_accent = $('#customAccent').value;
    data.font = $('#font').value;
    data.font_size = Number($('#fontSize').value);
    data.margin = Number($('#margin').value);

    // Read other entry sections
    data.experience = readEntries('experience');
    data.education = readEntries('education');
    data.projects = readEntries('projects');
    data.awards = readEntries('awards');

    return data;
  }


  function readSkills() {
    return $$('.skill-item-input', $('#skillsList'))
      .map(input => input.value.trim())
      .filter(Boolean);
  }

  function renderSkillEditors(skills) {
    const container = $('#skillsList');
    if (!container) return;

    container.innerHTML = '';

    (Array.isArray(skills) ? skills : splitSkills(skills))
      .forEach((skill, index) => {

        const row = document.createElement('div');
        row.className = 'skill-item';

        row.innerHTML = `
        <input
          class="skill-item-input"
          type="text"
          aria-label="Skill ${index + 1}"
          value="${esc(skill)}"
          placeholder="Enter a skill"
        >
        <button
          type="button"
          class="remove-skill"
          aria-label="Remove skill"
        >×</button>
      `;

        $('.remove-skill', row).addEventListener('click', () => {
          const values = readSkills();
          values.splice(index, 1);
          renderSkillEditors(values);
          renderPreview();
        });

        $('.skill-item-input', row)
          .addEventListener('input', renderPreview);

        container.appendChild(row);
      });
  }

  function readEntries(kind) {
    return $$('.entry-card', $(`#${kind}List`)).map(card => {
      const item = {};
      $$('[data-entry-field]', card).forEach(input => { item[input.dataset.entryField] = input.value; });
      return item;
    });
  }

  function renderEntry(item, kind, index) {
    const org = String(item.organisation || '').trim();
    const role = String(item.role || '').trim();
    const dates = String(item.dates || '').trim();
    const location = String(item.location || '').trim();
    const details = lines(item.details || '');
    if (![org, role, dates, location, ...details].some(Boolean)) return '';
    let heading, subtitleParts;
    if (kind === 'education') { heading = org || role; subtitleParts = [org ? role : '', location]; }
    else { heading = role || org; subtitleParts = [role ? org : '', location]; }
    const prefix = `${kind}-${index}`;
    const subtitle = subtitleParts.filter(Boolean).map(esc).join(' · ');
    const bullets = details.length ? `<ul>${details.map((line, i) => `<li data-format-key="${prefix}-detail-${i}" data-bullet="•">${esc(line)}</li>`).join('')}</ul>` : '';
    return `<div class="entry"><div class="entry-head"><div class="entry-main"><div class="entry-title" data-format-key="${prefix}-title">${esc(heading)}</div><div class="entry-subtitle" data-format-key="${prefix}-subtitle">${subtitle}</div></div><div class="dates" data-format-key="${prefix}-dates">${esc(dates)}</div></div>${bullets}</div>`;
  }

  function section(heading, content, key) {
    if (!content || !content.trim()) return '';
    return `<section class="cv-section" data-section-key="${key}"><div class="section-drag-handle" draggable="true" title="Drag to reorder" aria-label="Drag to reorder ${esc(heading)}">⠿</div><h2 data-format-key="section-${key}-heading">${esc(heading)}</h2>${content}</section>`;
  }

  function buildResume(data) {
    const name = esc(String(data.name || '').trim() || 'Your Name');
    const title = String(data.title || '').trim() ? `<div class="job-title" data-format-key="header-title">${esc(data.title)}</div>` : '';
    const contacts = ['email', 'phone', 'location', 'linkedin'].filter(key => String(data[key] || '').trim()).map(key => esc(data[key].trim())).join(' | ');
    const contact = contacts ? `<div class="contact" data-format-key="header-contact">${contacts}</div>` : '';
    const header = `<header class="header"><h1 data-format-key="header-name">${name}</h1>${title}${contact}</header>`;
    const sections = {
      summary: section(tr('summaryHeading'), `<p data-format-key="summary-text">${esc(String(data.summary || '')).replace(/\r?\n/g, '<br>')}</p>`, 'summary'),
      experience: section(tr('experienceHeading'), (data.experience || []).map((x, i) => renderEntry(x, 'experience', i)).join(''), 'experience'),
      education: section(tr('educationHeading'), (data.education || []).map((x, i) => renderEntry(x, 'education', i)).join(''), 'education'),
      projects: section(tr('projectsHeading'), (data.projects || []).map((x, i) => renderEntry(x, 'projects', i)).join(''), 'projects'),
      awards: section(tr('awardsHeading'), (data.awards || []).map((x, i) => renderEntry(x, 'awards', i)).join(''), 'awards'),
      skills: String(data.skills || '').trim()
        ? section(
          tr('skillsHeading'),
          `<div class="skills resume-text" data-format-key="skills-text">${esc(data.skills)}</div>`,
          'skills'
        )
        : '',
      certifications: section(tr('certHeading'), lines(data.certifications).length ? `<ul>${lines(data.certifications).map((x, i) => `<li data-format-key="certification-${i}" data-bullet="•">${esc(x)}</li>`).join('')}</ul>` : '', 'certifications')
    };
    const defaultOrder = ['summary', 'experience', 'education', 'projects', 'awards', 'skills', 'certifications'];
    const requestedOrder = Array.isArray(data.section_order) ? data.section_order : defaultOrder;
    const order = [...requestedOrder.filter(key => sections[key]), ...defaultOrder.filter(key => !requestedOrder.includes(key))];
    const content = `<div class="content-grid ${data.layout_mode === 'Two Columns' ? 'two-column' : 'single-column'}">${order.map(key => sections[key]).join('')}</div>`;
    return { header, content, hasContent: Boolean(data.name || data.title || data.summary || data.email || data.phone || data.location || data.linkedin || (data.experience || []).some(hasEntry) || (data.education || []).some(hasEntry) || (data.projects || []).some(hasEntry) || (data.awards || []).some(hasEntry) || data.skills || data.certifications) };
  }
  function hasEntry(item) { return Object.values(item || {}).some(value => String(value || '').trim()); }


  function renderPreview() {
    const data = getData();
    const resume = buildResume(data);
    const page = $('#cvPage');
    const stage = $('#previewStage');

    function setPageStyle(sheet) {
      sheet.style.setProperty('--accent', data.accent || '#111111');
      sheet.style.setProperty('--cv-font', `'${data.font || 'Arial'}'`);
      sheet.style.setProperty('--cv-size', `${Number(data.font_size) || 10}pt`);
      sheet.style.setProperty('--cv-margin', `${Number(data.margin) || 15}mm`);
      sheet.classList.toggle('template-modern', data.template === 'Modern');
      sheet.classList.toggle('template-classic', data.template === 'Classic');
    }

    setPageStyle(page);
    $$('.cv-page.extra-page', stage).forEach(el => el.remove());
    page.innerHTML = '';

    if (!resume.hasContent) {
      page.innerHTML = `<div class="empty-hint"><strong>${esc(tr('emptyPreview'))}</strong><br><br>${esc(tr('emptyPreviewSub'))}</div>`;
    } else {
      const source = document.createElement('div');
      source.innerHTML = resume.content;

      // Apply all saved formatting before measuring. Pagination must measure the
      // same typography that the user will see and print.
      $$('[data-format-key]', source).forEach(el => {
        const key = el.dataset.formatKey;
        if (state.inline_html && Object.prototype.hasOwnProperty.call(state.inline_html, key)) {
          if (String(el.textContent) === String(state.inline_text?.[key] ?? '')) {
            el.innerHTML = safeInlineHtml(state.inline_html[key]);
          } else {
            delete state.inline_html[key];
            delete state.inline_text[key];
          }
        }
        const saved = (state.custom_styles || {})[key];
        if (saved) Object.entries(saved).forEach(([property, value]) => {
          if (value !== '' && value != null) el.style[property] = value;
        });
      });

      const twoCols = data.layout_mode === 'Two Columns';
      function makeSheet(first) {
        const sheet = first ? page : document.createElement('article');
        if (!first) {
          sheet.className = 'cv-page extra-page';
          setPageStyle(sheet);
          stage.appendChild(sheet);
        }
        sheet.innerHTML = (first ? resume.header : '') + (twoCols
          ? '<div class="content-grid two-column"><div class="main-column"></div><div class="side-column"></div></div>'
          : '<div class="content-grid single-column"></div>');
        return sheet;
      }
      function getColumns(sheet) {
        return twoCols ? [$('.main-column', sheet), $('.side-column', sheet)] : [$('.content-grid', sheet)];
      }
      function getTarget(columns) {
        if (twoCols && columns[1].scrollHeight < columns[0].scrollHeight) return columns[1];
        return columns[0];
      }
      function isOverflow(sheet) {
        return sheet.scrollHeight > sheet.clientHeight + 1;
      }
      let sheet = makeSheet(true);
      let columns = getColumns(sheet);
      let target = getTarget(columns);

      function makeSection(original, continuation = false) {
        const fragment = document.createElement('section');
        fragment.className = original.className;
        fragment.style.cssText = original.style.cssText;
        if (!continuation) {
          fragment.dataset.sectionKey = original.dataset.sectionKey;
          const handle = original.querySelector('.section-drag-handle');
          const heading = original.querySelector('h2');
          if (handle) fragment.appendChild(handle.cloneNode(true));
          if (heading) fragment.appendChild(heading.cloneNode(true));
        } else {
          fragment.dataset.sectionContinuation = 'true';
        }
        return fragment;
      }

      function pageFits() {
        // The page has a fixed A4 height and overflow:hidden. scrollHeight is
        // therefore the reliable signal that content has crossed its boundary.
        return sheet.scrollHeight <= sheet.clientHeight + 1;
      }

      function sectionHasContent(sectionEl) {
        return [...sectionEl.children].some(el =>
          !el.classList.contains('section-drag-handle') && el.tagName !== 'H2'
        );
      }

      let activeOriginalSection = null;
      let currentSection = null;
      // The stack contains the source element and its live shallow clone for
      // every ancestor between the section and the node currently being laid out.
      let flowStack = [];

      function currentParent() {
        return flowStack.length ? flowStack[flowStack.length - 1].clone : currentSection;
      }

      function startContinuationPage() {
        // Remember list items that already contain text on this page. When
        // their content continues on the next page, the cloned <li> is only a
        // continuation of the same bullet and must not draw another marker.
        // Empty <li> shells are different: their first word has not started
        // yet, so remove the shell but keep the marker on the next page.
        const continuedListItems = new Set();
        for (let i = flowStack.length - 1; i >= 0; i--) {
          const item = flowStack[i];
          if (item.source.tagName === 'LI') {
            if (item.clone.textContent.trim()) {
              continuedListItems.add(item.source);
            } else {
              item.clone.remove();
            }
          }
        }

        sheet = makeSheet(false);
        columns = getColumns(sheet);
        target = getTarget(columns);
        currentSection = makeSection(activeOriginalSection, true);
        target.appendChild(currentSection);

        // Rebuild the structural path, but not its text. This lets the next
        // fragment continue inside the same entry/list/paragraph without
        // repeating section headings or already-rendered content.
        const rebuiltStack = [];
        for (const item of flowStack) {
          const parent = rebuiltStack.length ? rebuiltStack[rebuiltStack.length - 1].clone : currentSection;
          const clone = item.source.cloneNode(false);
          if (item.source.tagName === 'LI' && continuedListItems.has(item.source)) {
            clone.dataset.bulletContinuation = 'true';
          }
          parent.appendChild(clone);
          rebuiltStack.push({ source: item.source, clone });
        }
        flowStack = rebuiltStack;
      }

      function moveSectionStartToNewPage() {
        // If the section heading fits but its first complete word does not,
        // move the heading and its content together rather than stranding a
        // heading or splitting the first word across pages.
        if (currentSection) currentSection.remove();
        sheet = makeSheet(false);
        columns = getColumns(sheet);
        target = getTarget(columns);
        currentSection = makeSection(activeOriginalSection, false);
        target.appendChild(currentSection);
        const rebuiltStack = [];
        for (const item of flowStack) {
          const parent = rebuiltStack.length ? rebuiltStack[rebuiltStack.length - 1].clone : currentSection;
          const clone = item.source.cloneNode(false);
          parent.appendChild(clone);
          rebuiltStack.push({ source: item.source, clone });
        }
        flowStack = rebuiltStack;
      }

      function appendTextFlow(text) {
        if (!text) return;
        let offset = 0;
        while (offset < text.length) {
          const parent = currentParent();
          let low = 1;
          let high = text.length - offset;
          let best = 0;

          // Find the longest character prefix that keeps the current A4 page
          // within its measured height. The final cut is then moved back to a
          // whitespace boundary so ordinary words are never split.
          while (low <= high) {
            const mid = Math.floor((low + high) / 2);
            const probe = document.createTextNode(text.slice(offset, offset + mid));
            parent.appendChild(probe);
            const fits = pageFits();
            probe.remove();
            if (fits) {
              best = mid;
              low = mid + 1;
            } else {
              high = mid - 1;
            }
          }

          if (!best) {
            if (!pageFits()) {
              startContinuationPage();
              if (pageFits()) continue;
            }
            best = 1;
          }

          const remaining = text.slice(offset);
          if (best < remaining.length && !/\s/.test(remaining[best] || '')) {
            // The measured limit falls inside a word. Prefer the last complete
            // word boundary, even when that means leaving some space unused.
            const fragment = remaining.slice(0, best);
            const boundary = Math.max(
              fragment.lastIndexOf(' '),
              fragment.lastIndexOf('\n'),
              fragment.lastIndexOf('\t'),
              fragment.lastIndexOf('\r')
            );

            if (boundary > 0) {
              best = boundary + 1;
            } else {
              // The first word itself does not fit in the remaining page
              // space. Move it intact to the next page. Only exceptionally
              // long unbroken tokens may fall back to character-level splits.
              const hasEarlierContent = !!(currentSection && [...currentSection.childNodes].some(child =>
                child.nodeType === Node.TEXT_NODE
                  ? !!(child.nodeValue || '').trim()
                  : child.nodeType === Node.ELEMENT_NODE &&
                    child.tagName !== 'H2' &&
                    !child.classList.contains('section-drag-handle') &&
                    !!child.textContent.trim()
              ));
              if (hasEarlierContent) {
                startContinuationPage();
                continue;
              }
              moveSectionStartToNewPage();
              continue;
            }
          }

          currentParent().appendChild(document.createTextNode(text.slice(offset, offset + best)));
          offset += best;
          if (offset < text.length) startContinuationPage();
        }
      }

      function appendFlowNode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          appendTextFlow(node.nodeValue || '');
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;

        // Recreate the element shell on the current page. If its margins or
        // heading line do not fit, move the shell first, leaving earlier sibling
        // records untouched on the previous page.
        let clone = node.cloneNode(false);
        currentParent().appendChild(clone);
        if (!pageFits() && sectionHasContent(currentSection)) {
          clone.remove();
          startContinuationPage();
          clone = node.cloneNode(false);
          currentParent().appendChild(clone);
        }

        flowStack.push({ source: node, clone });
        for (const child of [...node.childNodes]) appendFlowNode(child);
        flowStack.pop();
      }

      const sections = $$('[data-section-key]', source);
      sections.forEach(originalSection => {
        activeOriginalSection = originalSection;
        flowStack = [];
        target = getTarget(columns);
        currentSection = makeSection(originalSection, false);
        target.appendChild(currentSection);
        // Never leave a section heading stranded at the bottom of a page.
        // If the heading itself cannot fit, move the whole section start to
        // the next sheet; subsequent continuation sheets still omit the title.
        if (!pageFits()) {
          currentSection.remove();
          sheet = makeSheet(false);
          columns = getColumns(sheet);
          target = getTarget(columns);
          currentSection = makeSection(originalSection, false);
          target.appendChild(currentSection);
        }

        const children = [...originalSection.childNodes].filter(node => {
          return !(node.nodeType === Node.ELEMENT_NODE && (
            node.classList.contains('section-drag-handle') || node.tagName === 'H2'
          ));
        });
        children.forEach(appendFlowNode);
      });
    }

    // Inline HTML was applied to the unsplit source before pagination. Do not
    // re-apply it to individual fragments, which would mistake fragments for
    // edited full text and erase saved formatting.
    applyCustomStyles();
    updateFormatSelection();
    bindSectionDragging();
    applyZoom();
    $('#fontSizeValue').textContent = `${data.font_size} pt`;
    $('#marginValue').textContent = `${data.margin} mm`;
    scheduleSave();
  }

  function applyZoom() {
    const pages = $$('.cv-page', $('#previewStage'));

    pages.forEach(page => {
      page.style.transform = `scale(${zoom})`;
      page.style.marginBottom = `${(zoom - 1) * 297}mm`;
    });

    const pageCount = Math.max(1, pages.length);

    $('#previewHint').textContent =
      `A4 · ${pageCount} ${language === 'zh'
        ? '页'
        : `page${pageCount === 1 ? '' : 's'}`
      } · ${Math.round(zoom * 100)}%`;
  }

  function safeInlineHtml(html) {
    const template = document.createElement('template');
    template.innerHTML = String(html || '');
    const allowedStyles = new Set(['font-family', 'font-size', 'color', 'font-weight', 'font-style', 'text-decoration']);
    const serialize = node => {
      if (node.nodeType === Node.TEXT_NODE) return esc(node.nodeValue);
      if (node.nodeType !== Node.ELEMENT_NODE) return '';
      const tag = node.tagName.toLowerCase();
      if (tag === 'br') return '<br>';
      const inner = [...node.childNodes].map(serialize).join('');
      if (!['span', 'b', 'strong', 'i', 'em', 'u'].includes(tag)) return inner;
      if (tag !== 'span') return `<${tag}>${inner}</${tag}>`;
      const styles = [];
      for (const prop of allowedStyles) {
        const value = node.style.getPropertyValue(prop);
        if (!value) continue;
        if (prop === 'color' && !/^#[0-9a-f]{3,8}$/i.test(value) && !/^rgb\(/i.test(value)) continue;
        if (prop === 'font-size' && !/^\d+(\.\d+)?(pt|px|em|rem|%)$/i.test(value)) continue;
        if (prop === 'font-family' && /[<>;]/.test(value)) continue;
        styles.push(`${prop}:${value}`);
      }
      return `<span${styles.length ? ` style="${esc(styles.join(';'))}"` : ''}>${inner}</span>`;
    };
    return [...template.content.childNodes].map(serialize).join('');
  }

  function applyInlineFormatting() {
    state.inline_html = state.inline_html && typeof state.inline_html === 'object' ? state.inline_html : {};
    state.inline_text = state.inline_text && typeof state.inline_text === 'object' ? state.inline_text : {};
    $$('[data-format-key]', $('#previewStage')).forEach(el => {
      const key = el.dataset.formatKey;
      if (!Object.prototype.hasOwnProperty.call(state.inline_html, key)) return;
      if (String(el.textContent) !== String(state.inline_text[key] ?? '')) {
        delete state.inline_html[key]; delete state.inline_text[key];
        return;
      }
      el.innerHTML = safeInlineHtml(state.inline_html[key]);
    });
  }

  function getUsableTextRange() {
    if (!savedTextRange || savedTextRange.collapsed || !selectedFormatKey) return null;
    const fragments = $$(`[data-format-key="${CSS.escape(selectedFormatKey)}"]`, $('#previewStage'));
    const el = fragments.find(fragment =>
      fragment.contains(savedTextRange.startContainer) &&
      fragment.contains(savedTextRange.endContainer)
    );
    if (!el) return null;
    return { el, range: savedTextRange.cloneRange() };
  }

  function saveInlineElement(el) {
    const key = el.dataset.formatKey;
    state.inline_html = state.inline_html || {};
    state.inline_text = state.inline_text || {};
    // A long text block may exist as several page fragments. Store their
    // combined HTML/text so character formatting survives the next reflow.
    const fragments = $$(`[data-format-key="${CSS.escape(key)}"]`, $('#previewStage'));
    state.inline_html[key] = fragments.map(fragment => fragment.innerHTML).join('');
    state.inline_text[key] = fragments.map(fragment => fragment.textContent).join('');
  }

  function applyInlineProperty(property, value) {
    const selection = getUsableTextRange();
    if (!selection) return false;
    const span = document.createElement('span');
    span.style[property] = value;
    const fragment = selection.range.extractContents();
    span.appendChild(fragment);
    selection.range.insertNode(span);
    saveInlineElement(selection.el);
    selectedFormatKey = selection.el.dataset.formatKey;
    savedTextRange = null;
    renderPreview();
    updateFormatSelection();
    showToast(language === 'zh' ? '已应用到选中的文字。' : 'Formatting applied to selected text.');
    return true;
  }

  function rememberTextSelection() {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return;
    const range = selection.getRangeAt(0);
    const startEl = range.startContainer.nodeType === Node.ELEMENT_NODE ? range.startContainer : range.startContainer.parentElement;
    const endEl = range.endContainer.nodeType === Node.ELEMENT_NODE ? range.endContainer : range.endContainer.parentElement;
    const startTarget = startEl && startEl.closest ? startEl.closest('[data-format-key]') : null;
    const endTarget = endEl && endEl.closest ? endEl.closest('[data-format-key]') : null;
    if (!startTarget || startTarget !== endTarget || !$('#previewStage').contains(startTarget)) return;
    selectedFormatKey = startTarget.dataset.formatKey;
    savedTextRange = range.cloneRange();
    updateFormatSelection();
    const target = $('#formatTarget');
    target.textContent = `${tr('selected')}: “${selection.toString().trim().slice(0, 38)}”`;
  }

  function getBulletStyleKey(formatKey) {
    return `${formatKey}__marker`;
  }

  function applyBulletProperty(property, value) {
    if (!selectedFormatKey) { showToast(tr('selectFirst')); return; }
    const selected = $(`[data-format-key="${CSS.escape(selectedFormatKey)}"]`, $('#previewStage'));
    if (!selected || selected.tagName !== 'LI') {
      showToast('Select a bullet-point line first.');
      return;
    }
    state.custom_styles = state.custom_styles || {};
    const key = getBulletStyleKey(selectedFormatKey);
    state.custom_styles[key] = { ...(state.custom_styles[key] || {}), [property]: value };
    renderPreview();
    updateFormatSelection();
  }

  function applyBulletStyleToAll() {
    const bullets = $$('li[data-format-key]', $('#previewStage'));
    if (!bullets.length) { showToast('There are no bullet points to update.'); return; }
    state.custom_styles = state.custom_styles || {};
    const values = {
      bulletStyle: $('#bulletStyle').value || '•',
      bulletSize: $('#bulletSize').value || '12',
      bulletColor: $('#bulletColor').value || '#222222'
    };
    bullets.forEach(item => {
      const key = getBulletStyleKey(item.dataset.formatKey);
      state.custom_styles[key] = { ...(state.custom_styles[key] || {}), ...values };
    });
    renderPreview();
    updateFormatSelection();
    showToast(`Updated ${bullets.length} bullet points.`);
  }

  function applyCustomStyles() {
    const styles = state.custom_styles || {};
    $$('[data-format-key]', $('#previewStage')).forEach(el => {
      const saved = styles[el.dataset.formatKey];
      if (saved) Object.entries(saved).forEach(([property, value]) => { if (value !== '' && value != null) el.style[property] = value; });
      if (el.tagName === 'LI') {
        const marker = styles[getBulletStyleKey(el.dataset.formatKey)] || {};
        if (marker.bulletStyle) el.dataset.bullet = marker.bulletStyle;
        if (marker.bulletColor) el.style.setProperty('--bullet-color', marker.bulletColor);
        if (marker.bulletSize) el.style.setProperty('--bullet-size', `${marker.bulletSize}pt`);
      }
    });
  }

  function updateFormatSelection() {
    $$('[data-format-key]', $('#previewStage')).forEach(el => el.classList.toggle('format-selected', el.dataset.formatKey === selectedFormatKey));
    const selected = selectedFormatKey ? $(`[data-format-key="${CSS.escape(selectedFormatKey)}"]`, $('#previewStage')) : null;
    $('#formatTarget').textContent = selected ? `${tr('selected')}: ${selected.textContent.trim().slice(0, 38) || tr('textBlock')}` : tr('selectText');
    const style = (state.custom_styles || {})[selectedFormatKey] || {};
    $('#formatFont').value = style.fontFamily || '';
    $('#formatSize').value = String(style.fontSize || '').replace(/pt$/, '');
    $('#formatColor').value = /^#[0-9a-f]{6}$/i.test(style.color || '') ? style.color : '#222222';
    $('#formatAlign').value = style.textAlign || '';
    $('#formatLineHeight').value = style.lineHeight || '';
    const isBullet = !!(selected && selected.tagName === 'LI');
    ['bulletStyle', 'bulletSize', 'bulletColor'].forEach(id => { const control = $(`#${id}`); if (control) control.disabled = !isBullet; });
    const markerStyle = isBullet ? ((state.custom_styles || {})[getBulletStyleKey(selectedFormatKey)] || {}) : {};
    $('#bulletStyle').value = markerStyle.bulletStyle || '•';
    $('#bulletSize').value = markerStyle.bulletSize || '12';
    $('#bulletColor').value = markerStyle.bulletColor || '#222222';
  }

  function applyFormatProperty(property, value) {
    if (!selectedFormatKey) { showToast(tr('selectFirst')); return; }
    if (['fontFamily', 'fontSize', 'color', 'fontWeight', 'fontStyle', 'textDecoration'].includes(property) && applyInlineProperty(property, value)) return;
    state.custom_styles = state.custom_styles || {};
    state.custom_styles[selectedFormatKey] = { ...(state.custom_styles[selectedFormatKey] || {}), [property]: value };
    renderPreview();
    updateFormatSelection();
  }

  function applyFormatControl(id, value) {
    const properties = { formatFont: 'fontFamily', formatSize: 'fontSize', formatColor: 'color', formatAlign: 'textAlign', formatLineHeight: 'lineHeight' };
    const property = properties[id]; if (!property) return;
    if (value && ['fontFamily', 'fontSize', 'color'].includes(property)) {
      const inlineValue = property === 'fontSize' ? `${value}pt` : value;
      if (applyInlineProperty(property, inlineValue)) return;
    }
    if (!value) {
      if (selectedFormatKey && state.custom_styles && state.custom_styles[selectedFormatKey]) delete state.custom_styles[selectedFormatKey][property];
      renderPreview(); updateFormatSelection(); return;
    }
    if (property === 'fontSize') value = `${value}pt`;
    if (property === 'lineHeight') value = value;
    applyFormatProperty(property, value);
  }

  function resetSelectedFormat() {
    if (!selectedFormatKey) { showToast(tr('selectFirstReset')); return; }
    if (state.custom_styles) {
      delete state.custom_styles[selectedFormatKey];
      delete state.custom_styles[getBulletStyleKey(selectedFormatKey)];
    }
    if (state.inline_html) delete state.inline_html[selectedFormatKey];
    if (state.inline_text) delete state.inline_text[selectedFormatKey];
    savedTextRange = null;
    renderPreview(); updateFormatSelection();
  }

  let draggedSectionKey = null;
  function bindSectionDragging() {
    $$('[data-section-key]', $('#previewStage')).forEach(sectionEl => {
      const dragHandle = $('.section-drag-handle', sectionEl);
      if (dragHandle) {
        dragHandle.addEventListener('dragstart', event => {
          event.stopPropagation();
          draggedSectionKey = sectionEl.dataset.sectionKey;
          sectionEl.classList.add('dragging-section');
          if (event.dataTransfer) { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', draggedSectionKey); }
        });
        dragHandle.addEventListener('dragend', event => {
          event.stopPropagation();
          sectionEl.classList.remove('dragging-section');
          $$('[data-section-key]', $('#previewStage')).forEach(el => el.classList.remove('drop-target'));
          draggedSectionKey = null;
        });
      }
      sectionEl.addEventListener('dragover', event => { event.preventDefault(); if (draggedSectionKey && draggedSectionKey !== sectionEl.dataset.sectionKey) sectionEl.classList.add('drop-target'); });
      sectionEl.addEventListener('dragleave', () => sectionEl.classList.remove('drop-target'));
      sectionEl.addEventListener('drop', event => {
        event.preventDefault(); sectionEl.classList.remove('drop-target');
        const targetKey = sectionEl.dataset.sectionKey;
        if (!draggedSectionKey || draggedSectionKey === targetKey) return;
        const order = Array.isArray(state.section_order) ? [...state.section_order] : ['summary', 'experience', 'education', 'projects', 'skills', 'certifications'];
        const from = order.indexOf(draggedSectionKey), to = order.indexOf(targetKey);
        // Repair legacy/stale order arrays before moving any section.
        if (from < 0 || to < 0) { const all = ['summary', 'experience', 'education', 'projects', 'awards', 'skills', 'certifications']; order.splice(0, order.length, ...all.filter(k => order.includes(k) || $(`[data-section-key="${k}"]`, $('#previewStage')))); }
        const repairedFrom = order.indexOf(draggedSectionKey), repairedTo = order.indexOf(targetKey);
        if (repairedFrom >= 0 && repairedTo >= 0) { order.splice(repairedFrom, 1); order.splice(repairedTo, 0, draggedSectionKey); state.section_order = order; renderPreview(); showToast(tr('sectionUpdated')); }
        draggedSectionKey = null;
      });
    });
  }

  function renderEntryEditors(kind, items) {
    const container = $(`#${kind}List`);
    container.innerHTML = '';
    (items.length ? items : [blankEntry()]).forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'entry-card';
      card.innerHTML = `<div class="entry-card-head"><strong>${tr(kind === 'experience' ? 'entryExperience' : kind === 'education' ? 'entryEducation' : kind === 'awards' ? 'entryAward' : 'entryProject')} ${index + 1}</strong><button type="button" class="remove-entry">${tr('remove')}</button></div><div class="entry-fields"><label>${tr('organisation')}<input data-entry-field="organisation" placeholder="${tr('orgPlaceholder')}" value="${esc(item.organisation)}"></label><label>${tr('role')}<input data-entry-field="role" placeholder="${tr('rolePlaceholder')}" value="${esc(item.role)}"></label><label>${tr('dates')}<input data-entry-field="dates" placeholder="${tr('datesPlaceholder')}" value="${esc(item.dates)}"></label><label>${tr('entryLocation')}<input data-entry-field="location" placeholder="${tr('locationPlaceholder')}" value="${esc(item.location)}"></label><label class="wide">${tr('details')}<textarea data-entry-field="details" rows="4" placeholder="${tr('detailsPlaceholder')}">${esc(item.details)}</textarea></label></div>`;
      $('.remove-entry', card).addEventListener('click', () => {
        const current = readEntries(kind);
        if (current.length <= 1) current[0] = blankEntry(); else current.splice(index, 1);
        renderEntryEditors(kind, current);
        renderPreview();
      });
      $$('[data-entry-field]', card).forEach(input => input.addEventListener('input', renderPreview));
      container.appendChild(card);
    });
  }

  function syncForm(data) {
    // Backward compatibility: older versions stored both categories in one `extras` field.
    if (!String(data.certifications || '').trim() && String(data.extras || '').trim()) data.certifications = data.extras;
    $$('[data-field]').forEach(el => { el.value = data[el.dataset.field] ?? ''; });
    $('#template').value = data.template || 'Formal Black & White';
    $('#layoutMode').value = data.layout_mode || 'Single Column';
    $('#font').value = data.font || 'Arial';
    $('#fontSize').value = String(data.font_size || 10);
    $('#margin').value = String(data.margin || 15);
    $('#customAccent').value = data.accent || '#111111';
    const matchingPalette = Object.keys(PALETTES).find(key => PALETTES[key].toLowerCase() === String(data.accent || '').toLowerCase());
    $('#palette').value = matchingPalette || 'Custom...';
    state.accent = data.accent || '#111111';
    state.section_order = Array.isArray(data.section_order) ? data.section_order : ['summary', 'experience', 'education', 'projects', 'awards', 'skills', 'certifications'];
    state.custom_styles = data.custom_styles && typeof data.custom_styles === 'object' ? data.custom_styles : {};
    state.inline_html = data.inline_html && typeof data.inline_html === 'object' ? data.inline_html : {};
    state.inline_text = data.inline_text && typeof data.inline_text === 'object' ? data.inline_text : {};
    savedTextRange = null;
    ['experience', 'education', 'projects', 'awards'].forEach(kind => renderEntryEditors(kind, Array.isArray(data[kind]) ? data[kind] : [blankEntry()]));
    renderPreview();
  }

  function scheduleSave() {
    $('#saveStatus').textContent = tr('saving');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(getData()));
        $('#saveStatus').textContent = tr('saved');
      } catch (error) {
        $('#saveStatus').textContent = tr('notSaved');
      }
    }, 350);
  }

  function showToast(message) {
    const toast = $('#toast');
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2800);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url; link.download = filename; document.body.appendChild(link); link.click(); link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function safeFilename(name, extension) {
    const base = String(name || 'My_CV').trim().replace(/[^\w\- ]+/g, '').replace(/\s+/g, '_') || 'My_CV';
    return `${base}.${extension}`;
  }

  function saveProject() {
    const data = getData();
    const payload = { app: 'Big Mac CV Builder', version: 1, savedAt: new Date().toISOString(), data };
    downloadBlob(new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' }), safeFilename(data.name || 'Big_Mac_CV_Builder_Project', 'fcv'));
    showToast('Project file saved. Keep the .fcv file as a backup.');
  }

  async function openProject(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const data = parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
    if (!data || typeof data !== 'object') throw new Error('This file does not contain a valid CV project.');
    syncForm({ ...state, ...data });
    showToast('Project opened successfully.');
  }

  function exportPdf() {
    renderPreview();
    window.print();
  }

  async function exportWord() {
    const lib = window.docx;
    if (!lib || !lib.Document || !lib.Packer) {
      showToast('Word export library did not load. Check your internet connection and try again.'); return;
    }
    const d = getData();
    const children = [];
    const accent = String(d.accent || '#111111').replace('#', '').toUpperCase();
    const { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer } = lib;
    const custom = d.custom_styles || {};
    const fmt = key => custom[key] || {};
    const alignment = value => ({ left: AlignmentType.LEFT, center: AlignmentType.CENTER, right: AlignmentType.RIGHT, justify: AlignmentType.JUSTIFIED })[value];
    const runOpts = (key, defaults = {}) => {
      const f = fmt(key), out = { ...defaults };
      if (f.fontFamily) out.font = f.fontFamily;
      if (f.fontSize) out.size = Math.round(parseFloat(f.fontSize) * 2) || out.size;
      if (f.color && /^#[0-9a-f]{6}$/i.test(f.color)) out.color = f.color.slice(1).toUpperCase();
      if (f.fontWeight === 'bold') out.bold = true;
      if (f.fontStyle === 'italic') out.italics = true;
      if (f.textDecoration === 'underline') out.underline = {};
      return out;
    };
    const inlineRuns = (key, fallbackText, defaults = {}) => {
      const html = d.inline_html && d.inline_html[key];
      const savedText = d.inline_text && d.inline_text[key];
      const normalize = value => String(value ?? '').replace(/\r?\n/g, '');
      if (!html || normalize(savedText) !== normalize(fallbackText)) return [new TextRun({ text: fallbackText, ...runOpts(key, defaults) })];
      const holder = document.createElement('div');
      holder.innerHTML = safeInlineHtml(html);
      const walk = (node, inherited = {}) => {
        if (node.nodeType === Node.TEXT_NODE) {
          if (!node.nodeValue) return [];
          return [new TextRun({ text: node.nodeValue, ...runOpts(key, defaults), ...inherited })];
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return [];
        const next = { ...inherited };
        const style = node.style || {};
        if (style.fontFamily) next.font = style.fontFamily.replace(/['"]/g, '');
        if (style.fontSize) next.size = Math.round(parseFloat(style.fontSize) * (style.fontSize.endsWith('pt') ? 2 : 1.5));
        if (style.color && /^#[0-9a-f]{6}$/i.test(style.color)) next.color = style.color.slice(1).toUpperCase();
        if (style.fontWeight === 'bold' || Number(style.fontWeight) >= 600 || node.tagName === 'B' || node.tagName === 'STRONG') next.bold = true;
        if (style.fontStyle === 'italic' || node.tagName === 'I' || node.tagName === 'EM') next.italics = true;
        if (style.textDecoration.includes('underline') || node.tagName === 'U') next.underline = {};
        if (node.tagName === 'BR') return [new TextRun({ text: '\n', ...runOpts(key, defaults), ...next })];
        return [...node.childNodes].flatMap(child => walk(child, next));
      };
      const runs = [...holder.childNodes].flatMap(node => walk(node));
      return runs.length ? runs : [new TextRun({ text: fallbackText, ...runOpts(key, defaults) })];
    };
    const paraOpts = (key, defaults = {}) => {
      const f = fmt(key), out = { ...defaults };
      if (alignment(f.textAlign)) out.alignment = alignment(f.textAlign);
      if (f.lineHeight) out.spacing = { ...(out.spacing || {}), line: Math.round((Number(f.lineHeight) || 1) * 240) };
      return out;
    };
    const addTextParagraph = (text, key, defaults = {}) => children.push(new Paragraph(paraOpts(key, { ...defaults, children: inlineRuns(key, text) })));
    const name = d.name.trim() || 'Your Name';
    children.push(new Paragraph(paraOpts('header-name', { text: name, heading: HeadingLevel.TITLE, alignment: d.template === 'Classic' ? AlignmentType.CENTER : AlignmentType.LEFT, children: inlineRuns('header-name', name, { bold: true, color: accent, size: 36 }) })));
    if (d.title.trim()) addTextParagraph(d.title.trim(), 'header-title');
    const contact = ['email', 'phone', 'location', 'linkedin'].filter(k => d[k].trim()).map(k => d[k].trim()).join(' | ');
    if (contact) addTextParagraph(contact, 'header-contact');
    const addHeading = (text, key) => children.push(new Paragraph(paraOpts(key, { text, heading: HeadingLevel.HEADING_1, spacing: { before: 220, after: 100 }, children: inlineRuns(key, text, { bold: true, color: accent }) })));
    const addEntries = (kind, heading, headingKey) => {
      const items = d[kind].map((item, index) => ({ item, index })).filter(x => hasEntry(x.item)); if (!items.length) return;
      addHeading(heading, headingKey);
      items.forEach(({ item, index }) => {
        const prefix = `${kind}-${index}`;
        const main = kind === 'education' ? (item.organisation.trim() || item.role.trim()) : (item.role.trim() || item.organisation.trim());
        const subtitleParts = kind === 'education' ? [item.role, item.location] : [item.organisation, item.location];
        const runs = [...inlineRuns(`${prefix}-title`, main, { bold: true })];
        if (item.dates.trim()) runs.push(...inlineRuns(`${prefix}-dates`, `    ${item.dates.trim()}`, { italics: true }));
        children.push(new Paragraph(paraOpts(`${prefix}-title`, { spacing: { before: 100, after: 30 }, children: runs })));
        const subtitle = subtitleParts.map(x => x.trim()).filter(Boolean).join(' · ');
        if (subtitle) addTextParagraph(subtitle, `${prefix}-subtitle`);
        lines(item.details).forEach((line, detailIndex) => children.push(new Paragraph(paraOpts(`${prefix}-detail-${detailIndex}`, { text: line, bullet: { indent: 360 }, spacing: { after: 40 }, children: inlineRuns(`${prefix}-detail-${detailIndex}`, line) }))));
      });
    };
    const skills = splitSkills(d.skills);
    const certifications = lines(d.certifications);
    const addSectionByKey = key => {
      if (key === 'summary' && d.summary.trim()) { addHeading(tr('summaryHeading'), 'section-summary-heading'); addTextParagraph(d.summary.trim(), 'summary-text'); }
      if (key === 'experience') addEntries('experience', tr('experienceHeading'), 'section-experience-heading');
      if (key === 'education') addEntries('education', tr('educationHeading'), 'section-education-heading');
      if (key === 'projects') addEntries('projects', tr('projectsHeading'), 'section-projects-heading');
      if (key === 'awards') addEntries('awards', tr('awardsHeading'), 'section-awards-heading');
      if (key === 'skills' && skills.length) { addHeading(tr('skillsHeading'), 'section-skills-heading'); addTextParagraph(skills.join(', '), 'skills-text'); }
      if (key === 'certifications' && certifications.length) { addHeading(tr('certHeading'), 'section-certifications-heading'); certifications.forEach((x, i) => children.push(new Paragraph(paraOpts(`certification-${i}`, { text: x, bullet: { indent: 360 }, children: inlineRuns(`certification-${i}`, x) })))); }
    };
    ([...((Array.isArray(d.section_order) ? d.section_order : [])), ...['summary', 'experience', 'education', 'projects', 'awards', 'skills', 'certifications'].filter(key => !(Array.isArray(d.section_order) ? d.section_order : []).includes(key))]).forEach(addSectionByKey);
    const marginTwips = Math.round((Number(d.margin) || 15) / 25.4 * 1440);
    const doc = new Document({ styles: { default: { document: { run: { font: d.font, size: (Number(d.font_size) || 10) * 2 } } } }, sections: [{ properties: { page: { margin: { top: marginTwips, bottom: marginTwips, left: marginTwips, right: marginTwips } } }, children }] });
    try {
      const blob = await Packer.toBlob(doc);
      downloadBlob(blob, safeFilename(d.name, 'docx'));
      showToast('Word document exported.');
    } catch (error) { console.error(error); showToast('Could not create the Word file. Please try again.'); }
  }

  function bind() {
    $$('.tab').forEach(tab => tab.addEventListener('click', () => {
      $$('.tab').forEach(x => x.classList.toggle('active', x === tab));
      $$('.form-tab').forEach(x => x.classList.toggle('active', x.id === `tab-${tab.dataset.tab}`));
    }));
    $$('[data-field]').forEach(el => el.addEventListener('input', renderPreview));
    $('#previewStage').addEventListener('click', event => {
      const target = event.target.closest('[data-format-key]');
      if (!target) return;
      selectedFormatKey = target.dataset.formatKey; updateFormatSelection();
    });
    $('#previewStage').addEventListener('mouseup', () => setTimeout(rememberTextSelection, 0));
    $('#previewStage').addEventListener('touchend', () => setTimeout(rememberTextSelection, 0));
    $('#previewStage').addEventListener('keyup', rememberTextSelection);
    ['formatFont', 'formatSize', 'formatColor', 'formatAlign', 'formatLineHeight'].forEach(id => {
      const control = $(`#${id}`); if (control) control.addEventListener('change', () => applyFormatControl(id, control.value));
    });
    $('#formatBold').addEventListener('click', () => applyFormatProperty('fontWeight', 'bold'));
    $('#formatItalic').addEventListener('click', () => applyFormatProperty('fontStyle', 'italic'));
    $('#formatUnderline').addEventListener('click', () => applyFormatProperty('textDecoration', 'underline'));
    $('#resetFormat').addEventListener('click', resetSelectedFormat);
    $('#bulletStyle').addEventListener('change', () => applyBulletProperty('bulletStyle', $('#bulletStyle').value));
    $('#bulletSize').addEventListener('change', () => applyBulletProperty('bulletSize', $('#bulletSize').value));
    $('#bulletColor').addEventListener('change', () => applyBulletProperty('bulletColor', $('#bulletColor').value));
    $('#applyBulletsAll').addEventListener('click', applyBulletStyleToAll);
    ['template', 'layoutMode', 'font', 'fontSize', 'margin', 'customAccent'].forEach(id => $(`#${id}`).addEventListener('input', renderPreview));
    $('#palette').addEventListener('change', () => {
      const choice = $('#palette').value;
      if (PALETTES[choice]) $('#customAccent').value = PALETTES[choice];
      else if (choice === 'Custom...') $('#customAccent').focus();
      renderPreview();
    });
    $$('[data-add]').forEach(button => button.addEventListener('click', () => {
      const kind = button.dataset.add; const items = readEntries(kind); items.push(blankEntry()); renderEntryEditors(kind, items); renderPreview();
    }));
    $('#saveProjectBtn').addEventListener('click', saveProject);
    $('#openProjectBtn').addEventListener('click', () => $('#projectFileInput').click());
    $('#projectFileInput').addEventListener('change', async event => {
      const file = event.target.files[0]; if (!file) return;
      try { await openProject(file); } catch (error) { showToast(`Could not open project: ${error.message}`); }
      event.target.value = '';
    });
    $('#exportPdfBtn').addEventListener('click', exportPdf);
    $('#exportWordBtn').addEventListener('click', exportWord);
    $('#zoomIn').addEventListener('click', () => { zoom = Math.min(1.2, +(zoom + .1).toFixed(2)); applyZoom(); });
    $('#zoomOut').addEventListener('click', () => { zoom = Math.max(.45, +(zoom - .1).toFixed(2)); applyZoom(); });
    $('#zoomFit').addEventListener('click', () => {
      const stage = $('#previewStage'); const available = Math.max(250, stage.clientWidth - 40); zoom = Math.min(1, available / $('#cvPage').offsetWidth); zoom = Math.max(.45, zoom); applyZoom();
    });
    $('#languageBtn').addEventListener('click', () => { language = language === 'en' ? 'zh' : 'en'; try { localStorage.setItem(LANGUAGE_KEY, language); } catch (_) { /* Storage may be unavailable. */ } applyLanguage(); });
    $('#tutorialBtn').addEventListener('click', showTutorial);
    $('#closeTutorialBtn').addEventListener('click', closeTutorial);
    $('#tutorialDoneBtn').addEventListener('click', closeTutorial);
    $('#tutorialOverlay').addEventListener('click', event => { if (event.target === $('#tutorialOverlay')) closeTutorial(); });
    document.addEventListener('keydown', event => { if (event.key === 'Escape') closeTutorial(); });
    $('#clearBtn').addEventListener('click', () => {
      if (!confirm('Clear all CV fields? This cannot be undone unless you saved a project file.')) return;
      const fresh = { ...state, experience: [blankEntry()], education: [blankEntry()], projects: [blankEntry()], awards: [blankEntry()], section_order: ['summary', 'experience', 'education', 'projects', 'awards', 'skills', 'certifications'], custom_styles: {}, inline_html: {}, inline_text: {} };
      syncForm(fresh); localStorage.removeItem(STORAGE_KEY); showToast('CV cleared.');
    });

  }

  function init() {
    bind();
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (_) { saved = null; }
    syncForm(saved && typeof saved === 'object' ? { ...state, ...saved } : state);
    applyLanguage();
    showTutorial();
    window.addEventListener('beforeunload', () => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(getData())); } catch (_) { /* Storage may be unavailable. */ }
    });
  }
  document.addEventListener('DOMContentLoaded', init);
})();
