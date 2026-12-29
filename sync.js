;(() => {
  'use strict';
  if (window.iftDemo || window.IFTsync) return;

  const tables = {patients: 'patients', queue: 'queue', appointments: 'appts', visits: 'visits', prescriptions: 'rx', labs: 'labs'};
  const nurseWrites = new Set(['patients', 'queue', 'appointments', 'visits']);
  const money = ['visitFees', 'pays', 'exps'];
  const fields = {
    set: ['clinic', 'doctor', 'use', 'tpl', 'reasons', 'diagnoses', 'moreDrugs', 'favoriteDrugs'],
    fin: ['cur', 'fee'], ift: ['team', 'templates', 'offset', 'slug']
  };
  const lists = new Map([
    ['set.reasons', x => x], ['set.diagnoses', x => x], ['set.tpl', x => x.name],
    ['set.favoriteDrugs', x => x], ['set.moreDrugs', x => JSON.stringify([x.name,x.ingredient,x.strength,x.form])],
    ['ift.team', x => x.id], ['ift.templates', x => x.id]
  ]);
  const msg = {
    idle: 'المزامنة متوقفة', local: 'حفظ محلي فقط • المزامنة غير متاحة',
    scope: 'المزامنة متوقفة • تحقّق من حساب العيادة', wait: 'بانتظار بيانات الخادم',
    offline: 'دون اتصال • الحفظ محلي، أبقِ الصفحة مفتوحة', sending: 'جارٍ إرسال التغييرات',
    ready: 'المزامنة متصلة', review: 'اختلاف بين الجهاز والسحابة • لم تُنقل كل البيانات، راجع الفروق يدويًا',
    failed: 'توقفت المزامنة • راجع الاتصال والصلاحيات والتغييرات المحلية ثم أعد تسجيل الدخول',
    storage: 'توقفت المزامنة • تعذّر الحفظ على الجهاز',
    restore: 'تبدّلت النسخة المحلية • المزامنة متوقفة، راجع النسخة ثم أعد تسجيل الدخول',
    invalid: 'توقفت المزامنة • راجع بنية السجلات والمعرّفات المكررة'
  };
  let active = null, boundClinic = null, status = msg.idle;
  window.IFTsync = Object.freeze({status: () => status});
  function announce(text) {
    if (status === text) return;
    status = text;
    try { window.dispatchEvent(new CustomEvent('ift-sync', {detail: text})); } catch (_) {}
  }
  const offline = () => typeof navigator !== 'undefined' && navigator.onLine === false;
  function refresh(s) {
    if (s !== active) return;
    const state = offline() ? msg.offline : s.pending ? msg.sending :
      s.cols.some(c => !c.fresh) ? msg.wait : msg.ready;
    announce(s.review ? state + ' • ' + msg.review : state);
  }
  function stop(reason) {
    const s = active;
    active = null;
    if (s) {
      s.observer?.disconnect();
      for (const off of s.off) { try { off(); } catch (_) {} }
    }
    announce(reason);
  }
  function live(s) {
    if (!s || active !== s) return false;
    if (s.uid !== currentUser?.uid || s.uid !== auth?.currentUser?.uid || s.role !== userRole ||
        s.clinic !== window.iftClinicId || s.key !== KEY || s.store !== fs) stop(msg.scope);
    else if (s.root !== db) stop(msg.restore); // IVault replaces db, not its individual records.
    return active === s;
  }
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const obj = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  const copy = x => JSON.parse(JSON.stringify(x));
  const keys = (...items) => new Set(items.flatMap(x => Object.keys(x || {})));
  const segment = id => typeof id === 'string' && !!id.trim() && !/[\/\x00-\x1f]/.test(id) && !/^\.{1,2}$|^__.*__$/.test(id);
  function check(value) { if (!value) throw new Error('invalid'); }
  function same(a, b) {
    if (a === b) return true;
    if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
    return Object.keys(a).length === Object.keys(b).length && Object.keys(a).every(k => own(b, k) && same(a[k], b[k]));
  }
  function settings(value) {
    const out = {};
    for (const [group, names] of Object.entries(fields)) {
      const source = value[group] || {};
      check(obj(source));
      const part = out[group] = {};
      for (const k of names) if (own(source, k) && source[k] != null) {
        const path = group + '.' + k, v = source[k];
        if (lists.has(path)) indexList(path, v);
        if (path === 'set.use') check(obj(v));
        part[k] = v;
      }
    }
    return out;
  }
  function indexList(path, rows) {
    check(Array.isArray(rows));
    const map = new Map();
    for (const row of rows) {
      const id = lists.get(path)(row);
      check(typeof id === 'string' && id.length && !map.has(id));
      map.set(id, row);
    }
    return map;
  }
  function placeholder(rows) {
    const d = rows?.[0];
    return rows?.length === 1 && d.id === 'main' && d.specialty === 'طب عام' &&
      Object.keys(d).length === 3 && d.name === (db.set.doctor || 'الطبيب الرئيسي');
  }
  function identity(name, row) {
    const type = name === 'finance' ? row._t : '';
    if (name === 'finance') check(money.includes(type));
    const id = type === 'visitFees' ? row.vid : row.id;
    check(segment(id));
    return type ? type + '~' + id : id;
  }
  function project(name, row) {
    check(obj(row));
    const data = {...row};
    // Do not transfer this device's attachment keys, or legacy embedded financial fields.
    if (name === 'labs') delete data.files;
    if (name === 'visits') { delete data.fee; delete data.now; }
    return data;
  }
  function local(name) {
    const rows = new Map();
    function add(row) {
      const data = project(name, row), k = identity(name, data);
      check(!rows.has(k));
      rows.set(k, copy(data));
    }
    if (name === 'settings') rows.set('main', copy(settings({set: db.set, fin: db.finance.settings, ift: db.ift})));
    else if (name === 'finance') {
      for (const t of money) for (const row of db.finance[t]) add({...row, _t: t});
    } else for (const row of db[tables[name]]) add(row);
    return rows;
  }
  function readSnapshot(c, docs) {
    const rows = new Map(), ids = new Map(), occupied = new Set();
    for (const d of docs) {
      if (c.name === 'settings' && d.id !== 'main') continue;
      check(segment(d.id));
      occupied.add(d.id);
      const row = d.data();
      if (c.name === 'finance' && !money.includes(row?._t)) continue;
      const data = c.name === 'settings' ? settings(row) : project(c.name, row);
      const k = c.name === 'settings' ? 'main' : identity(c.name, data);
      check(!rows.has(k)); // Ambiguous legacy ids must never select an arbitrary fee document.
      rows.set(k, copy(data)); ids.set(k, d.id);
    }
    return {rows, ids, occupied};
  }

  // Three-way receive: a confirmed server change may replace its old value, not a
  // different local value. Absence on the first snapshot is never a deletion.
  function receive(s, old, here, there, path = '') {
    if (same(here, there)) return here;
    if (path === 'ift.team' && !old && placeholder(here)) return there?.length ? there : here;
    if (path === 'ift.team' && here?.length && there?.length === 0) {
      if (!placeholder(here)) s.review = true;
      return here;
    }
    // Older clients can omit whole groups, lists or counters from settings/main.
    if (there === undefined && (old === undefined || /^(set|fin|ift)\./.test(path) && !path.includes('[]'))) {
      if (here != null && here !== '' && (typeof here !== 'object' || Object.keys(here).length)) s.review = true;
      return here;
    }
    if (same(here, old) && !obj(there)) return there;
    if (same(there, old) && old !== undefined) return here;
    if (obj(here) && obj(there)) {
      const out = {};
      for (const k of keys(here, there, old)) {
        check(!['__proto__', 'constructor', 'prototype'].includes(k));
        const v = receive(s, old?.[k], here[k], there[k], path ? path + '.' + k : k);
        if (v !== undefined) out[k] = v;
      }
      return out;
    }
    if (lists.has(path) && Array.isArray(here) && Array.isArray(there)) {
      const before = indexList(path, old || []), left = indexList(path, here), right = indexList(path, there);
      const result = [];
      for (const k of new Set([...left.keys(), ...right.keys()])) {
        const v = receive(s, before.get(k), left.get(k), right.get(k), path + '[]');
        if (v !== undefined) result.push(v);
      }
      return result;
    }
    if (same(here, old) || (!old && here === '')) return there;
    s.review = true;
    if (path.startsWith('set.use.') && Number.isFinite(here) && Number.isFinite(there)) return Math.max(here, there);
    return here;
  }
  function apply(name, merged) {
    if (name === 'settings') {
      const v = copy(merged.get('main'));
      const auto = placeholder(db.ift?.team) && placeholder(v.ift.team);
      Object.assign(db.set, v.set); Object.assign(db.finance.settings, v.fin);
      db.ift ||= {};
      if (auto && db.set.doctor) v.ift.team[0].name = db.set.doctor;
      Object.assign(db.ift, v.ift);
      return;
    }
    const buckets = name === 'finance' ? money : [tables[name]];
    for (const bucket of buckets) {
      const parent = name === 'finance' ? db.finance : db, rows = parent[bucket];
      const key = r => identity(name, name === 'finance' ? {...r, _t: bucket} : r);
      const prev = new Map(rows.map(x => [key(x), x]));
      const result = rows.filter(row => merged.has(key(row)));
      for (const [k, value] of merged) {
        if (name === 'finance' && value._t !== bucket) continue;
        const row = copy(value);
        if (name === 'finance') delete row._t;
        const target = prev.get(k);
        if (!target) result.push(row);
        else {
          for (const field of Object.keys(project(name, target))) if (!own(row, field)) delete target[field];
          Object.assign(target, row);
        }
        const number = Number(String(name === 'patients' ? row.mid : row.rno).replace(/\D/g, ''));
        if (Number.isSafeInteger(number)) {
          if (name === 'patients') db.n = Math.max(db.n || 0, number);
          if (bucket === 'pays') db.rn = Math.max(db.rn || 0, number);
        }
      }
      parent[bucket] = result;
    }
  }

  // Arrays require a single write. Keep unedited entries as observed on the server;
  // don't publish unrelated local-only entries just because one item changed.
  // Team is ordered and its first member is the default: publish it as one unit.
  function editedList(path, before, after, server) {
    const old = indexList(path, before || []), now = indexList(path, after), remote = indexList(path, server || []);
    const result = [];
    for (const [key, item] of now) {
      if (!same(old.get(key), item)) result.push(item);
      else if (remote.has(key)) result.push(remote.get(key));
    }
    for (const [key, item] of remote) if (!now.has(key) && !old.has(key)) result.push(item);
    return result;
  }
  // The merge mask comes from the last local save, not from differences with the server.
  function changes(before, after, server, path = '') {
    const patch = {}, expected = {...server};
    for (const k of keys(before, after)) {
      check(!['__proto__', 'constructor', 'prototype'].includes(k));
      const a = before?.[k], b = after?.[k], remote = server?.[k];
      if (same(a, b) || same(b, remote)) continue;
      const field = path ? path + '.' + k : k;
      if (b === undefined) {
        if (own(fields, path)) continue; // Clear settings explicitly (empty list or string), not by omission.
        patch[k] = window.firebase.firestore.FieldValue.delete();
        delete expected[k];
      } else if (lists.has(field) && field !== 'ift.team') {
        const list = editedList(field, a, b, remote);
        if (!same(list, remote || [])) patch[k] = expected[k] = list;
      } else if (obj(b)) {
        const sub = changes(a, b, remote, field);
        if (Object.keys(sub.patch).length) { patch[k] = sub.patch; expected[k] = sub.expected; }
      } else patch[k] = expected[k] = b;
    }
    return {patch, expected};
  }
  function send(s, c, k, before, after) {
    if (!live(s) || !c.fresh || !c.write) return;
    const cloud = c.rows.get(k), id = c.ids.get(k) || k;
    if (same(cloud, after)) return;
    if (!c.ids.has(k) && c.occupied.has(id)) { s.review = true; return; }
    let task;
    if (after === undefined) {
      if (!s.doctor || !cloud || !same(before, cloud) || c.name === 'settings') { s.review = true; return; }
      task = c.ref.doc(id).delete();
      c.rows.delete(k); c.ids.delete(k); c.occupied.delete(id);
    } else {
      const creating = !cloud && c.name !== 'settings';
      const {patch, expected} = creating ? {patch: after, expected: after} : changes(before, after, cloud);
      if (!Object.keys(patch).length) return;
      if (c.name === 'finance') patch._t = after._t;
      if (c.name !== 'settings') {
        const identityField = c.name === 'finance' && after._t === 'visitFees' ? 'vid' : 'id';
        patch[identityField] = after[identityField];
      }
      task = c.ref.doc(id).set(patch, {merge: true});
      c.rows.set(k, expected); c.ids.set(k, id); c.occupied.add(id);
    }
    s.pending++;
    c.writes.set(k, task);
    Promise.resolve(task).then(() => {
      if (!live(s)) return;
      if (c.writes.get(k) === task) c.writes.delete(k);
      s.pending--; refresh(s);
    }, () => { if (live(s)) stop(msg.failed); });
  }
  const keep = save;
  save = function (...args) {
    let ok = false;
    try { ok = keep.apply(this, args) === true; } catch (_) {}
    const s = active;
    if (!live(s)) return ok;
    if (!ok) { stop(msg.storage); return false; }
    try {
      for (const c of s.cols) {
        const now = local(c.name);
        for (const k of new Set([...c.local.keys(), ...now.keys()])) {
          const a = c.local.get(k), b = now.get(k);
          if (same(a, b)) continue;
          if (!c.write || (!s.doctor && !b)) { s.review = true; continue; }
          if (!c.fresh || offline()) {
            if (!c.wait.has(k)) c.wait.set(k, a);
            if (same(c.wait.get(k), b)) c.wait.delete(k);
          } else send(s, c, k, a, b);
        }
        c.local = now;
      }
      refresh(s);
    } catch (_) { if (live(s)) stop(msg.failed); }
    return true;
  };
  function redraw(s) {
    if (!live(s)) return;
    const sheet = typeof $ === 'function' && $('sheet');
    if (sheet?.classList?.contains('on')) {
      if (!s.observer && typeof MutationObserver === 'function') {
        s.observer = new MutationObserver(() => redraw(s));
        s.observer.observe(sheet, {attributes: true, attributeFilter: ['class']});
      }
      return;
    }
    s.observer?.disconnect(); s.observer = null;
    if (typeof document !== 'undefined' && document.activeElement?.matches?.('input,textarea,select,[contenteditable=true]')) return;
    if (typeof render === 'function') render();
  }
  function snapshot(s, c, snap) {
    if (!live(s)) return;
    if (!Array.isArray(snap?.docs) || snap.metadata?.fromCache || offline()) {
      c.fresh = false; refresh(s); return;
    }
    if (snap.metadata?.hasPendingWrites) return;
    try {
      const prev = c.rows, initial = !c.seen, next = readSnapshot(c, snap.docs);
      const merged = new Map(c.local), flush = [];
      const all = new Set([...prev.keys(), ...next.rows.keys(), ...c.wait.keys()]);
      if (initial) for (const k of c.local.keys()) all.add(k);
      for (const k of all) {
        const a = prev.get(k), b = next.rows.get(k), here = c.local.get(k);
        if (c.writes.has(k) && !same(a, b)) {
          if (a) { next.rows.set(k, a); next.ids.set(k, c.ids.get(k)); next.occupied.add(c.ids.get(k)); }
          else { next.rows.delete(k); next.ids.delete(k); }
          continue;
        }
        if (c.wait.has(k)) {
          const before = c.wait.get(k);
          const unchanged = same(before, b) || (c.name === 'settings' && !a && !b && !initial);
          if (unchanged && (!initial || here)) { flush.push([k, before, here]); continue; }
          if (!same(here, b)) s.review = true;
          if (!here) continue;
        }
        let value;
        if (c.name === 'settings') value = receive(s, a, here, b || settings({}));
        else if (initial && !b) { s.review = true; continue; }
        else value = receive(s, a, here, b);
        if (value === undefined) merged.delete(k); else merged.set(k, value);
      }
      Object.assign(c, next, {fresh: true, seen: true});
      c.wait.clear();
      const changed = merged.size !== c.local.size || [...merged].some(([k, row]) => !same(c.local.get(k), row));
      if (changed) {
        apply(c.name, merged);
        c.local = local(c.name);
        if (keep() !== true) { stop(msg.storage); return; }
        redraw(s);
      }
      for (const args of flush) send(s, c, ...args);
      refresh(s);
    } catch (_) { if (live(s)) stop(msg.invalid); }
  }

  let watching = false;
  try {
    if (typeof auth !== 'undefined' && typeof auth?.onAuthStateChanged === 'function') {
      auth.onAuthStateChanged(u => { if (!u || (active && active.uid !== u.uid)) stop(msg.idle); });
      watching = true;
    }
  } catch (_) {}
  function start() {
    if (live(active)) return;
    if (!watching || typeof fs === 'undefined' || typeof fs?.collection !== 'function') return stop(msg.local);
    const clinic = window.iftClinicId, uid = currentUser?.uid, doctor = userRole === 'doctor';
    if (!uid || auth.currentUser?.uid !== uid || (!doctor && userRole !== 'nurse') ||
        !segment(clinic) || clinic.startsWith('account:') || (boundClinic && clinic !== boundClinic)) return stop(msg.scope);
    boundClinic = clinic;
    const names = Object.keys(tables).concat(doctor ? ['finance', 'settings'] : []);
    const base = fs.collection('clinics').doc(clinic);
    const cols = names.map(name => ({name, ref: base.collection(name), write: doctor || nurseWrites.has(name),
      local: local(name), rows: new Map(), writes: new Map(), wait: new Map()}));
    if (cols.some(c => typeof c.ref?.onSnapshot !== 'function')) return stop(msg.local);
    const s = active = {uid, role: userRole, doctor, key: KEY, root: db, store: fs, clinic, cols, off: [], pending: 0};
    refresh(s);
    for (const c of cols) {
      if (!live(s)) break;
      const next = snap => snapshot(s, c, snap), fail = () => { if (live(s)) stop(msg.failed); };
      const off = [1, 2].includes(c.ref.onSnapshot.length) ? c.ref.onSnapshot(next, fail) :
        c.ref.onSnapshot({includeMetadataChanges: true}, next, fail);
      if (typeof off !== 'function') { stop(msg.local); break; }
      if (live(s)) s.off.push(off); else off();
    }
  }
  for (const event of ['online', 'offline']) window.addEventListener?.(event, () => {
    const s = active;
    if (!live(s)) return;
    if (offline()) for (const c of s.cols) c.fresh = false;
    refresh(s);
  });
  const show = window.showApp;
  window.showApp = function (...args) {
    const result = show.apply(this, args);
    try { start(); } catch (_) { stop(msg.local); }
    return result;
  };
})();
