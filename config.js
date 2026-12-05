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

// 3) Các vai trò (key không dấu, đừng đổi key sau khi đã có người check in)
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
    img: "assets/brosis.png",
    desc: "Anh/Chị đồng hành · Hỗ trợ · Kết nối",
  },
  tansinhvien: {
    label: "TÂN SINH VIÊN",
    color: "#C99206",
    img: "assets/tansinhvien.png",
    desc: "Thế hệ mới · Khám phá · Hòa nhập",
  },
  cuubrosis: {
    label: "CỰU BROSIS",
    color: "#6E3B82",
    img: "assets/cuubrosis.png",
    desc: "Thế hệ trước · Truyền lửa · Luôn ủng hộ",
  },
  khach: {
    label: "KHÁCH",
    color: "#2F5DA8",
    img: "assets/khach.png",
    desc: "Tham dự · Giao lưu · Đồng hành ngắn hạn",
  },
};
