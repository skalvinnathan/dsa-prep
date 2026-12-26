/* Saves ticks and the mistake log in this browser. Works without storage too (ticks then last for the visit). */
(function () {
  'use strict';
  var KEY = 'dsaprep.v1';
  var state = { days: {}, checks: {}, log: [] };
  try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && typeof s === 'object') { state.days = s.days || {}; state.checks = s.checks || {}; state.log = Array.isArray(s.log) ? s.log : []; } } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function $(q, el) { return (el || document).querySelector(q); }
  function $$(q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); }

  // checkboxes with a data-key (problems, mocks, predicted problems)
  $$('input[type=checkbox][data-key]').forEach(function (c) {
    c.checked = !!state.checks[c.dataset.key];
    c.addEventListener('change', function () { if (c.checked) state.checks[c.dataset.key] = 1; else delete state.checks[c.dataset.key]; save(); });
  });
  // task lists on reference pages (for example the readiness test)
  var art = $('article.md');
  if (art) $$('input[type=checkbox]', art).forEach(function (c, i) {
    var k = art.dataset.page + '-' + i;
    c.disabled = false; c.checked = !!state.checks[k];
    c.addEventListener('change', function () { if (c.checked) state.checks[k] = 1; else delete state.checks[k]; save(); });
  });

  // a day page
  var btn = $('#daydone');
  if (btn) {
    var n = btn.dataset.day, label = btn.dataset.label || ('Day ' + n);
    var paint = function () { var d = !!state.days[n]; btn.textContent = d ? label + ' is done. Tap to undo' : 'Mark ' + label + ' as done'; btn.classList.toggle('isdone', d); };
    btn.addEventListener('click', function () { if (state.days[n]) delete state.days[n]; else state.days[n] = 1; save(); paint(); });
    paint();
  }

  // the plan page
  $$('.lessonrow').forEach(function (r) { if (state.days[r.dataset.day]) r.classList.add('isdone'); });
  var rows = $$('.dayrow:not(.lessonrow)');
  if (rows.length) {
    var next = null, done = 0;
    rows.forEach(function (r) { if (state.days[r.dataset.day]) { r.classList.add('isdone'); done++; } else if (!next) next = r; });
    var cta = $('#continue');
    if (next) {
      next.classList.add('next');
      var title = $('.dt b', next).textContent;
      cta.href = next.getAttribute('href');
      cta.textContent = (done ? 'Continue with Day ' : 'Start Day ') + (next.dataset.n || next.dataset.day) + ': ' + title;
    } else { cta.textContent = 'All days done. Read the interview-day notes'; cta.href = '#interview'; }
    $('#prog').textContent = done + ' of ' + rows.length + ' days done';
    $('#pbar').style.width = (100 * done / rows.length) + '%';
  }

  // the mistake log
  var form = $('#logform');
  if (form) {
    var body = $('#logtable tbody'), empty = $('#logempty');
    var cell = function (t) { var td = document.createElement('td'); td.textContent = t; return td; };
    var draw = function () {
      body.textContent = '';
      state.log.forEach(function (row, i) {
        var tr = document.createElement('tr');
        [row.date, row.problem, row.pattern, row.kind, row.rule].forEach(function (t) { tr.appendChild(cell(t || '')); });
        ['r1', 'r3', 'r7'].forEach(function (k) {
          var td = document.createElement('td'), c = document.createElement('input');
          c.type = 'checkbox'; c.checked = !!row[k]; c.setAttribute('aria-label', 'Re-solved ' + row.problem);
          c.addEventListener('change', function () { row[k] = c.checked ? 1 : 0; save(); });
          td.appendChild(c); tr.appendChild(td);
        });
        var td = document.createElement('td'), b = document.createElement('button');
        b.type = 'button'; b.className = 'del'; b.textContent = 'Remove'; b.setAttribute('aria-label', 'Remove ' + row.problem);
        b.addEventListener('click', function () { state.log.splice(i, 1); save(); draw(); });
        td.appendChild(b); tr.appendChild(td); body.appendChild(tr);
      });
      empty.hidden = state.log.length > 0;
    };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements, d = new Date();
      state.log.push({ date: d.getDate() + ' ' + ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][d.getMonth()],
        problem: f.problem.value.trim().slice(0, 120), pattern: f.pattern.value.trim().slice(0, 60), kind: f.kind.value, rule: f.rule.value.trim().slice(0, 300) });
      save(); form.reset(); draw(); f.problem.focus();
    });
    draw();
    var box = $('#xferbox'), msg = $('#xfermsg');
    $('#exportbtn').addEventListener('click', function () {
      box.value = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
      box.select();
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      if (navigator.clipboard) navigator.clipboard.writeText(box.value).catch(function () {});
      msg.textContent = ok || navigator.clipboard ? 'Copied. Paste it on the other device.' : 'Select the code above and copy it.';
    });
    $('#importbtn').addEventListener('click', function () {
      try {
        var s = JSON.parse(decodeURIComponent(escape(atob(box.value.trim()))));
        if (!s || typeof s !== 'object' || typeof s.days !== 'object' || typeof s.checks !== 'object' || !Array.isArray(s.log)) throw 0;
        state.days = s.days; state.checks = s.checks; state.log = s.log.filter(function (r) { return r && typeof r.problem === 'string'; });
        save(); draw(); msg.textContent = 'Loaded. Your ticks and log are now on this device.';
      } catch (e) { msg.textContent = 'That code could not be read. Copy it again from the other device.'; }
    });
  }
})();
