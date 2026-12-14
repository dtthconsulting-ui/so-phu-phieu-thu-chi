// Cấu hình Firebase của ứng dụng (lấy trong Firebase console → Project settings → Your apps → Web app).
// Các giá trị này không phải mật khẩu: Firebase thiết kế để công khai, dữ liệu được bảo vệ bằng firestore.rules.
// Để trống apiKey thì ứng dụng chạy ở chế độ một máy (lưu trong trình duyệt).
window.FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
