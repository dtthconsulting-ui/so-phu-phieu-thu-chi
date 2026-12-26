// Kiểm thử quy tắc bảo mật (GitHub Actions). RULES chọn tệp quy tắc, BUOC=1 là bản chưa chặn.
import test, { before, after } from 'node:test'; import fs from 'node:fs';
import { initializeTestEnvironment, assertFails as no, assertSucceeds as ok } from '@firebase/rules-unit-testing';
import { doc, getDoc, getDocs, setDoc, deleteDoc, collection, query, where, Timestamp } from 'firebase/firestore';
const B1 = process.env.BUOC === '1'; let env; const as = (u, v = true) => env.authenticatedContext('u-' + u, { email: u + '@d.vn', email_verified: v }).firestore();
const P = { co: true, up: true, del: true, bank: true, prod: true }, cu = Timestamp.fromMillis(Date.now() - 1000), sau = Timestamp.fromMillis(Date.now() + 864e5);
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-sophu', firestore: { rules: fs.readFileSync(process.env.RULES, 'utf8').replaceAll('ADMIN_EMAIL_1', 'tong1@d.vn').replaceAll('ADMIN_EMAIL_2', 'tong2@d.vn'), host: '127.0.0.1', port: 8080 } }); await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (c) => { const f = c.firestore();
    const q = (u, x = {}) => setDoc(doc(f, 'dtth_access', u + '@d.vn'), { role: 'editor', until: null, locked: false, org: 'dtth', orgKind: 'internal', name: '', ...x }), a = (u, cos, perm = P, email = u + '@d.vn') => setDoc(doc(f, 'acl', 'u-' + u), { email, name: u, perm, cos });
    for (const k of ['a', 'b']) { await setDoc(doc(f, 'companies', k), { id: k, by: 'u-x' }); await setDoc(doc(f, `companies/${k}/docs/1`), { v: 1 }); await setDoc(doc(f, `companies/${k}/files/1`), { v: 1 }); }
    await q('nv', { until: sau }); await a('nv', ['*']); await q('mot'); await a('mot', ['a'], { up: true }); await q('het', { until: cu }); await a('het', ['*']); await q('xem', { role: 'viewer' }); await a('xem', ['*']); await q('khoa', { locked: true }); await a('khoa', ['*']);
    await a('chuacap', ['*']); await q('chuagiao'); await q('khach', { orgKind: 'service' }); await a('khach', ['*', 'b']); await q('qt', { role: 'admin' }); await q('qthet', { role: 'admin', until: cu }); await q('khachqt', { role: 'admin', orgKind: 'rent' }); await a('khachqt', ['b']); await q('muon'); await a('muon', ['*'], P, 'khac@d.vn'); }); });
after(() => env.cleanup());
const doc1 = async (u, k, f, v) => { const d = as(u, v); await f(getDoc(doc(d, 'companies', k))); await f(getDocs(collection(d, `companies/${k}/docs`))); await f(getDoc(doc(d, `companies/${k}/files/1`))); };
const ghi = async (u, k, f, v) => { const d = as(u, v); await f(setDoc(doc(d, `companies/${k}/docs/2`), { v: 2 })); await f(setDoc(doc(d, `companies/${k}/files/2`), { v: 2 })); };
const ds = (u, v) => getDocs(collection(as(u, v), 'companies'));
test('Quản trị tổng đủ quyền, nhận và gửi được bảng quyền', async () => { for (const u of ['tong1', 'tong2']) { await doc1(u, 'a', ok); await ghi(u, 'b', ok); await ok(ds(u)); await ok(getDoc(doc(as(u), 'adminProbe/x'))); await ok(getDocs(collection(as(u), 'acl'))); await ok(getDocs(collection(as(u), 'dtth_access'))); await ok(setDoc(doc(as(u), 'dtth_access/z@d.vn'), { role: 'editor', until: null, locked: false })); await ok(deleteDoc(doc(as(u), 'dtth_access/z@d.vn'))); } await no(getDoc(doc(as('tong1', false), 'adminProbe/x'))); });
test('Người đang dùng làm việc bình thường, kể cả khi email chưa xác minh', async () => { for (const v of [true, false]) { await doc1('nv', 'a', ok, v); await ghi('nv', 'b', ok, v); await ok(ds('nv', v)); await ok(setDoc(doc(as('nv', v), 'companies/moi' + v), { by: 'u-nv' })); await ok(deleteDoc(doc(as('nv', v), 'companies/moi' + v))); await ok(getDoc(doc(as('nv', v), 'dtth_access/nv@d.vn'))); await ok(setDoc(doc(as('nv', v), 'users/u-nv/priv/cfg'), { cur: 'a' })); await ok(getDocs(query(collection(as('nv', v), 'companies'), where('by', '==', 'u-nv')))); } });
test('Chỉ thấy công ty được giao', async () => { await doc1('mot', 'a', ok); await ghi('mot', 'a', ok); await doc1('mot', 'b', no); await ghi('mot', 'b', no); await no(ds('mot')); await no(setDoc(doc(as('mot'), 'companies/a'), { by: 'u-x' })); await ok(getDocs(query(collection(as('mot'), 'companies'), where('by', '==', 'u-mot')))); });
test('Không ai tự nâng quyền', async () => { const x = { role: 'admin', until: null, locked: false, orgKind: 'internal' }; for (const u of ['nv', 'mot', 'la', 'chuagiao']) { await no(setDoc(doc(as(u), 'dtth_access', u + '@d.vn'), x)); await no(setDoc(doc(as(u), 'acl', 'u-' + u), { perm: P, cos: ['*'] })); await no(getDocs(collection(as(u), 'dtth_access'))); await no(getDoc(doc(as(u), 'adminProbe/x'))); } await no(doc1('la', 'a', ok).catch((e) => Promise.reject(e))); });
test('Bước 2: thời hạn, khóa, khách', { skip: B1 }, async () => {
  for (const u of ['het', 'xem']) { await doc1(u, 'a', ok); await ok(ds(u)); await ghi(u, 'a', no); await no(setDoc(doc(as(u), 'companies/a'), { by: 'u-x' })); await no(setDoc(doc(as(u), 'companies/n' + u), { by: 'u-' + u })); }
  for (const u of ['khoa', 'chuacap', 'chuagiao', 'muon']) { await doc1(u, 'a', no); await ghi(u, 'a', no); await no(ds(u)); }
  await doc1('khach', 'b', ok); await ghi('khach', 'b', ok); await doc1('khach', 'a', no); await no(ds('khach')); await doc1('khachqt', 'b', ok); await doc1('khachqt', 'a', no); await no(getDocs(collection(as('khachqt'), 'acl')));
  await doc1('qt', 'a', ok); await ghi('qt', 'a', ok); await ok(ds('qt')); await ok(setDoc(doc(as('qt'), 'acl/u-chuagiao'), { email: 'chuagiao@d.vn', perm: P, cos: ['a'] })); await no(setDoc(doc(as('qt'), 'dtth_access/qt@d.vn'), { role: 'admin', until: null, locked: false })); await doc1('chuagiao', 'a', ok);
  await doc1('qthet', 'a', ok); await ghi('qthet', 'a', no); await no(setDoc(doc(as('qthet'), 'acl/u-nv'), { cos: [] })); await no(getDoc(doc(as('qt', false), 'adminProbe/x')));
  await no(getDoc(doc(as('tong2', false), 'adminProbe/x'))); const p = (u, v, e) => setDoc(doc(as(u, v), 'pending', 'u-' + u), { email: e || u + '@d.vn' }); await ok(p('la', true)); await no(p('la2', false)); await no(p('la', true, 'tong1@d.vn')); });
test('Người dùng tự thêm công ty khách hàng: chỉ mình và Quản trị thấy', { skip: B1 }, async () => {
  const m = as('mot'), c = doc(m, 'companies/cm');
  await no(setDoc(doc(m, 'companies/cg'), { by: 'u-nv' }));
  await ok(setDoc(c, { id: 'cm', name: 'KH cua mot', by: 'u-mot' })); await ok(getDoc(c));
  await ok(getDocs(query(collection(m, 'companies'), where('by', '==', 'u-mot'))));
  await ok(setDoc(doc(m, 'companies/cm/docs/co_x'), { v: 1 })); await ok(setDoc(doc(m, 'companies/cm/files/1'), { v: 1 })); await ok(deleteDoc(doc(m, 'companies/cm/docs/co_x')));
  await ok(setDoc(c, { id: 'cm', name: 'KH cua mot 2', by: 'u-mot' })); await no(setDoc(c, { id: 'cm', by: 'u-nv' }));
  for (const u of ['chuagiao', 'khach', 'xem']) { const d = as(u); if (u !== 'xem') await doc1(u, 'cm', no); await ghi(u, 'cm', no); await no(setDoc(doc(d, 'companies/cm'), { by: 'u-mot', name: 'x' })); await no(deleteDoc(doc(d, 'companies/cm'))); }
  await doc1('tong1', 'cm', ok); await doc1('qt', 'cm', ok); await doc1('nv', 'cm', ok);
  await no(setDoc(doc(as('xem'), 'companies/cx'), { by: 'u-xem' })); await no(setDoc(doc(as('het'), 'companies/ch'), { by: 'u-het' }));
  await ok(deleteDoc(c));
});
