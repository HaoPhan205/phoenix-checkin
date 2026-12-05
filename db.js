// Lớp lưu trữ: Firebase Realtime Database nếu đã cấu hình, ngược lại chế độ demo (localStorage).
import { firebaseConfig } from "./config.js";

export const DEMO = !firebaseConfig.apiKey;
const KEY = "phoenix_demo_checkins";
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";

let fb = null;
let listening = false;   // trang đang nghe real-time thì không được ngắt kết nối
async function firebase() {
  if (fb) return fb;
  const app = await import(SDK + "firebase-app.js");
  const db = await import(SDK + "firebase-database.js");
  const fbApp = app.initializeApp(firebaseConfig);
  const database = db.getDatabase(fbApp);
  fb = { app: fbApp, db, database, ref: db.ref(database, "checkins") };
  return fb;
}

function demoList() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
function demoSave(list) { localStorage.setItem(KEY, JSON.stringify(list)); }
function demoSend(msg) { try { new BroadcastChannel("phoenix").postMessage(msg); } catch {} }

export async function addCheckin(name, role, gender) {
  const item = { name: name.trim().slice(0, 40), role, ts: Date.now() };
  if (gender === "nam" || gender === "nu") item.gender = gender;
  if (DEMO) {
    item.id = "d" + item.ts + Math.random().toString(36).slice(2, 6);
    const list = demoList(); list.push(item); demoSave(list);
    demoSend({ op: "add", item });
    return item;
  }
  const { db, database, ref } = await firebase();
  db.goOnline(database);
  const r = await db.push(ref, item);
  if (!listening) db.goOffline(database);   // điện thoại gửi xong thì ngắt, để không chiếm suất kết nối của gói miễn phí
  return { ...item, id: r.key };
}

// Gọi cb(item) cho từng người đã check in và mỗi người mới; onRemove(id) khi admin xoá,
// onChange(item) khi admin sửa tên/vai trò.
export async function onCheckin(cb, onRemove = () => {}, onChange = () => {}) {
  if (DEMO) {
    demoList().forEach(cb);
    try {
      new BroadcastChannel("phoenix").onmessage = ({ data }) => {
        if (data?.op === "add") cb(data.item);
        else if (data?.op === "remove") onRemove(data.id);
        else if (data?.op === "change") onChange(data.item);
        else if (data?.op === "spot") demoSpotCb?.(data.spot);
        else if (data?.op === "draw") demoDrawCb?.(data.draw);
      };
    } catch {}
    return;
  }
  const { db, database, ref } = await firebase();
  listening = true;
  // Gói miễn phí Firebase chỉ ~100 kết nối cùng lúc. Trang bị ẩn (khoá máy, đổi app) quá 30 giây
  // thì ngắt, mở lại thì nối tiếp: điện thoại khách xem sảnh không giành suất của màn hình chiếu.
  let offT = 0;
  document.addEventListener("visibilitychange", () => {
    clearTimeout(offT);
    if (document.hidden) offT = setTimeout(() => db.goOffline(database), 30000);
    else db.goOnline(database);
  });
  db.onChildAdded(ref, (snap) => cb({ id: snap.key, ...snap.val() }));
  db.onChildRemoved(ref, (snap) => onRemove(snap.key));
  db.onChildChanged(ref, (snap) => onChange({ id: snap.key, ...snap.val() }));
}

// ---------- Dành cho trang admin ----------
export async function removeCheckin(id) {
  if (DEMO) {
    demoSave(demoList().filter((x) => x.id !== id));
    demoSend({ op: "remove", id });
    return;
  }
  const { db, database } = await firebase();
  await db.remove(db.ref(database, "checkins/" + id));
}

// patch: { name?, role?, gender? }
export async function updateCheckin(id, patch) {
  const clean = {};
  if (patch.name != null) clean.name = String(patch.name).trim().slice(0, 40);
  if (patch.role != null) clean.role = patch.role;
  if (patch.gender === "nam" || patch.gender === "nu") clean.gender = patch.gender;
  if (DEMO) {
    const list = demoList();
    const item = list.find((x) => x.id === id);
    if (!item) return;
    Object.assign(item, clean); demoSave(list);
    demoSend({ op: "change", item });
    return item;
  }
  const { db, database } = await firebase();
  await db.update(db.ref(database, "checkins/" + id), clean);
}

export async function clearCheckins() {
  if (DEMO) {
    const ids = demoList().map((x) => x.id);
    demoSave([]);
    ids.forEach((id) => demoSend({ op: "remove", id }));
    return;
  }
  const { db, ref } = await firebase();
  await db.remove(ref);
}

// ---------- Danh sách thành viên (chỉ admin đọc/ghi) ----------
// Mỗi thành viên: { name, role, gender? }. Lưu ở "members" để lễ tân tìm tên và check in nhanh.
const MKEY = "phoenix_demo_members";
let demoMembersCb = null;
function demoMembers() { try { return JSON.parse(localStorage.getItem(MKEY) || "{}"); } catch { return {}; } }
function demoMembersSave(m) { localStorage.setItem(MKEY, JSON.stringify(m)); demoMembersCb?.(m); }
function cleanMember(x) {
  const m = { name: String(x.name || "").replace(/\s+/g, " ").trim().slice(0, 40), role: x.role };
  if (x.gender === "nam" || x.gender === "nu") m.gender = x.gender;
  return m;
}

// cb({ id: {name, role, gender?}, ... }) mỗi khi danh sách đổi
export async function onMembers(cb) {
  if (DEMO) { demoMembersCb = cb; cb(demoMembers()); return; }
  const { db, database } = await firebase();
  db.onValue(db.ref(database, "members"), (snap) => cb(snap.val() || {}));
}

export async function addMembers(list) {
  const items = list.map(cleanMember).filter((m) => m.name);
  if (DEMO) {
    const m = demoMembers();
    for (const x of items) m["m" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7)] = x;
    return demoMembersSave(m);
  }
  const { db, database } = await firebase();
  const ref = db.ref(database, "members"), updates = {};
  for (const x of items) updates[db.push(ref).key] = x;
  await db.update(ref, updates);
}

export async function setMember(id, rec) {
  if (DEMO) { const m = demoMembers(); m[id] = cleanMember(rec); return demoMembersSave(m); }
  const { db, database } = await firebase();
  await db.set(db.ref(database, "members/" + id), cleanMember(rec));
}

export async function removeMember(id) {
  if (DEMO) { const m = demoMembers(); delete m[id]; return demoMembersSave(m); }
  const { db, database } = await firebase();
  await db.remove(db.ref(database, "members/" + id));
}

export async function clearMembers() {
  if (DEMO) return demoMembersSave({});
  const { db, database } = await firebase();
  await db.remove(db.ref(database, "members"));
}

// ---------- Vương miện: admin chọn 1 người để tôn vinh trên sảnh ----------
// spotlight = { id, ts, msg? } hoặc null
const SKEY = "phoenix_demo_spotlight";
let demoSpotCb = null;
export async function onSpotlight(cb) {
  if (DEMO) {
    demoSpotCb = cb;
    try { cb(JSON.parse(localStorage.getItem(SKEY) || "null")); } catch { cb(null); }
    return;
  }
  const { db, database } = await firebase();
  db.onValue(db.ref(database, "spotlight"), (snap) => cb(snap.val()));
}
export async function setSpotlight(id, msg) {
  const spot = id ? { id, ts: Date.now(), ...(msg ? { msg: String(msg).trim().slice(0, 80) } : {}) } : null;
  if (DEMO) {
    if (spot) localStorage.setItem(SKEY, JSON.stringify(spot)); else localStorage.removeItem(SKEY);
    demoSend({ op: "spot", spot }); demoSpotCb?.(spot);
    return;
  }
  const { db, database } = await firebase();
  await db.set(db.ref(database, "spotlight"), spot);
}

// ---------- Quay số may mắn ----------
// draw = { cur?: {id, ts, prize?}, winners?: {id: {ts, prize?}}, skipped?: {id: true} }
const DKEY = "phoenix_demo_draw";
let demoDrawCb = null;
function demoDraw() { try { return JSON.parse(localStorage.getItem(DKEY) || "{}") || {}; } catch { return {}; } }
export async function onDraw(cb) {
  if (DEMO) {
    demoDrawCb = cb; cb(demoDraw());   // tin từ tab khác đi qua kênh mở trong onCheckin
    return;
  }
  const { db, database } = await firebase();
  db.onValue(db.ref(database, "draw"), (snap) => cb(snap.val() || {}));
}
// updates: { "cur": {...} | null, "winners/<id>": {...} | null, "skipped/<id>": true | null, "winners": null, ... }
export async function updateDraw(updates) {
  if (DEMO) {
    const d = demoDraw();
    for (const [path, v] of Object.entries(updates)) {
      const keys = path.split("/"); let o = d;
      for (const k of keys.slice(0, -1)) o = o[k] ??= {};
      if (v == null) delete o[keys.at(-1)]; else o[keys.at(-1)] = v;
    }
    localStorage.setItem(DKEY, JSON.stringify(d));
    demoSend({ op: "draw", draw: d }); demoDrawCb?.(d);
    return;
  }
  const { db, database } = await firebase();
  await db.update(db.ref(database, "draw"), updates);
}

let authMod = null;
async function auth() {
  const { app } = await firebase();
  authMod ??= await import(SDK + "firebase-auth.js");
  return { a: authMod, auth: authMod.getAuth(app) };
}

// cb(user | null, isAdmin). Chế độ demo: luôn coi là admin.
export async function onAdminAuth(cb) {
  if (DEMO) { await null; return cb({ email: "demo", uid: "demo" }, true); }   // chờ trang khởi tạo xong
  const { a, auth: au } = await auth();
  const { db, database } = await firebase();
  a.onAuthStateChanged(au, async (user) => {
    if (!user) return cb(null, false);
    let ok = false;
    try { ok = (await db.get(db.ref(database, "admins/" + user.uid))).val() === true; } catch {}
    cb(user, ok);
  });
}

export async function adminSignIn(email, password) {
  const { a, auth: au } = await auth();
  await a.signInWithEmailAndPassword(au, email, password);
}

export async function adminSignOut() {
  if (DEMO) return;
  const { a, auth: au } = await auth();
  await a.signOut(au);
}
