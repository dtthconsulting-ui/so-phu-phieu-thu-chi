# Sổ phụ ngân hàng → Phiếu thu / chi tiền gửi (bản web)

Ứng dụng web chạy trên trình duyệt: tải danh mục (khách hàng, nhà cung cấp, nhân viên, NVL, định mức, báo cáo bán hàng), đọc sổ phụ ngân hàng (Excel/PDF, nhiều mẫu ngân hàng), lập phiếu thu / chi tiền gửi, lệnh sản xuất, phiếu nhập / xuất kho và xuất Excel để nhập vào phần mềm kế toán (ASP, MISA).

- Giao diện: `index.html` (GitHub Pages phục vụ trực tiếp).
- Đăng nhập & dữ liệu: Firebase Authentication (email + mật khẩu) và Cloud Firestore.
- Phân quyền: `firestore.rules` (máy chủ kiểm tra quyền theo người dùng và theo công ty).

## Cài đặt Firebase (làm một lần)

1. Vào https://console.firebase.google.com → **Add project** (tắt Google Analytics cũng được).
2. **Build → Authentication → Get started → Sign-in method → Email/Password → Enable**.
3. **Build → Firestore Database → Create database** → chọn vị trí `asia-southeast1` (Singapore) → **Production mode**.
4. Tab **Rules** của Firestore: dán nội dung file `firestore.rules`, thay `ADMIN_EMAIL` bằng email Admin (chữ thường) → **Publish**.
5. **Project settings (bánh răng) → General → Your apps → Web (</>)** → đặt tên → **Register app** → sao chép khối `firebaseConfig`, điền vào `config.js`.
6. **Authentication → Settings → Authorized domains → Add domain**: thêm tên miền GitHub Pages (VD `dtthconsulting-ui.github.io`).
7. Mở link ứng dụng, bấm **Tạo tài khoản** bằng đúng email Admin ở bước 4.

## Thêm người dùng

Admin bấm **Quản lý người dùng** → nhập họ tên, email → **Tạo tài khoản**: Firebase gửi email để người dùng tự đặt mật khẩu. Tích quyền, chọn công ty → **Lưu phân quyền**.
