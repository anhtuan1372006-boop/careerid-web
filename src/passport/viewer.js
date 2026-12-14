/* CareerID · Trình xem Hồ sơ số (chạy ngoại tuyến, không tải tài nguyên ngoài) */
(function () {
  'use strict';
  var TRUST = [
    { k: 0, name: 'Tự khai', cls: 'b0', color: '#8A8F8E', desc: 'Người học tự ghi, chưa có minh chứng hoặc minh chứng chưa đạt kiểm tra tự động.' },
    { k: 1, name: 'Có minh chứng', cls: 'b1', color: '#1F6FB2', desc: 'Kèm tệp hoặc liên kết minh chứng, đã băm SHA-256 và xóa siêu dữ liệu GPS.' },
    { k: 2, name: 'Đã xác nhận', cls: 'b2', color: '#0A7A3E', desc: 'Người hướng dẫn, quản lý độc lập đã xác nhận qua liên kết một lần.' },
    { k: 3, name: 'Đối tác cấp', cls: 'b3', color: '#7A3AD0', desc: 'Chứng nhận do tổ chức đối tác phát hành, tra cứu được bằng mã.' }
  ];
  var ACCENTS = {
    forest: ['#062E24', '#D2F6E9'],
    ocean: ['#0B4F6C', '#D6EEF8'],
    plum: ['#4B2BA0', '#ECE3FB'],
    terracotta: ['#9A3412', '#FDE6D6']
  };
  var D = null;
  var FP = '';
  var blobCache = {};
  var state = { type: 'all', q: '' };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var p = String(iso).slice(0, 10).split('-');
    if (p.length < 2) return esc(iso);
    return (p[2] ? p[2] + '/' : '') + p[1] + '/' + p[0];
  }
  function fmtMonth(iso) {
    if (!iso) return '';
    var p = String(iso).slice(0, 7).split('-');
    return p.length === 2 ? p[1] + '/' + p[0] : esc(iso);
  }
  function fmtSize(n) {
    n = Number(n) || 0;
    if (n >= 1048576) return (n / 1048576).toFixed(1).replace('.', ',') + ' MB';
    return Math.max(1, Math.round(n / 1024)) + ' KB';
  }
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg;
    t.style.display = 'block';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.style.display = 'none'; }, 2600);
  }
  function b64ToBytes(b64) {
    var clean = String(b64).indexOf(',') >= 0 ? String(b64).split(',')[1] : String(b64);
    var bin = atob(clean);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function blobUrl(key, data, type) {
    if (!blobCache[key]) blobCache[key] = URL.createObjectURL(new Blob([b64ToBytes(data)], { type: type }));
    return blobCache[key];
  }
  function download(url, name) {
    var a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }
  function trustOf(e) { var t = Number(e.trustLevel); return t >= 0 && t <= 3 ? t : 0; }
  function badge(t) { var T = TRUST[t]; return '<span class="badge ' + T.cls + '">' + esc(T.name) + '</span>'; }
  function range(e) {
    var a = fmtMonth(e.start);
    var b = e.ongoing ? 'Hiện tại' : fmtMonth(e.end);
    return a && b && a !== b ? a + ' – ' + b : a || b;
  }
  function findFile(id) {
    for (var i = 0; i < D.entries.length; i++) {
      var fs = D.entries[i].files || [];
      for (var j = 0; j < fs.length; j++) if (fs[j].id === id) return { f: fs[j], e: D.entries[i] };
    }
    return null;
  }

  /* ---------------- Khung trang ---------------- */
  function renderShell() {
    var o = D.owner || {};
    var s = D.stats || {};
    var ac = ACCENTS[D.accent] || ACCENTS.forest;
    document.documentElement.style.setProperty('--accent', ac[0]);
    document.documentElement.style.setProperty('--accent-soft', ac[1]);
    document.title = 'Hồ sơ số · ' + (o.name || 'CareerID');
    var initials = String(o.name || 'C').trim().split(/\s+/).slice(-2).map(function (w) { return w.charAt(0); }).join('').toUpperCase();
    var avatar = o.avatar ? '<img class="avatar" src="' + esc(o.avatar) + '" alt="Ảnh đại diện">' : '<div class="avatar">' + esc(initials) + '</div>';
    var metaParts = [o.school, o.major, o.cohort ? 'Khóa ' + o.cohort : '', o.stage].filter(Boolean);
    var contacts = [o.email ? '✉ ' + o.email : '', o.phone ? '☎ ' + o.phone : '', o.studentCode ? 'MSSV ' + o.studentCode : ''].filter(Boolean);
    var qr = D.qr
      ? '<div class="card qrbox"><img src="' + esc(D.qr) + '" alt="Mã QR hồ sơ trực tuyến"><p>Quét để mở bản trực tuyến và đối chiếu</p></div>'
      : '';
    var html = '' +
      '<header class="topbar"><div class="wrap">' +
      '<a class="logo" href="#tong-quan"><svg width="26" height="22" viewBox="0 0 26 22" aria-hidden="true"><path d="M13 5C10 2.6 5.8 1.8 1.5 2.4v15.2c4.3-.6 8.5.2 11.5 2.6 3-2.4 7.2-3.2 11.5-2.6V2.4C20.2 1.8 16 2.6 13 5Z" fill="none" stroke="#EC550F" stroke-width="2.2" stroke-linejoin="round"/><path d="M13 5v15" stroke="#EC550F" stroke-width="2.2"/></svg><span>Career<b>ID</b></span><small>Hồ sơ số</small></a>' +
      '<div class="spacer"></div>' +
      '<button class="btn sm noprint" id="act-verify" title="Kiểm tra toàn vẹn">✓ <span class="act-label">Kiểm tra toàn vẹn</span></button>' +
      '<button class="btn sm noprint" id="act-print" title="In hoặc lưu PDF">⎙ <span class="act-label">In / Lưu PDF</span></button>' +
      '<button class="btn sm primary noprint" id="act-json" title="Tải dữ liệu gốc">⬇ <span class="act-label">Dữ liệu gốc</span></button>' +
      '</div></header>' +
      '<section class="cover" id="tong-quan"><div class="wrap">' +
      '<div><div class="card idcard">' + avatar + '<div>' +
      '<div class="kicker">Hồ sơ nghề nghiệp số · có minh chứng</div>' +
      '<h1>' + esc(o.name || 'Chưa đặt tên') + '</h1>' +
      (o.role ? '<div class="role">' + esc(o.role) + '</div>' : '') +
      (metaParts.length ? '<div class="meta">' + metaParts.map(function (m) { return '<span>' + esc(m) + '</span>'; }).join('') + '</div>' : '') +
      (contacts.length ? '<div class="contacts">' + contacts.map(function (c) { return '<span class="chip">' + esc(c) + '</span>'; }).join('') + '</div>' : '') +
      '</div></div>' +
      '<div class="stats">' +
      stat(s.entries, 'Trải nghiệm') + stat(s.evidence, 'Tệp minh chứng') + stat(s.verified, 'Đã xác nhận') +
      stat(s.partner, 'Đối tác cấp') + stat(s.skills, 'Kỹ năng') + stat(s.cvs, 'Bản CV') +
      '</div></div>' + qr +
      '</div></section>' +
      '<nav class="tabs" aria-label="Mục lục"><div class="wrap">' +
      tab('tong-quan-chi-tiet', 'Tổng quan') + tab('hanh-trinh', 'Hành trình học kỳ') + tab('ky-nang', 'Kỹ năng') +
      tab('cv', 'CV') + tab('minh-chung', 'Minh chứng') + tab('xac-thuc', 'Xác thực') +
      '</div></nav>' +
      '<main class="wrap" id="main"></main>' +
      '<footer class="foot"><div class="wrap">' +
      (D.stamp ? '<div class="stamp">Tạo miễn phí với CareerID Basic</div><br><br>' : '') +
      'Tệp tạo lúc ' + esc(new Date(D.createdAt).toLocaleString('vi-VN')) + ' bởi ' + esc(D.generator || 'CareerID') +
      '. Mã hồ sơ: <span class="mono">' + esc(FP.slice(0, 16)) + '…</span>. CareerID không môi giới việc làm và không cam kết kết quả tuyển dụng.' +
      '</div></footer>' +
      '<div class="lb" id="lb" role="dialog" aria-modal="true"><button class="x" id="lb-x" aria-label="Đóng">×</button><img id="lb-img" alt=""><div class="cap" id="lb-cap"></div></div>';
    document.getElementById('app').innerHTML = html;
    function stat(v, label) { return '<div class="stat"><b>' + esc(v || 0) + '</b><span>' + esc(label) + '</span></div>'; }
    function tab(id, label) { return '<a href="#' + id + '" data-tab="' + id + '">' + esc(label) + '</a>'; }
  }

  /* ---------------- Tổng quan ---------------- */
  function overview() {
    var o = D.owner || {};
    var t = (D.stats && D.stats.trust) || {};
    var total = D.entries.length || 1;
    var bar = TRUST.map(function (T) {
      var n = t[T.k] || 0;
      return n ? '<i style="width:' + (n / total) * 100 + '%;background:' + T.color + '" title="' + esc(T.name) + ': ' + n + '"></i>' : '';
    }).join('');
    var legend = TRUST.map(function (T) {
      return '<div><span class="dot" style="background:' + T.color + '"></span><span><b>' + esc(T.name) + '</b> (' + (t[T.k] || 0) + ') · ' + esc(T.desc) + '</span></div>';
    }).join('');
    var top = D.entries.slice().filter(function (e) { return !e.draft; }).sort(function (a, b) {
      return trustOf(b) - trustOf(a) || (b.result ? 1 : 0) - (a.result ? 1 : 0) || String(b.start).localeCompare(String(a.start));
    }).slice(0, 4);
    var hl = top.length ? '<div class="hl">' + top.map(function (e) {
      return '<a class="card" style="text-decoration:none;color:inherit" href="#e-' + esc(e.id) + '"><div class="top" style="display:flex;justify-content:space-between;gap:8px"><span class="type">' + esc(e.type) + '</span>' + badge(trustOf(e)) + '</div>' +
        '<h3 style="margin-top:8px">' + esc(e.title) + '</h3><p>' + esc(e.result || e.work || e.org || '') + '</p></a>';
    }).join('') + '</div>' : '<div class="empty">Chưa có trải nghiệm nào.</div>';
    var counts = (D.semesters || []).map(function (s) {
      return { label: 'HK' + s.index, n: D.entries.filter(function (e) { return e.semester === s.index; }).length };
    });
    var max = Math.max.apply(null, counts.map(function (c) { return c.n; }).concat([1]));
    var bars = counts.length ? '<div class="bars">' + counts.map(function (c) {
      return '<div><b>' + c.n + '</b><i style="height:' + Math.max(4, (c.n / max) * 86) + 'px"></i><span>' + c.label + '</span></div>';
    }).join('') + '</div>' : '';
    return '<section class="block" id="tong-quan-chi-tiet"><h2>Tổng quan</h2>' +
      '<div class="grid2"><div class="card pad"><div class="kicker">Giới thiệu</div><p class="summary">' +
      esc(o.summary || 'Hồ sơ tổng hợp quá trình học tập, dự án, hoạt động và minh chứng của ' + (o.name || 'người học') + '.') + '</p>' +
      (bars ? '<div class="kicker" style="margin-top:14px">Số trải nghiệm theo học kỳ</div>' + bars : '') +
      '</div><div class="card pad"><div class="kicker">Mức độ tin cậy của từng dòng</div><div class="trustbar">' + bar + '</div><div class="legend">' + legend + '</div></div></div>' +
      '<h3 style="margin:22px 0 10px">Điểm nổi bật</h3>' + hl + '</section>';
  }

  /* ---------------- Hành trình ---------------- */
  function entryCard(e) {
    var t = trustOf(e);
    var files = (e.files || []).map(function (f) {
      var isImg = /^image\//.test(f.type);
      return '<button class="thumb" data-file="' + esc(f.id) + '" title="' + esc(f.name) + '">' +
        (isImg ? '<img src="' + esc(f.data) + '" alt="' + esc(f.name) + '" loading="lazy">' : '<span class="pdf">PDF</span><small>' + esc(f.name) + '</small>') + '</button>';
    }).join('');
    var skills = (e.skills || []).map(function (s) { return '<span>' + esc(s) + '</span>'; }).join('');
    return '<article class="card entry t' + t + '" id="e-' + esc(e.id) + '">' +
      '<div class="top"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="type">' + esc(e.type) + '</span>' + badge(t) + (e.draft ? '<span class="badge b0">Bản nháp</span>' : '') + '</div>' +
      '<span class="sub">' + esc(range(e)) + '</span></div>' +
      '<h3 style="margin-top:8px">' + esc(e.title) + '</h3>' +
      '<div class="sub">' + esc([e.org, e.place].filter(Boolean).join(' · ')) + '</div>' +
      (e.role ? '<div class="row"><b>Vai trò:</b> ' + esc(e.role) + (e.team ? ' (làm nhóm)' : '') + '</div>' : '') +
      (e.work ? '<div class="row"><b>Việc đã làm:</b> ' + esc(e.work) + '</div>' : '') +
      (e.result ? '<div class="row"><b>Kết quả:</b> ' + esc(e.result) + '</div>' : '') +
      (e.verifierSummary ? '<div class="verifier">✓ Xác nhận bởi ' + esc(e.verifierSummary) + '</div>' : '') +
      (e.partnerCredentialCode ? '<div class="verifier" style="color:#5B21B6">Mã chứng nhận đối tác: <span class="mono">' + esc(e.partnerCredentialCode) + '</span></div>' : '') +
      (e.url ? '<div class="row"><b>Liên kết:</b> <a href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">' + esc(e.url) + '</a></div>' : '') +
      (skills ? '<div class="skills">' + skills + '</div>' : '') +
      (files ? '<div class="thumbs">' + files + '</div>' : '') +
      '</article>';
  }
  function journey() {
    var types = [];
    D.entries.forEach(function (e) { if (types.indexOf(e.type) < 0) types.push(e.type); });
    var chips = ['all'].concat(types).map(function (ty) {
      return '<button class="fchip' + (state.type === ty ? ' on' : '') + '" data-type="' + esc(ty) + '">' + esc(ty === 'all' ? 'Tất cả' : ty) + '</button>';
    }).join('');
    return '<section class="block" id="hanh-trinh"><h2>Hành trình học kỳ <span class="count">' + D.entries.length + ' mục</span></h2>' +
      '<div class="toolbar"><input id="q" type="search" placeholder="Tìm theo tên, đơn vị, kỹ năng…" value="' + esc(state.q) + '">' + chips + '</div>' +
      '<div id="journey-list">' + journeyList() + '</div></section>';
  }
  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd'); }
  function journeyList() {
    var q = norm(state.q);
    var list = D.entries.filter(function (e) {
      if (state.type !== 'all' && e.type !== state.type) return false;
      if (!q) return true;
      return norm([e.title, e.org, e.role, e.work, e.result, (e.skills || []).join(' ')].join(' ')).indexOf(q) >= 0;
    });
    if (!list.length) return '<div class="card empty">Không có mục phù hợp.</div>';
    var groups = (D.semesters || []).map(function (s) {
      var ay = String(s.academicYear || '').split('·').pop().trim();
      return { head: s.name + (ay ? ' · Năm học ' + ay : ''), sub: fmtMonth(s.start) + ' – ' + fmtMonth(s.end), items: list.filter(function (e) { return e.semester === s.index; }) };
    });
    var other = list.filter(function (e) { return !e.semester; });
    if (other.length) groups.push({ head: 'Ngoài các học kỳ', sub: 'Trước khi nhập học hoặc sau tốt nghiệp', items: other });
    return groups.filter(function (g) { return g.items.length; }).map(function (g) {
      return '<div class="term"><div class="termhead"><b>' + esc(g.head) + '</b><span>' + esc(g.sub) + ' · ' + g.items.length + ' mục</span></div>' +
        g.items.map(entryCard).join('') + '</div>';
    }).join('');
  }

  /* ---------------- Kỹ năng ---------------- */
  function skillsBlock() {
    var sk = D.skills || [];
    if (!sk.length) return '<section class="block" id="ky-nang"><h2>Kỹ năng</h2><div class="card empty">Chưa gắn kỹ năng cho trải nghiệm nào.</div></section>';
    var max = sk[0].count || 1;
    return '<section class="block" id="ky-nang"><h2>Bản đồ kỹ năng <span class="count">' + sk.length + ' kỹ năng</span></h2><div class="skillgrid">' +
      sk.map(function (s) {
        var items = (s.entryIds || []).map(function (id) {
          var e = D.entries.filter(function (x) { return x.id === id; })[0];
          return e ? '<li><a href="#e-' + esc(e.id) + '">' + esc(e.title) + '</a></li>' : '';
        }).join('');
        return '<div class="card skill"><div class="skhd"><b>' + esc(s.name) + '</b><span>' + s.count + ' mục</span></div>' +
          '<div class="bar"><i style="width:' + Math.max(8, (s.count / max) * 100) + '%"></i></div><ul>' + items + '</ul></div>';
      }).join('') + '</div></section>';
  }

  /* ---------------- CV ---------------- */
  var APP = { none: 'Chưa nộp', sent: 'Đã nộp', interview: 'Phỏng vấn', offer: 'Nhận đề nghị', rejected: 'Chưa phù hợp' };
  function cvBlock() {
    var cvs = D.cvs || [];
    if (!cvs.length) return '<section class="block" id="cv"><h2>CV</h2><div class="card empty">Chưa có bản CV nào.</div></section>';
    return '<section class="block" id="cv"><h2>Các bản CV theo vị trí <span class="count">' + cvs.length + ' bản</span></h2><div class="cvgrid">' +
      cvs.map(function (c) {
        return '<div class="card cv"><div class="kicker">' + esc(c.templateName || 'Mẫu CV') + ' · ' + (c.language === 'en' ? 'English' : 'Tiếng Việt') + '</div>' +
          '<h3>' + esc(c.title) + '</h3>' +
          '<div class="sub">' + esc([c.targetRole, c.targetCompany].filter(Boolean).join(' · ') || 'Chưa đặt vị trí') + '</div>' +
          '<div class="sub">Cập nhật ' + esc(fmtDate(c.updatedAt)) + (c.applicationStatus && c.applicationStatus !== 'none' ? ' · ' + esc(APP[c.applicationStatus] || '') : '') + (c.matchScore ? ' · Khớp JD ' + esc(c.matchScore) + '%' : '') + '</div>' +
          (c.pdf ? '<div class="acts noprint"><button class="btn sm primary" data-cvopen="' + esc(c.id) + '">Mở PDF</button><button class="btn sm" data-cvdl="' + esc(c.id) + '">Tải PDF</button><span class="sub" style="align-self:center">' + fmtSize(c.pdf.size) + '</span></div>' : '<div class="sub">Không đính kèm PDF trong tệp này.</div>') +
          '</div>';
      }).join('') + '</div></section>';
  }

  /* ---------------- Minh chứng ---------------- */
  function evidenceBlock() {
    var all = [];
    D.entries.forEach(function (e) { (e.files || []).forEach(function (f) { all.push({ f: f, e: e }); }); });
    var links = D.entries.filter(function (e) { return e.url; });
    var grid = all.length ? '<div class="evgrid">' + all.map(function (x) {
      var isImg = /^image\//.test(x.f.type);
      return '<div class="card ev"><button class="pv" data-file="' + esc(x.f.id) + '" aria-label="Xem ' + esc(x.f.name) + '">' +
        (isImg ? '<img src="' + esc(x.f.data) + '" alt="' + esc(x.f.name) + '" loading="lazy">' : '<span class="pdf">PDF</span>') + '</button>' +
        '<div class="info"><b title="' + esc(x.f.name) + '">' + esc(x.f.name) + '</b><span class="sub">' + esc(x.e.title) + '</span><br>' +
        '<span class="sub">' + fmtSize(x.f.size) + (x.f.exifStripped ? ' · đã xóa GPS/EXIF' : '') + '</span><br>' +
        '<span class="mono" title="SHA-256">' + esc(String(x.f.sha256 || x.f.hash || '').slice(0, 20)) + '…</span>' +
        '<div class="noprint" style="margin-top:6px"><button class="btn sm" data-fdl="' + esc(x.f.id) + '">Tải tệp gốc</button></div></div></div>';
    }).join('') + '</div>' : '<div class="card empty">Chưa có tệp minh chứng.</div>';
    var linkList = links.length ? '<h3 style="margin:20px 0 10px">Liên kết minh chứng</h3><div class="card pad"><table><tr><th>Trải nghiệm</th><th>Liên kết</th></tr>' +
      links.map(function (e) { return '<tr><td>' + esc(e.title) + '</td><td><a href="' + esc(e.url) + '" target="_blank" rel="noopener noreferrer">' + esc(e.url) + '</a></td></tr>'; }).join('') + '</table></div>' : '';
    return '<section class="block" id="minh-chung"><h2>Minh chứng <span class="count">' + all.length + ' tệp · ' + links.length + ' liên kết</span></h2>' + grid + linkList + '</section>';
  }

  /* ---------------- Xác thực ---------------- */
  function verifyBlock() {
    var rows = [];
    D.entries.forEach(function (e) { (e.files || []).forEach(function (f) { rows.push({ f: f, e: e, kind: 'Minh chứng' }); }); });
    (D.cvs || []).forEach(function (c) { if (c.pdf) rows.push({ f: { id: 'cv-' + c.id, name: c.pdf.name, size: c.pdf.size, sha256: c.pdf.sha256 }, e: { title: c.title }, kind: 'CV PDF' }); });
    var table = rows.length ? '<div class="card pad" style="overflow-x:auto"><table><tr><th>Tệp</th><th>Thuộc</th><th>SHA-256</th><th>Kết quả</th></tr>' +
      rows.map(function (r) {
        return '<tr><td>' + esc(r.kind) + ': ' + esc(r.f.name) + '<br><span class="sub">' + fmtSize(r.f.size) + '</span></td><td>' + esc(r.e.title) + '</td><td class="mono">' + esc(r.f.sha256 || r.f.hash) + '</td><td id="v-' + esc(r.f.id) + '" class="wait">Chưa kiểm tra</td></tr>';
      }).join('') + '</table></div>' : '';
    return '<section class="block" id="xac-thuc"><h2>Xác thực &amp; toàn vẹn</h2>' +
      '<div class="grid2"><div class="fp"><div style="font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#A8F3E3">Mã hồ sơ (SHA-256 toàn bộ dữ liệu)</div><div class="mono" style="margin-top:6px">' + esc(FP) + '</div>' +
      '<div id="v-summary" style="margin-top:10px;font-weight:700">Bấm "Kiểm tra toàn vẹn" để tính lại mã băm ngay trên máy của bạn.</div>' +
      '<button class="btn sm noprint" id="act-verify2" style="margin-top:12px">✓ Kiểm tra toàn vẹn</button></div>' +
      '<div class="card pad"><div class="kicker">Nhà tuyển dụng đối chiếu thế nào?</div><ol class="steps">' +
      '<li>Bấm <b>Kiểm tra toàn vẹn</b>: trình duyệt tính lại SHA-256 của dữ liệu và từng tệp, so với mã đã ghi khi tạo tệp.</li>' +
      (D.shareUrl ? '<li>Quét mã QR hoặc mở <a href="' + esc(D.shareUrl) + '" target="_blank" rel="noopener noreferrer">bản trực tuyến</a> để xem nhãn xác nhận cập nhật mới nhất.</li>' : '<li>Đề nghị ứng viên gửi liên kết chia sẻ trực tuyến để xem nhãn xác nhận mới nhất.</li>') +
      '<li>Mục <b>Đối tác cấp</b> có mã chứng nhận, tra cứu tại trang Tra cứu chứng nhận của CareerID.</li>' +
      '<li>Tệp này do người học tự xuất. Nhãn <b>Tự khai</b> nghĩa là chưa có bên thứ ba kiểm chứng.</li></ol></div></div>' +
      (table ? '<h3 style="margin:20px 0 10px">Danh mục tệp và mã băm</h3>' + table : '') + '</section>';
  }

  function renderMain() {
    $('#main').innerHTML = overview() + journey() + skillsBlock() + cvBlock() + evidenceBlock() + verifyBlock();
  }

  /* ---------------- Tương tác ---------------- */
  function openFile(id) {
    var hit = findFile(id);
    if (!hit) return;
    if (/^image\//.test(hit.f.type)) {
      $('#lb-img').src = hit.f.data;
      $('#lb-cap').textContent = hit.f.name + ' · ' + hit.e.title;
      $('#lb').classList.add('on');
    } else {
      var w = window.open(blobUrl(hit.f.id, hit.f.data, hit.f.type || 'application/pdf'), '_blank');
      if (!w) download(blobUrl(hit.f.id, hit.f.data, hit.f.type), hit.f.name);
    }
  }
  function cvPdf(id) { return (D.cvs || []).filter(function (c) { return c.id === id; })[0]; }

  async function verifyAll() {
    if (!window.crypto || !crypto.subtle) { toast('Trình duyệt này không hỗ trợ kiểm tra mã băm.'); return; }
    var sum = $('#v-summary');
    sum.textContent = 'Đang kiểm tra…';
    var bad = 0, ok = 0;
    var text = window.__CID_TEXT__ || '';
    var whole = hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
    var wholeOk = whole === FP;
    var jobs = [];
    D.entries.forEach(function (e) { (e.files || []).forEach(function (f) { jobs.push({ id: f.id, data: f.data, expect: f.sha256 || f.hash }); }); });
    (D.cvs || []).forEach(function (c) { if (c.pdf) jobs.push({ id: 'cv-' + c.id, data: c.pdf.data, expect: c.pdf.sha256 }); });
    for (var i = 0; i < jobs.length; i++) {
      var j = jobs[i];
      var cell = document.getElementById('v-' + j.id);
      try {
        var h = hex(await crypto.subtle.digest('SHA-256', b64ToBytes(j.data)));
        var good = h === j.expect;
        if (good) ok++; else bad++;
        if (cell) { cell.className = good ? 'ok' : 'bad'; cell.textContent = good ? '✓ Khớp' : '✗ Không khớp'; }
      } catch (err) {
        bad++;
        if (cell) { cell.className = 'bad'; cell.textContent = '✗ Lỗi đọc tệp'; }
      }
    }
    var msg = (wholeOk ? '✓ Dữ liệu hồ sơ khớp mã hồ sơ. ' : '✗ Dữ liệu hồ sơ KHÔNG khớp mã hồ sơ (tệp đã bị sửa). ') +
      (jobs.length ? ok + '/' + jobs.length + ' tệp khớp mã băm' + (bad ? ', ' + bad + ' tệp sai lệch.' : '.') : '');
    sum.textContent = msg;
    sum.style.color = wholeOk && !bad ? '#A8F3E3' : '#FFB4A8';
    toast(wholeOk && !bad ? 'Hồ sơ toàn vẹn, không bị chỉnh sửa.' : 'Phát hiện sai lệch, xem bảng chi tiết.');
    location.hash = '#xac-thuc';
  }

  function bind() {
    document.addEventListener('click', function (ev) {
      var t = ev.target.closest ? ev.target.closest('button,[data-tab]') : null;
      if (!t) {
        if (ev.target && ev.target.id === 'lb') $('#lb').classList.remove('on');
        return;
      }
      if (t.id === 'lb-x') { $('#lb').classList.remove('on'); return; }
      if (t.id === 'act-print') { window.print(); return; }
      if (t.id === 'act-verify' || t.id === 'act-verify2') { verifyAll(); return; }
      if (t.id === 'act-json') {
        var url = URL.createObjectURL(new Blob([window.__CID_TEXT__ || ''], { type: 'application/json' }));
        download(url, 'careerid-ho-so-so.json');
        return;
      }
      if (t.getAttribute('data-file')) { openFile(t.getAttribute('data-file')); return; }
      if (t.getAttribute('data-fdl')) {
        var hit = findFile(t.getAttribute('data-fdl'));
        if (hit) download(blobUrl(hit.f.id, hit.f.data, hit.f.type), hit.f.name);
        return;
      }
      if (t.getAttribute('data-cvopen') || t.getAttribute('data-cvdl')) {
        var c = cvPdf(t.getAttribute('data-cvopen') || t.getAttribute('data-cvdl'));
        if (!c || !c.pdf) return;
        var u = blobUrl('cv-' + c.id, c.pdf.data, 'application/pdf');
        if (t.getAttribute('data-cvopen')) { if (!window.open(u, '_blank')) download(u, c.pdf.name); }
        else download(u, c.pdf.name);
        return;
      }
      if (t.getAttribute('data-type')) {
        state.type = t.getAttribute('data-type');
        Array.prototype.forEach.call(document.querySelectorAll('.fchip'), function (b) { b.classList.toggle('on', b.getAttribute('data-type') === state.type); });
        $('#journey-list').innerHTML = journeyList();
      }
    });
    document.addEventListener('input', function (ev) {
      if (ev.target && ev.target.id === 'q') { state.q = ev.target.value; $('#journey-list').innerHTML = journeyList(); }
    });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') $('#lb').classList.remove('on'); });
    var tabs = document.querySelectorAll('[data-tab]');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (items) {
        items.forEach(function (it) {
          if (it.isIntersecting) Array.prototype.forEach.call(tabs, function (a) { a.classList.toggle('on', a.getAttribute('data-tab') === it.target.id); });
        });
      }, { rootMargin: '-40% 0px -55% 0px' });
      Array.prototype.forEach.call(document.querySelectorAll('section.block'), function (s) { io.observe(s); });
    }
  }

  function start(text) {
    window.__CID_TEXT__ = text;
    D = JSON.parse(text);
    renderShell();
    renderMain();
    bind();
  }

  /* ---------------- Mở khóa tệp có mật khẩu ---------------- */
  async function unseal(sealed, password) {
    var enc = new TextEncoder();
    var keyMat = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
    var key = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64ToBytes(sealed.salt), iterations: sealed.iter, hash: 'SHA-256' },
      keyMat, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    var plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(sealed.iv) }, key, b64ToBytes(sealed.ct));
    return new TextDecoder().decode(plain);
  }

  function boot() {
    FP = (document.querySelector('meta[name="careerid-fingerprint"]') || {}).content || '';
    var plainEl = document.getElementById('cid-data');
    var sealedEl = document.getElementById('cid-sealed');
    if (plainEl) { start(plainEl.textContent); return; }
    if (!sealedEl) { document.getElementById('app').innerHTML = '<div class="lock"><div class="card">Tệp hồ sơ bị thiếu dữ liệu.</div></div>'; return; }
    var sealed = JSON.parse(sealedEl.textContent);
    document.getElementById('app').innerHTML = '<div class="lock"><form class="card" id="unlock">' +
      '<div style="font-size:40px">🔒</div><h1 style="font-size:24px">Hồ sơ số được bảo vệ</h1>' +
      '<p style="margin:6px 0 0">' + esc(sealed.hint || 'Nhập mật khẩu ứng viên đã gửi cho bạn để mở hồ sơ.') + '</p>' +
      '<input type="password" id="pw" autocomplete="off" placeholder="Mật khẩu" aria-label="Mật khẩu" autofocus>' +
      '<div class="err" id="pw-err"></div><button class="btn primary" style="width:100%;height:46px" type="submit">Mở hồ sơ</button>' +
      '<p class="sub" style="margin-top:12px;font-size:12px">Giải mã AES-256 ngay trên máy, không gửi mật khẩu đi đâu.</p></form></div>';
    $('#unlock').addEventListener('submit', async function (ev) {
      ev.preventDefault();
      var err = $('#pw-err');
      if (!window.crypto || !crypto.subtle) { err.textContent = 'Trình duyệt không hỗ trợ giải mã. Hãy mở bằng Chrome, Edge, Safari hoặc Firefox mới.'; return; }
      err.textContent = 'Đang giải mã…';
      try { start(await unseal(sealed, $('#pw').value)); }
      catch (e) { err.textContent = 'Mật khẩu chưa đúng.'; }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
