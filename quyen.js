// Quyền và thời hạn do app Phân quyền DTTH gửi sang. Đây là phần hiển thị, việc chặn thật nằm ở firestore.rules.
window.DTTH=(()=>{
function evaluate(doc, now = Date.now()) {
  if (!doc) return { ok: false, canWrite: false, state: 'none', message: 'Tài khoản chưa được cấp quyền dùng ứng dụng này.' };
  const u = doc.until;
  const until = u == null ? null : typeof u.toMillis === 'function' ? u.toMillis() : typeof u === 'number' ? u : Date.parse(u);
  const base = { role: doc.role, until, org: doc.org, orgKind: doc.orgKind ?? doc.org_kind, name: doc.name };
  if (doc.locked !== false) return { ...base, ok: false, canWrite: false, state: 'locked', message: 'Tài khoản đang bị khóa. Hãy liên hệ DTTH.' };
  const day = until && new Date(until - 1).toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric' });
  if (until !== null && !(now < until)) return { ...base, ok: true, canWrite: false, state: 'expired', message: `Đã hết hạn ngày ${day}. Bạn vẫn xem và xuất được dữ liệu, chưa thêm hoặc sửa được cho đến khi gia hạn.` };
  const left = until === null ? null : Math.ceil((until - now) / 864e5);
  return { ...base, ok: true, canWrite: doc.role === 'admin' || doc.role === 'editor', left, state: left !== null && left <= 15 ? 'soon' : 'active',
    message: left !== null && left <= 15 ? `Còn ${left} ngày sử dụng, đến hết ${day}.` : '' };
}
function banner(s) {
  let el = document.getElementById('dtth-term');
  if (!s.message) { el?.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'dtth-term'; el.setAttribute('role', 'status'); document.body.prepend(el); }
  el.style.cssText = 'padding:10px 16px;font:600 14px/1.4 system-ui,sans-serif;text-align:center;' + (s.state === 'soon' ? 'background:#fff1c9;color:#4a3500' : 'background:#b3301c;color:#fff');
  el.textContent = s.message;
}
return{evaluate,banner};
})();
