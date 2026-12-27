'use strict';

// Ebook Studio AI Pro V2.2 — Easy 4-Step Wizard with Review-before-Save AI
// Designed to stay simple, safe, local-first, and compatible with schema v1-v9 backups.
// Never stores API keys; reuses ai-ui.js session budget and /api/generate loopback safety.

(function () {
  let wzStep = 1;
  let wzChIdx = 0;
  let wzDraftKind = ''; // 'outline' | 'chapter' | ''
  let wzPendingBookId = null;

  const isLocalAI = () =>
    ['http://127.0.0.1:8765', 'http://localhost:8765'].includes(location.origin);

  const esc = s =>
    String(s || '').replace(/[&<>"']/g, m => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));

  // Safe plain-text -> simple HTML conversion (headings, bullet lists, paragraphs).
  // AI output is NEVER interpreted as executable HTML.
  function plainToSafeHtml(text) {
    const lines = String(text || '').replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let inList = false;
    const closeList = () => { if (inList) { out.push('</ul>'); inList = false; } };
    for (const raw of lines) {
      const line = raw.trim();
      if (!line) { closeList(); continue; }
      if (line.startsWith('### ')) {
        closeList();
        out.push('<h3>' + esc(line.slice(4).trim()) + '</h3>');
      } else if (line.startsWith('## ')) {
        closeList();
        out.push('<h2>' + esc(line.slice(3).trim()) + '</h2>');
      } else if (line.startsWith('# ')) {
        closeList();
        out.push('<h2>' + esc(line.slice(2).trim()) + '</h2>');
      } else if (/^[-*•]\s+/.test(line)) {
        if (!inList) { out.push('<ul>'); inList = true; }
        out.push('<li>' + esc(line.replace(/^[-*•]\s+/, '').trim()) + '</li>');
      } else {
        closeList();
        out.push('<p>' + esc(line) + '</p>');
      }
    }
    closeList();
    return sanitize(out.join(''));
  }

  function htmlToPlain(html) {
    if (!html) return '';
    const doc = new DOMParser().parseFromString(sanitize(html), 'text/html');
    const blocks = [];
    const walk = node => {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) {
          const t = n.textContent.trim();
          if (t) blocks.push(t);
        } else if (n.nodeType === 1) {
          const tag = n.tagName;
          if (tag === 'H1' || tag === 'H2') blocks.push('## ' + n.textContent.trim());
          else if (tag === 'H3') blocks.push('### ' + n.textContent.trim());
          else if (tag === 'LI') blocks.push('- ' + n.textContent.trim());
          else if (tag === 'P' || tag === 'BLOCKQUOTE') blocks.push(n.textContent.trim());
          else walk(n);
        }
      }
    };
    walk(doc.body);
    return blocks.join('\n\n');
  }

  function wzMsg(text, isErr) {
    const elMsg = $('wz_status');
    if (!elMsg) return;
    elMsg.textContent = text || '';
    elMsg.classList.toggle('wz-err', !!isErr);
  }

  function wzUpdateAIInfo() {
    const badge = $('wz_ai_badge');
    const local = isLocalAI();
    if (badge) {
      badge.textContent = local
        ? 'Direct AI Ready (Desktop local server)'
        : 'Manual Mode (Copy-Paste · ₹0 extra · Mobile/Offline ready)';
      badge.className = 'wz-badge ' + (local ? 'wz-ready' : 'wz-manual');
    }
    for (const id of ['wz_ai_outline', 'wz_ai_draft', 'wz_ai_improve', 'wz_ai_expand']) {
      const b = $(id);
      if (b) b.disabled = !local || aiBusy;
    }
    const usage = $('wz_ai_usage');
    if (usage) {
      usage.textContent =
        `Session calls: ${aiCalls} | Estimated tracked USD: ${aiSpent.toFixed(6)}` +
        (aiUnknown ? ' | Uncertain charge — check provider billing before next API call.' : '');
    }
    if ($('wz_ai_unlock')) $('wz_ai_unlock').hidden = !aiUnknown;
  }

  function wzGetConfig(prompt) {
    const provider = $('wz_ai_provider').value;
    const model = $('wz_ai_model').value.trim();
    const ri = Number($('wz_ai_ri').value || 0);
    const ro = Number($('wz_ai_ro').value || 0);
    const budget = Number($('wz_ai_budget').value || 0);
    const max = Number($('wz_ai_max').value || 2048);
    if (!model) throw Error('Please enter an exact Model ID first (e.g. from Google AI Studio).');
    if (!Number.isFinite(ri) || ri < 0 || !Number.isFinite(ro) || ro < 0) {
      throw Error('Enter valid non-negative input/output rates (USD per 1M tokens).');
    }
    if (!Number.isFinite(budget) || budget <= 0) {
      throw Error('Enter a positive session budget (USD).');
    }
    const r = AI.request(provider, model, prompt, max);
    const e = AI.estimate(r.prompt, r.max, ri, ro);
    return { r, ri, ro, budget, e };
  }

  // Shared safe API call mirroring ai-ui.js protections (no auto-retry, rollback on 4xx, lock on uncertain 5xx/network).
  async function wzCallAI(prompt, kind) {
    if (aiBusy) return;
    let billedAttempt = false, nonBilled = false, reservedCost = 0;
    try {
      if (recoveryMode) throw Error('Exit recovery mode after exporting raw backup first.');
      if (!isLocalAI()) throw Error('Direct AI needs the Desktop local server (START_WINDOWS.bat). Use Copy prompt in Manual mode.');
      if (aiUnknown) throw Error('Previous API charge is uncertain. Check provider billing or click Unlock after billing check.');
      const { r, ri, ro, budget, e } = wzGetConfig(prompt);
      if (aiSpent + e.cost > budget) {
        throw Error(`Estimated cost ($${e.cost.toFixed(6)}) exceeds your session budget ($${budget}). Increase budget in AI Settings if desired.`);
      }
      const msg =
        `Send this ${kind} request to ${r.provider} (${r.model})?\n` +
        `Rough input ceiling: ${e.input} bytes-based units | Output cap: ${e.output}\n` +
        `Estimated max USD: $${e.cost.toFixed(6)} (actual billing may differ).\n\n` +
        `Draft will open for your review and manual edit BEFORE saving.`;
      if (!confirm(msg)) return;

      aiBusy = true;
      billedAttempt = true;
      reservedCost = e.cost;
      wzPendingBookId = active;
      wzUpdateAIInfo();
      wzMsg('Generating draft with AI… Please wait (no automatic retry).');
      aiCalls++;
      aiSpent += e.cost;
      if ($('ai_usage')) {
        $('ai_usage').textContent = `Session requests: ${aiCalls} | Estimated tracked USD: ${aiSpent.toFixed(6)}`;
      }

      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Ebook-Request': '1' },
        body: JSON.stringify(r)
      });
      let data = {};
      try { data = await res.json(); } catch {}
      if (!res.ok) {
        if ([400, 401, 403, 404, 429].includes(res.status)) {
          nonBilled = true;
          aiCalls = Math.max(0, aiCalls - 1);
          aiSpent = Math.max(0, aiSpent - reservedCost);
        }
        throw Error(data.error || `Request failed (HTTP ${res.status})`);
      }
      if (typeof data.text !== 'string' || !data.text.trim()) throw Error('AI returned an empty response.');
      if (Number.isFinite(data.input) && Number.isFinite(data.output)) {
        const actual = (data.input * ri + data.output * ro) / 1e6;
        aiSpent += actual - e.cost;
      } else {
        aiUnknown = true;
      }

      if (kind === 'outline') {
        wzDraftKind = 'outline';
        $('wz_outline_preview').value = data.text.trim();
        $('wz_outline_box').hidden = false;
        wzMsg('Outline draft ready! Review/edit lines below, then click "Apply outline & save chapters".');
      } else {
        if (active !== wzPendingBookId) {
          wzMsg('Book changed during request. Returned draft shown below — review carefully before saving.', true);
        }
        wzDraftKind = 'chapter';
        $('wz_ai_preview').value = data.text.trim();
        $('wz_review_box').hidden = false;
        wzMsg(`AI draft ready (Finish: ${data.finish || 'ok'}). Review & edit manually below, then click "Approve & Save".`);
      }
    } catch (err) {
      if (billedAttempt && !nonBilled) aiUnknown = true;
      wzMsg(err.message, true);
    } finally {
      aiBusy = false;
      wzUpdateAIInfo();
    }
  }

  function wzBuildOutlinePrompt() {
    const title = $('wz_title').value.trim() || 'Untitled Book';
    const lang = $('wz_language').value.trim() || 'Hindi + English';
    const aud = $('wz_audience').value.trim() || 'General readers';
    const obj = $('wz_objective').value.trim() || 'Create a clear, practical, saleable e-book.';
    return (
      `Act as a senior book editor. Create a clear, logical, saleable chapter outline for the following book.\n` +
      `Title: ${title}\nLanguage: ${lang}\nAudience: ${aud}\nGoal: ${obj}\n\n` +
      `Rules:\n` +
      `- Return ONLY chapter titles, one per line, NO numbering, NO bullet symbols, NO extra commentary.\n` +
      `- Aim for 8 to 14 well-structured chapters progressing from basics to practice/application.\n` +
      `- Keep language natural for ${lang} readers.`
    );
  }

  function wzBuildChapterPrompt(task) {
    const b = p();
    if (!b || !b.chapters[wzChIdx]) throw Error('Create or select a chapter first.');
    const ch = b.chapters[wzChIdx];
    const currentText = $('wz_ch_text').value.trim();
    const target = Math.max(100, Math.min(10000, Math.floor(Number($('wz_ch_target').value) || 600)));
    const taskInstructions = {
      draft: `Write a complete, engaging, original chapter (~${target} words) suitable for a saleable e-book. Use clear ## headings and bullet lists where helpful. Include practical examples, common mistakes, and a short practice section if appropriate.`,
      rewrite: `Improve clarity, flow, readability, and accuracy of the current chapter draft while keeping the core meaning and tone. Fix grammar issues. Keep it around ~${target} words.`,
      expand: `Expand the current chapter draft with richer explanations, concrete examples, and helpful tips for beginners (~${target} words). Do not invent citations or statistics.`
    };
    const prevTitles = b.chapters.slice(Math.max(0, wzChIdx - 3), wzChIdx).map(x => x.title).join(' | ');
    return (
      `Act as a professional author and editor.\n${taskInstructions[task] || taskInstructions.draft}\n\n` +
      `Book title: ${b.title}\nLanguage: ${b.language}\nAudience: ${b.audience}\nGoal: ${b.objective}\n` +
      `Current chapter: ${ch.title}\nPrevious chapters: ${prevTitles || 'None (first chapter)'}\n` +
      (task !== 'draft' ? `\nCurrent draft:\n${currentText}\n` : '') +
      `\nRules:\n- Output plain text with simple ## headings and - bullet points only (no HTML tags).\n` +
      `- Do not invent fake sources, URLs, or unverified claims.\n` +
      `- Return content ready for human review and editing.`
    );
  }

  function wzEnsureBookFromStep1() {
    const title = $('wz_title').value.trim();
    if (!title) { wzMsg('Please enter a book title first.', true); $('wz_title').focus(); return null; }
    let b = p();
    const applyFields = book => {
      book.title = title;
      book.language = $('wz_language').value.trim() || 'Hindi + English';
      book.audience = $('wz_audience').value.trim();
      book.objective = $('wz_objective').value.trim();
      book.outline = $('wz_outline').value.trim();
    };
    if (!b) {
      if (projects.length >= 1000) { wzMsg('Project limit reached.', true); return null; }
      const existing = findDuplicateTitle(title);
      if (existing) {
        if (confirm(`"${existing.title}" already exists. Open the existing book in Easy Mode?`)) {
          select(existing.id);
          return p();
        }
        return null;
      }
      b = Model.book(title, 'education');
      applyFields(b);
      projects.push(b);
      select(b.id);
      changed();
      save();
      return b;
    }
    applyFields(b);
    changed();
    library();
    return b;
  }

  function wzApplyOutlineLines(rawText) {
    const b = wzEnsureBookFromStep1();
    if (!b) return false;
    const lines = String(rawText || '')
      .split(/\r?\n/)
      .map(s => s.replace(/^\s*(?:\d+[.)]\s*|[-*•]\s*)/, '').trim())
      .filter(Boolean);
    if (!lines.length) { wzMsg('Add at least one chapter title line.', true); return false; }
    $('wz_outline').value = lines.join('\n');
    b.outline = $('wz_outline').value;
    const existingKeys = new Set(b.chapters.map(x => titleKey(x.title)));
    let added = 0;
    for (const t of lines) {
      const k = titleKey(t);
      if (!existingKeys.has(k) && b.chapters.length < 1000) {
        b.chapters.push(Model.chapter(t));
        existingKeys.add(k);
        added++;
      }
    }
    changed();
    save();
    renderChapters();
    wzMsg(`Saved! Added ${added} new chapter(s). Total chapters: ${b.chapters.length}.`);
    return true;
  }

  function wzSyncFromBook() {
    const b = p();
    if (b) {
      $('wz_title').value = b.title || '';
      $('wz_language').value = b.language || 'Hindi + English';
      $('wz_audience').value = b.audience || '';
      $('wz_objective').value = b.objective || '';
      $('wz_outline').value = b.outline || b.chapters.map(c => c.title).join('\n');

      $('wz_author').value = b.layout?.author || b.visual?.front?.author || '';
      $('wz_cv_title').value = b.visual?.front?.title || b.title || '';
      $('wz_cv_subtitle').value = b.visual?.front?.subtitle || b.layout?.subtitle || '';
      $('wz_cv_blurb').value = b.visual?.back?.blurb || '';
      $('wz_l_size').value = ['A4', 'A5', '6×9'].includes(b.layout?.size) ? b.layout.size : 'A5';
      $('wz_l_font').value = b.layout?.font || 'devanagari';
      $('wz_l_fontsize').value = b.layout?.fontSize || 12;
      $('wz_l_toc').checked = b.layout?.toc !== false;
    } else {
      $('wz_title').value = '';
      $('wz_language').value = 'Hindi + English';
      $('wz_audience').value = '';
      $('wz_objective').value = '';
      $('wz_outline').value = '';
    }
    if (wzChIdx >= (b?.chapters.length || 0)) wzChIdx = Math.max(0, (b?.chapters.length || 1) - 1);
    wzRenderChapterStep();
    wzRenderExportStep();
  }

  function wzRenderChapterStep() {
    const b = p();
    const sel = $('wz_ch_select');
    sel.replaceChildren();
    if (!b || !b.chapters.length) {
      $('wz_ch_empty').hidden = false;
      $('wz_ch_body').hidden = true;
      return;
    }
    $('wz_ch_empty').hidden = true;
    $('wz_ch_body').hidden = false;
    b.chapters.forEach((ch, i) => {
      const opt = document.createElement('option');
      opt.value = String(i);
      opt.textContent = `${i + 1}. ${ch.title} (${ch.status})`;
      sel.append(opt);
    });
    if (wzChIdx >= b.chapters.length) wzChIdx = 0;
    sel.value = String(wzChIdx);
    const ch = b.chapters[wzChIdx];
    $('wz_ch_title').textContent = `${wzChIdx + 1} / ${b.chapters.length}: ${ch.title}`;
    $('wz_ch_status').value = ch.status || 'Draft';
    $('wz_ch_target').value = ch.target || 600;
    $('wz_ch_text').value = htmlToPlain(ch.html);
    $('wz_ch_words').textContent = `Words: ${Model.words($('wz_ch_text').value)}`;
    $('wz_ch_prev').disabled = wzChIdx <= 0;
    $('wz_ch_next').disabled = wzChIdx >= b.chapters.length - 1;
    $('wz_review_box').hidden = true;
    $('wz_ai_preview').value = '';
  }

  function wzSaveCurrentChapter(newPlainText, forceStatus, checkpointLabel) {
    const b = p();
    if (!b || !b.chapters[wzChIdx]) return false;
    const ch = b.chapters[wzChIdx];
    cid = ch.id;
    if (checkpointLabel && htmlToPlain(ch.html).trim()) {
      checkpoint(checkpointLabel);
    }
    ch.html = plainToSafeHtml(newPlainText);
    ch.target = Math.max(0, Math.min(1000000, Math.floor(Number($('wz_ch_target').value) || 0)));
    ch.status = forceStatus || $('wz_ch_status').value || 'Draft';
    changed();
    save();
    renderChapters();
    wzRenderChapterStep();
    return true;
  }

  function wzRenderExportStep() {
    const b = p();
    const box = $('wz_summary');
    if (!box) return;
    if (!b) {
      box.textContent = 'Create a book in Step 1 first.';
      return;
    }
    const totalWords = b.chapters.reduce((n, ch) => n + Model.words(htmlToPlain(ch.html)), 0);
    const approved = b.chapters.filter(ch => ch.status === 'Approved').length;
    const emptyCh = b.chapters.filter(ch => !htmlToPlain(ch.html).trim()).length;
    const author = (b.layout?.author || '').trim();
    const lines = [
      `Book: ${b.title || 'Untitled'}`,
      `Chapters: ${b.chapters.length} (${approved} Approved${emptyCh ? `, ${emptyCh} empty` : ''})`,
      `Total words: ${totalWords}`,
      `Author: ${author || 'Missing (add in Step 3)'}`,
      `Page: ${b.layout?.size || 'A5'} · Font: ${b.layout?.font || 'devanagari'} (${b.layout?.fontSize || 12} pt)`
    ];
    box.textContent = lines.join('\n');
  }

  function wzShowStep(step) {
    wzStep = Math.max(1, Math.min(4, step));
    for (let i = 1; i <= 4; i++) {
      $('wz_step_' + i).hidden = i !== wzStep;
      const pill = $('wz_pill_' + i);
      if (pill) {
        pill.classList.toggle('active', i === wzStep);
        pill.setAttribute('aria-current', i === wzStep ? 'step' : 'false');
      }
    }
    $('wz_back').disabled = wzStep === 1;
    $('wz_forward').hidden = wzStep === 4;
    if (wzStep === 2) wzRenderChapterStep();
    if (wzStep === 3 && p()) {
      $('wz_author').value = p().layout?.author || p().visual?.front?.author || '';
      $('wz_cv_title').value = p().visual?.front?.title || p().title || '';
      $('wz_cv_subtitle').value = p().visual?.front?.subtitle || p().layout?.subtitle || '';
      $('wz_cv_blurb').value = p().visual?.back?.blurb || '';
    }
    if (wzStep === 4) wzRenderExportStep();
    wzUpdateAIInfo();
  }

  function wzSaveStep3() {
    const b = p();
    if (!b) { wzMsg('Create a book in Step 1 first.', true); return false; }
    const author = $('wz_author').value.trim();
    const cvTitle = $('wz_cv_title').value.trim() || b.title;
    const cvSub = $('wz_cv_subtitle').value.trim();
    const blurb = $('wz_cv_blurb').value.trim();
    b.layout.author = author;
    b.layout.subtitle = cvSub;
    b.layout.size = $('wz_l_size').value;
    if (b.layout.size === 'A4') { b.layout.width = 210; b.layout.height = 297; }
    else if (b.layout.size === 'A5') { b.layout.width = 148; b.layout.height = 210; }
    else if (b.layout.size === '6×9') { b.layout.width = 152.4; b.layout.height = 228.6; }
    b.layout.font = $('wz_l_font').value;
    b.layout.fontSize = Math.max(9, Math.min(24, Number($('wz_l_fontsize').value) || 12));
    b.layout.toc = $('wz_l_toc').checked;
    b.visual.front.title = cvTitle;
    b.visual.front.subtitle = cvSub;
    b.visual.front.author = author;
    b.visual.back.blurb = blurb;
    changed();
    save();
    wzMsg('Cover & page layout saved.');
    return true;
  }

  function wzExport(fmt) {
    try {
      const b = p();
      if (!b || !b.title.trim() || !b.chapters.length) {
        throw Error('Add a book title and at least one chapter first.');
      }
      if (fmt === 'pdf') {
        const frame = $('ex_frame');
        frame.onload = () => {
          frame.onload = null;
          try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
            wzMsg('Choose "Save as PDF" in your browser print dialog.');
          } catch {
            wzMsg('Print dialog blocked; download HTML instead and print from browser.', true);
          }
        };
        frame.srcdoc = Exporter.html(b);
        return;
      }
      const blob = fmt === 'html'
        ? new Blob([Exporter.html(b)], { type: 'text/html;charset=utf-8' })
        : Exporter[fmt](b);
      exDownload(blob, fmt);
      wzMsg(`${fmt.toUpperCase()} downloaded! Please open and review before publishing.`);
    } catch (e) {
      wzMsg(e.message, true);
    }
  }

  function setupWizard() {
    const dlg = $('wzDialog');
    const openBtn = $('wzOpen');
    if (!dlg || !openBtn) return;

    openBtn.onclick = () => {
      if (recoveryMode) {
        status('Export raw recovery backup before opening Easy Mode.');
        return;
      }
      wzSyncFromBook();
      wzShowStep(1);
      wzMsg('');
      // Pre-sync provider/model/rates if user already set them in AI Integration tab
      if (!$('wz_ai_model').value && $('ai_model')?.value) $('wz_ai_model').value = $('ai_model').value;
      if ($('ai_provider')?.value) $('wz_ai_provider').value = $('ai_provider').value;
      if (!$('wz_ai_ri').value && $('ai_ri')?.value) $('wz_ai_ri').value = $('ai_ri').value;
      if (!$('wz_ai_ro').value && $('ai_ro')?.value) $('wz_ai_ro').value = $('ai_ro').value;
      dlg.showModal();
    };
    $('wzClose').onclick = () => dlg.close();

    for (let i = 1; i <= 4; i++) {
      $('wz_pill_' + i).onclick = () => {
        if (i > 1 && !p()) {
          if (!wzEnsureBookFromStep1()) return;
        }
        wzShowStep(i);
      };
    }

    $('wz_back').onclick = () => wzShowStep(wzStep - 1);
    $('wz_forward').onclick = () => {
      if (wzStep === 1) {
        if (!wzEnsureBookFromStep1()) return;
        if ($('wz_outline').value.trim()) wzApplyOutlineLines($('wz_outline').value);
      } else if (wzStep === 3) {
        if (!wzSaveStep3()) return;
      }
      wzShowStep(wzStep + 1);
    };

    // AI unlock (shared with ai-ui.js)
    $('wz_ai_unlock').onclick = () => {
      if (!aiUnknown) return;
      if (!confirm('Have you checked your provider billing dashboard for the uncertain request? Unlocking allows new API requests.')) return;
      aiUnknown = false;
      wzUpdateAIInfo();
      wzMsg('Unlocked after manual billing check.');
    };

    // Step 1 actions
    $('wz_copy_outline').onclick = async () => {
      try {
        await navigator.clipboard.writeText(wzBuildOutlinePrompt());
        wzMsg('Outline prompt copied! Paste it into Gemini/ChatGPT, then paste the lines below.');
      } catch {
        $('wz_outline_preview').value = wzBuildOutlinePrompt();
        $('wz_outline_box').hidden = false;
        wzMsg('Copy blocked — prompt placed in preview box below for manual copy.');
      }
    };
    $('wz_ai_outline').onclick = () => wzCallAI(wzBuildOutlinePrompt(), 'outline');
    $('wz_apply_outline').onclick = () => {
      const text = $('wz_outline_preview').value.trim();
      if (!text) { wzMsg('Preview outline is empty.', true); return; }
      if (wzApplyOutlineLines(text)) {
        $('wz_outline_box').hidden = true;
      }
    };
    $('wz_discard_outline').onclick = () => {
      $('wz_outline_box').hidden = true;
      $('wz_outline_preview').value = '';
      wzMsg('Outline draft discarded. Your book was not changed.');
    };
    $('wz_save_step1').onclick = () => {
      if (!wzEnsureBookFromStep1()) return;
      if ($('wz_outline').value.trim()) wzApplyOutlineLines($('wz_outline').value);
      else { save(); wzMsg('Book details saved.'); }
    };

    // Step 2 actions
    $('wz_ch_select').onchange = () => { wzChIdx = Number($('wz_ch_select').value) || 0; wzRenderChapterStep(); };
    $('wz_ch_prev').onclick = () => { if (wzChIdx > 0) { wzChIdx--; wzRenderChapterStep(); } };
    $('wz_ch_next').onclick = () => { if (p() && wzChIdx < p().chapters.length - 1) { wzChIdx++; wzRenderChapterStep(); } };
    $('wz_ch_text').oninput = () => { $('wz_ch_words').textContent = `Words: ${Model.words($('wz_ch_text').value)}`; };
    $('wz_ch_save').onclick = () => {
      if (wzSaveCurrentChapter($('wz_ch_text').value, null, null)) {
        wzMsg('Chapter saved manually.');
      }
    };
    $('wz_ch_approve').onclick = () => {
      if (!($('wz_ch_text').value.trim())) { wzMsg('Add chapter content before approving.', true); return; }
      if (wzSaveCurrentChapter($('wz_ch_text').value, 'Approved', 'Easy Mode approved')) {
        wzMsg('Chapter marked Approved & saved with checkpoint!');
      }
    };
    $('wz_copy_ch').onclick = async () => {
      try {
        await navigator.clipboard.writeText(wzBuildChapterPrompt('draft'));
        wzMsg('Chapter prompt copied! Paste into Gemini/ChatGPT and paste the result in the editor.');
      } catch (e) {
        wzMsg(e.message || 'Clipboard unavailable', true);
      }
    };
    $('wz_ai_draft').onclick = () => { try { wzCallAI(wzBuildChapterPrompt('draft'), 'chapter'); } catch (e) { wzMsg(e.message, true); } };
    $('wz_ai_improve').onclick = () => {
      try {
        if (!$('wz_ch_text').value.trim()) throw Error('Write or draft the chapter first before improving it.');
        wzCallAI(wzBuildChapterPrompt('rewrite'), 'chapter');
      } catch (e) { wzMsg(e.message, true); }
    };
    $('wz_ai_expand').onclick = () => {
      try {
        if (!$('wz_ch_text').value.trim()) throw Error('Write or draft the chapter first before expanding it.');
        wzCallAI(wzBuildChapterPrompt('expand'), 'chapter');
      } catch (e) { wzMsg(e.message, true); }
    };
    $('wz_review_apply').onclick = () => {
      const draft = $('wz_ai_preview').value.trim();
      if (!draft) { wzMsg('AI preview draft is empty.', true); return; }
      if (wzSaveCurrentChapter(draft, 'Review', 'Before Easy Wizard AI')) {
        $('wz_review_box').hidden = true;
        $('wz_ai_preview').value = '';
        wzMsg('Draft saved to chapter (previous version backed up in Version history). Review & click Approve when ready.');
      }
    };
    $('wz_review_append').onclick = () => {
      const draft = $('wz_ai_preview').value.trim();
      if (!draft) { wzMsg('AI preview draft is empty.', true); return; }
      const combined = ($('wz_ch_text').value.trim() ? $('wz_ch_text').value.trim() + '\n\n' : '') + draft;
      if (wzSaveCurrentChapter(combined, 'Review', 'Before Easy Wizard AI append')) {
        $('wz_review_box').hidden = true;
        $('wz_ai_preview').value = '';
        wzMsg('Draft appended to chapter! Review & click Approve when ready.');
      }
    };
    $('wz_review_discard').onclick = () => {
      $('wz_review_box').hidden = true;
      $('wz_ai_preview').value = '';
      wzMsg('AI draft discarded. Your original chapter was NOT modified.');
    };

    // Step 3 actions
    $('wz_save_step3').onclick = wzSaveStep3;
    $('wz_open_visual').onclick = () => { wzSaveStep3(); dlg.close(); showTab('visual'); };

    // Step 4 actions
    $('wz_exp_docx').onclick = () => wzExport('docx');
    $('wz_exp_epub').onclick = () => wzExport('epub');
    $('wz_exp_html').onclick = () => wzExport('html');
    $('wz_exp_pdf').onclick = () => wzExport('pdf');
    $('wz_exp_backup').onclick = () => download();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupWizard);
  } else {
    setupWizard();
  }
})();
