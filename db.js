// Lớp lưu trữ: Firebase Realtime Database nếu đã cấu hình, ngược lại chế độ demo (localStorage).
import { firebaseConfig } from "./config.js";

export const DEMO = !firebaseConfig.apiKey;
const KEY = "phoenix_demo_checkins";

let fb = null;
async function firebase() {
  if (fb) return fb;
  const app = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js");
  const db = await import("https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js");
  const database = db.getDatabase(app.initializeApp(firebaseConfig));
  fb = { db, database, ref: db.ref(database, "checkins") };
  return fb;
}

function demoList() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}

export async function addCheckin(name, role) {
  const item = { name: name.trim().slice(0, 40), role, ts: Date.now() };
  if (DEMO) {
    item.id = "d" + item.ts + Math.random().toString(36).slice(2, 6);
    const list = demoList(); list.push(item);
    localStorage.setItem(KEY, JSON.stringify(list));
    try { new BroadcastChannel("phoenix").postMessage(item); } catch {}
    return item;
  }
  const { db, database, ref } = await firebase();
  db.goOnline(database);
  const r = await db.push(ref, item);
  db.goOffline(database);   // điện thoại gửi xong thì ngắt, để không chiếm suất kết nối của gói miễn phí
  return { ...item, id: r.key };
}

// Gọi cb(item) cho từng người đã check in và mỗi người mới.
export async function onCheckin(cb) {
  if (DEMO) {
    demoList().forEach(cb);
    try { new BroadcastChannel("phoenix").onmessage = (e) => cb(e.data); } catch {}
    return;
  }
  const { db, ref } = await firebase();
  db.onChildAdded(ref, (snap) => cb({ id: snap.key, ...snap.val() }));
}
