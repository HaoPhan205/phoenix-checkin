# Web check in · Gala Tổng Kết Nhà Phoenix

| Trang | Đường dẫn | Dùng cho |
|---|---|---|
| Check in | `ten-mien.vercel.app/` (hoặc `/checkin`) | Khách mở trên điện thoại (quét QR) |
| Sảnh chờ | `ten-mien.vercel.app/lobby` (hoặc `/sanh`) | Chiếu lên màn LED / máy chiếu |
| Quản lý | `ten-mien.vercel.app/admin` | Ban tổ chức: thêm, xoá, sửa tên/vai trò, tải CSV |

Cấu trúc thư mục:

```
index.html           trang check in
lobby.html           trang sảnh chờ real-time
admin.html           trang quản lý (cần đăng nhập)
config.js            ← chỗ DUY NHẤT cần sửa: Firebase, tên chương trình, vai trò
db.js                kết nối Firebase (không cần đụng)
assets/*.png         8 hình gà (thay hình xịn thì giữ nguyên tên file)
vercel.json          cấu hình Vercel
database.rules.json  luật bảo mật cho Firebase (dán ở bước 1)
```

---

## Bước 1 · Tạo Firebase (khoảng 5 phút, miễn phí)

1. Vào https://console.firebase.google.com → **Add project / Tạo dự án** → đặt tên (vd `phoenix-gala`) → có thể tắt Google Analytics → Create.
2. Menu trái **Build → Realtime Database → Create database**
   - Location: **Singapore (asia-southeast1)** cho nhanh.
   - Chọn **Start in locked mode** → Enable.
3. Trong Realtime Database, mở tab **Rules**, xoá hết, dán nội dung file `database.rules.json` → **Publish**.
4. Bấm ⚙️ **Project settings** → kéo xuống **Your apps** → bấm biểu tượng **`</>`** (Web) → đặt tên app → Register.
5. Firebase hiện đoạn `const firebaseConfig = { ... }`. Copy các giá trị dán vào `config.js`.
   - Phải có dòng **`databaseURL`**. Nếu thiếu, lấy link ở đầu trang Realtime Database
     (dạng `https://phoenix-gala-default-rtdb.asia-southeast1.firebasedatabase.app`).

> Chưa điền Firebase thì web chạy **chế độ demo**: chỉ đồng bộ giữa các tab trên cùng một trình duyệt, đủ để thử giao diện.

## Bước 1b · Tạo tài khoản admin (cho trang `/admin`)

1. Firebase Console → **Build → Authentication → Get started** → tab **Sign-in method** → bật **Email/Password**.
2. Tab **Users → Add user** → nhập email + mật khẩu cho ban tổ chức.
3. Mở `ten-mien.vercel.app/admin`, đăng nhập. Trang sẽ báo "chưa có quyền" kèm **UID**, copy UID đó.
4. Realtime Database → tab **Data** → bấm **+** ở gốc: key `admins`, bên trong thêm key là UID, giá trị `true` → Add. Tải lại `/admin`.

Muốn thêm admin khác thì lặp lại bước 2–4. Chỉ tài khoản có trong `admins` mới xoá/sửa được, người khác chỉ check in được.

> Đã dán rules ở bước 1 từ bản cũ thì **dán lại** nội dung `database.rules.json` mới rồi Publish.

## Bước 2 · Deploy lên Vercel

**Cách A: qua GitHub (không cần cài gì)**
1. Tạo repo mới trên https://github.com/new (để Private cũng được).
2. Bấm **uploading an existing file**, kéo **toàn bộ nội dung thư mục** (không phải thư mục cha) vào → Commit.
3. Vào https://vercel.com/new → đăng nhập bằng GitHub → **Import** repo vừa tạo.
4. Framework Preset: **Other**, để trống Build Command → **Deploy**.
5. Muốn link đẹp: Project → Settings → Domains → đổi thành vd `phoenix-gala.vercel.app`.

Mỗi lần sửa file trên GitHub, Vercel tự deploy lại.

**Cách B: dùng dòng lệnh**
```bash
npm i -g vercel
cd phoenix-checkin
vercel --prod
```

## Bước 3 · Thử trước ngày gala

- Mở `/lobby` trên laptop, mở `/` trên điện thoại → check in → gà rơi xuống sảnh kèm thông báo tên.
- Ở trang sảnh chờ:
  - **Nút "Bắt đầu trình chiếu"**, phím **F** hoặc **nhấp đúp**: bật/tắt toàn màn hình. Khi trình chiếu, mọi nút và chữ hướng dẫn được ẩn, chuột ẩn, máy được giữ không tắt màn hình. Bấm **Esc** để thoát.
  - **T**: thả thêm gà thử (chỉ hiện trên máy đó, không lưu) để xem màn hình đông người trông thế nào.
  - **Y**: cho một cặp gà tương tác ngay. **1** trò chuyện · **2** đấm nhau · **3** đập tay · **4** thi nhảy (dùng khi MC muốn "câu" khán giả).
  - Gà tự tương tác mỗi vài giây: gặp nhau giữa sảnh rồi trò chuyện bằng bong bóng thoại, đấm nhau (đám mây bụi, lông bay, một con bị choáng 💫), đập tay hoặc thi nhảy. Sảnh càng đông thì càng nhiều cặp tương tác cùng lúc (tối đa 4).
  - **Tiết mục luân phiên** (cứ 15–24 giây một tiết mục, chạy hết các tiết mục rồi mới lặp; tên tiết mục hiện ở dưới sảnh, bối cảnh đổi theo tiết mục). Trong đó có 9 tiết mục đầu: Dance Battle Brother–Sister, Mentor bất ngờ quẩy, Tân sinh viên nhập hội, Phoenix DJ, Hội cựu trở lại, Chuyến tàu Phoenix, Flashmob, Phoenix Selfie (có photobomb), Quẩy bung nóc; và các mini-game như Kéo co (khán giả dạt hai bên cổ vũ), Đua gà, Đá bóng, Ném rổ, Đua vòng, Catwalk, Đập chuột, Đoán số, Karaoke… Phím **Z**: chạy tiết mục kế; **A S D G H J K L X**: chạy đúng 9 tiết mục đầu theo thứ tự trên. Phím **Q**: thử một minigame ngẫu nhiên; **Shift+1** đến **Shift+8**: thử đúng từng minigame theo thứ tự 1 Đại chiến, 2 Đua gà, 3 Đèn sân khấu, 4 Phượng hoàng tái sinh, 5 Đập trứng vàng, 6 Tranh ghế, 7 Máy gắp, 8 Máy xèng. Các phím thử không ghi gì vào Firebase và tự ẩn kết quả sau 4 giây.
  - **7 sắc cầu vồng**: cứ 8–14 giây, một con gà ngẫu nhiên đổi màu cầu vồng cả thân lẫn tên trong 6 giây. Phím **R** để bật ngay.
  - Câu thoại nằm trong `lobby.html`, tìm `const CHATS`, `TAUNTS`, `AFTER_FIGHT`, `SOLO` để sửa hoặc thêm câu.
- Mã QR ở góc sảnh tự trỏ về trang check in của tên miền đang dùng. Tắt bằng `showQR: false` trong `config.js`.

## Bước 4 · Xoá dữ liệu thử trước khi mở cửa

Vào `/admin` → **Xoá tất cả** (gõ `XOA` để xác nhận). Gà trên sảnh chờ tự biến mất, không cần tải lại.

## Ghi chú

- Mỗi điện thoại nhớ người đã check in; bấm "Check in cho người khác" để check in tiếp trên cùng máy (dùng cho bàn lễ tân).
- Sảnh chờ tự thu nhỏ gà khi đông người. Ai check in trước lúc mở trang sảnh thì xuất hiện luôn, không có thông báo; ai check in sau thì rơi xuống kèm pháo lửa.
- Đổi tên chương trình, dòng phụ, màu, tên vai trò: sửa trong `config.js`.
- Có **8 lựa chọn** khi check in (`CHOICES` trong `config.js`): Mentor, Brother, Sister, Cựu Brother, Cựu Sister, Tân sinh viên nam/nữ, Khách mời. Chúng thuộc **5 nhóm** (`ROLES`). Hình gà lấy theo lựa chọn; thanh đếm ở đáy sảnh chờ đếm theo nhóm, trang admin đếm theo từng lựa chọn.
- Trang `/admin` có 4 tab:
  - **Lễ tân**: gõ tên thành viên (không dấu cũng được) rồi bấm **Check in**; còn đúng 1 người khớp thì bấm **Enter**. Check in nhầm thì bấm **Hoàn tác** trên thông báo. Khách không có trong danh sách thì nhập ở ô **Khách ngoài danh sách**.
  - **Trong sảnh**: đổi vai trò, sửa tên, xoá từng người, **Tải CSV**, **Dọn sạch sảnh**.
  - **Quay số**: trong lưới **Chọn minigame** chọn một trong 8 kiểu: 🥊 Đại chiến gà, 🏁 Đua gà, 🔦 Đèn sân khấu, 🔥 Phượng hoàng tái sinh, 🥚 Đập trứng vàng, 🪑 Tranh ghế, 🕹️ Máy gắp gà, 🎰 Máy xèng; hoặc 🎲 **Ngẫu nhiên** (bốc một kiểu bất kỳ, không trùng kiểu vừa quay). Trang admin nhớ kiểu đã chọn. Nhập tên giải (không bắt buộc), chọn nhóm, bấm **Bắt đầu: tên kiểu**. Sảnh chạy đúng kiểu đó, bản đầy đủ khoảng 13–20 giây. Kiểu nào cũng cho cả sảnh cùng chơi, không chỉ vài con lên sân. Người trúng do admin bốc trước, kiểu nào cũng kết thúc đúng người đó, và trang admin đếm ngược rồi hiện tên đúng lúc sảnh công bố. Kết quả hiện to trên sảnh và giữ nguyên tới khi admin bấm tiếp. Sau đó bấm:
    - **Nhận giải**: người trúng có mặt, ghi nhận rồi dừng.
    - **Nhận giải & quay tiếp**: ghi nhận và quay luôn lượt kế bằng kiểu đang chọn (giải lấy theo ô tên giải, đổi trước khi bấm).
    - **Vắng · đổi người**: người trúng không có mặt, sảnh chạy lại bản nhanh (khoảng 7–11 giây) cùng kiểu để chọn người khác, giữ nguyên giải.
  Người đã trúng hoặc bị đổi không bị chọn lại. Trên sảnh, tên người trúng có 🎁. Bảng người trúng trên trang admin hiện biểu tượng kiểu quay đã dùng. Có nút Copy danh sách trúng giải. Muốn có tiếng "bíp" khi quay thì bấm vào màn sảnh một lần (VD nút Bắt đầu trình chiếu).
  - **Danh sách**: dán danh sách thành viên (mỗi người một dòng, copy từ Google Sheets được), có thể ghi vai trò sau dấu phẩy, VD `Phạm Anh Thư, Sister`. Danh sách lưu trên Firebase, chỉ admin xem được.
  - Thành viên tự check in bằng điện thoại với tên ngắn (VD "Bảo Toàn" cho "Lâm Nguyễn Bảo Toàn") vẫn được tính là đã đến.
- Danh sách thành viên và quay số cần **rules mới**: dán lại `database.rules.json` vào Firebase → Rules → Publish, nếu không sẽ báo "Không có quyền" khi nhập danh sách.
- Gói miễn phí của Firebase chịu được khoảng 100 kết nối cùng lúc. Chỉ có màn sảnh chờ giữ kết nối lâu, điện thoại gửi xong là thôi, nên vài trăm khách vẫn ổn.
