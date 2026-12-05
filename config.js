// ===================== CẤU HÌNH =====================
// 1) Dán cấu hình Firebase của bạn vào đây (xem HUONG-DAN.md, bước 1).
//    Để trống apiKey => web chạy CHẾ ĐỘ DEMO: chỉ đồng bộ giữa các tab
//    trên cùng 1 trình duyệt, dùng để thử trước khi có Firebase.
export const firebaseConfig = {
  apiKey: "AIzaSyDQRX9u52nKwGIPmg8U_Qqny4SabXt4QwY",
  authDomain: "phoenix-gala.firebaseapp.com",
  databaseURL:
    "https://phoenix-gala-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "phoenix-gala",
  storageBucket: "phoenix-gala.firebasestorage.app",
  messagingSenderId: "877762709983",
  appId: "1:877762709983:web:d9be7e6f863e4bec8cdc6a",
};

// 2) Thông tin chương trình
export const EVENT = {
  name: "Gala Tổng Kết Nhà Phoenix",
  subtitle: "Sảnh chờ · Ai đến rồi nè?",
  showQR: true, // hiện mã QR dẫn tới trang check in ở góc sảnh chờ
};

// 3) Các nhóm vai trò (key không dấu, đừng đổi key sau khi đã có người check in).
//    Trên sảnh chờ, tên & bộ đếm hiện theo NHÓM; hình gà lấy theo giới tính (nếu nhóm có chia nam/nữ).
export const ROLES = {
  mentor: {
    label: "MENTOR",
    color: "#9B1C1C",
    img: "assets/mentor.png",
    desc: "Cố vấn · Dẫn dắt · Đồng hành",
  },
  brosis: {
    label: "BROSIS",
    color: "#E0661B",
    gendered: true,
    imgs: { nam: "assets/brother.png", nu: "assets/sister.png" },
    desc: "Anh/Chị đồng hành · Hỗ trợ · Kết nối",
  },
  cuubrosis: {
    label: "CỰU BROSIS",
    color: "#6E3B82",
    gendered: true,
    imgs: { nam: "assets/cuu-brother.png", nu: "assets/cuu-sister.png" },
    desc: "Thế hệ trước · Truyền lửa · Luôn ủng hộ",
  },
  tansinhvien: {
    label: "TÂN SINH VIÊN",
    color: "#C99206",
    gendered: true,
    imgs: { nam: "assets/tsv-nam.png", nu: "assets/tsv-nu.png" },
    desc: "Thế hệ mới · Khám phá · Hòa nhập",
  },
  khach: {
    label: "KHÁCH MỜI",
    color: "#2F5DA8",
    img: "assets/khach.png",
    desc: "Tham dự · Giao lưu · Đồng hành",
  },
};

// 4) Các lựa chọn ở trang check in (thứ tự hiển thị)
export const CHOICES = [
  { label: "MENTOR", role: "mentor" },
  { label: "BROTHER", role: "brosis", gender: "nam" },
  { label: "SISTER", role: "brosis", gender: "nu" },
  { label: "CỰU BROTHER", role: "cuubrosis", gender: "nam" },
  { label: "CỰU SISTER", role: "cuubrosis", gender: "nu" },
  { label: "TÂN SINH VIÊN (NAM)", role: "tansinhvien", gender: "nam" },
  { label: "TÂN SINH VIÊN (NỮ)", role: "tansinhvien", gender: "nu" },
  { label: "KHÁCH MỜI", role: "khach" },
];

export const GENDERS = { nam: "Nam", nu: "Nữ" };

// ---------- Hàm dùng chung ----------
export const roleKey = (role) => (ROLES[role] ? role : "khach");
// Bản ghi cũ không có gender thì coi là nam
export const genderOf = (item) => (item?.gender === "nu" ? "nu" : "nam");
export function imgFor(role, gender) {
  const r = ROLES[roleKey(role)];
  return r.gendered ? r.imgs[gender === "nu" ? "nu" : "nam"] : r.img;
}
export function choiceLabel(role, gender) {
  const k = roleKey(role);
  const c = CHOICES.find((c) => c.role === k && (!ROLES[k].gendered || c.gender === (gender === "nu" ? "nu" : "nam")));
  return c ? c.label : ROLES[k].label;
}

// Minigame quay số trên sảnh. Admin chọn game, sảnh đọc đúng bảng này để chạy đúng thời lượng.
// ms: thời lượng đầy đủ, quickMs: khi bấm "Đổi người" (đánh lại nhanh).
export const GAMES = {
  battle: { name: "Đại chiến gà", emoji: "🥊", ms: 27700, quickMs: 17600, desc: "Cả sảnh đánh loạn xạ, 2 con cuối lên đài" },
  race: { name: "Đua gà", emoji: "🏁", ms: 16000, quickMs: 8000, desc: "Chạy đua vượt nhau, ai về nhất là người trúng" },
  spotlight: { name: "Đèn sân khấu", emoji: "🔦", ms: 14000, quickMs: 7000, desc: "Đèn nhảy từ gà này sang gà khác rồi dừng lại" },
  rebirth: { name: "Phượng hoàng tái sinh", emoji: "🔥", ms: 16000, quickMs: 8000, desc: "Cháy thành tro, rồi hồi sinh rực rỡ" },
  egg: { name: "Đập trứng vàng", emoji: "🥚", ms: 15000, quickMs: 8000, desc: "Đập từng quả, quả vàng cuối cùng nở ra người trúng" },
  chairs: { name: "Tranh ghế", emoji: "🪑", ms: 18000, quickMs: 9000, desc: "Nhạc tắt là tranh ghế, con cuối cùng ngồi ghế thắng" },
  claw: { name: "Máy gắp gà", emoji: "🕹️", ms: 15000, quickMs: 8000, desc: "Gắp cả đám ra ngoài từng lượt, lần cuối gắp trúng người trúng" },
  slot: { name: "Máy xèng", emoji: "🎰", ms: 13000, quickMs: 7000, desc: "3 ô quay, ra 3 hình giống nhau là người trúng" },
};
// Lựa chọn "ngẫu nhiên" chỉ có ở trang admin: admin tự bốc một game khác game vừa chơi.
export const GAME_RANDOM = "random";
