import React, { useEffect, useState } from 'react';
import { getAllUsersApi, createUserApi, updateUserApi, deleteUserApi } from '../services/userService';
import { User, UserRole, ROLE_LABELS } from '../types';
import { Search, Plus, Edit2, Trash2, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';
import { useAuth } from '../contexts/AuthContext';

const ROLE_COLOR: Record<UserRole, string> = {
    ADMIN: 'bg-purple-100 text-purple-700',
    CSGT: 'bg-blue-100 text-blue-700',
    NV_VAN_HANH: 'bg-green-100 text-green-700',
};

const EMPTY_USER: any = { maNguoiDung: '', hoTen: '', email: '', vaiTro: 'CSGT', soDienThoai: '', soHieuCongAn: '', matKhau: '', trangThai: true };

export default function UsersPage() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<any>(EMPTY_USER);
    const [isNew, setIsNew] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');

    const load = () => getAllUsersApi().then(setUsers).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const filtered = users.filter(u =>
        u.hoTen.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase()) ||
        u.maNguoiDung.toLowerCase().includes(search.toLowerCase())
    );

    const openNew = () => { setForm(EMPTY_USER); setIsNew(true); setMsg(''); setOpen(true); };
    const openEdit = (u: User) => { setForm({ ...u, matKhau: '' }); setIsNew(false); setMsg(''); setOpen(true); };

    const handleSave = async () => {
        setSaving(true); setMsg('');
        try {
            if (isNew) await createUserApi(form);
            else await updateUserApi(form.maNguoiDung, form);
            setOpen(false);
            load();
        } catch (e: any) { setMsg(e.message); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (id === currentUser?.maNguoiDung) { alert('Không thể xóa tài khoản của chính mình!'); return; }
        if (!confirm('Xóa cán bộ này?')) return;
        await deleteUserApi(id);
        load();
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Tìm cán bộ..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <Button onClick={openNew} className="gap-2 rounded-xl"><Plus className="w-4 h-4" /> Thêm Cán bộ</Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" /></div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <table className="w-full text-sm">
                        <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                            <tr>
                                <th className="px-4 py-3 text-left">Cán bộ</th>
                                <th className="px-4 py-3 text-left">Vai trò</th>
                                <th className="px-4 py-3 text-left">SĐT</th>
                                <th className="px-4 py-3 text-left">Số hiệu</th>
                                <th className="px-4 py-3 text-left">Trạng thái</th>
                                <th className="px-4 py-3 text-left">Thao tác</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {filtered.length === 0 ? (
                                <tr><td colSpan={6} className="text-center py-12 text-slate-400">Không có cán bộ nào</td></tr>
                            ) : filtered.map(u => (
                                <tr key={u.maNguoiDung} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">{u.hoTen.charAt(0)}</div>
                                            <div>
                                                <p className="font-medium text-slate-800">{u.hoTen}</p>
                                                <p className="text-xs text-slate-400">{u.email}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${ROLE_COLOR[u.vaiTro]}`}>{ROLE_LABELS[u.vaiTro]}</span></td>
                                    <td className="px-4 py-3 text-slate-500">{u.soDienThoai || '—'}</td>
                                    <td className="px-4 py-3 font-mono text-xs text-slate-500">{u.soHieuCongAn || '—'}</td>
                                    <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${u.trangThai ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{u.trangThai ? 'Hoạt động' : 'Vô hiệu'}</span></td>
                                    <td className="px-4 py-3 flex gap-1">
                                        <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => openEdit(u)}><Edit2 className="w-3.5 h-3.5" /></Button>
                                        <Button variant="ghost" size="sm" className="gap-1 text-xs text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(u.maNguoiDung)}><Trash2 className="w-3.5 h-3.5" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader><DialogTitle>{isNew ? 'Thêm Cán bộ mới' : 'Chỉnh sửa Cán bộ'}</DialogTitle></DialogHeader>
                    <div className="space-y-3 mt-2">
                        {isNew && <div><label className="text-xs font-medium text-slate-600">Mã cán bộ *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.maNguoiDung} onChange={e => setForm((p: any) => ({ ...p, maNguoiDung: e.target.value }))} /></div>}
                        <div><label className="text-xs font-medium text-slate-600">Họ tên *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.hoTen} onChange={e => setForm((p: any) => ({ ...p, hoTen: e.target.value }))} /></div>
                        <div><label className="text-xs font-medium text-slate-600">Email *</label><input type="email" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.email} onChange={e => setForm((p: any) => ({ ...p, email: e.target.value }))} /></div>
                        <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium text-slate-600">SĐT</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.soDienThoai} onChange={e => setForm((p: any) => ({ ...p, soDienThoai: e.target.value }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Số hiệu CA</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.soHieuCongAn} onChange={e => setForm((p: any) => ({ ...p, soHieuCongAn: e.target.value }))} /></div>
                        </div>
                        <div><label className="text-xs font-medium text-slate-600">Vai trò</label>
                            <select className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.vaiTro} onChange={e => setForm((p: any) => ({ ...p, vaiTro: e.target.value }))}>
                                {Object.entries(ROLE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                            </select>
                        </div>
                        {isNew && <div><label className="text-xs font-medium text-slate-600">Mật khẩu *</label><input type="password" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.matKhau} onChange={e => setForm((p: any) => ({ ...p, matKhau: e.target.value }))} /></div>}
                        <div><label className="text-xs font-medium text-slate-600">Trạng thái</label>
                            <select className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.trangThai ? '1' : '0'} onChange={e => setForm((p: any) => ({ ...p, trangThai: e.target.value === '1' }))}>
                                <option value="1">Hoạt động</option>
                                <option value="0">Vô hiệu hóa</option>
                            </select>
                        </div>
                        {msg && <p className="text-sm text-red-500 flex items-center gap-1"><AlertTriangle className="w-4 h-4" />{msg}</p>}
                        <div className="flex gap-2 justify-end pt-2">
                            <Button variant="ghost" onClick={() => setOpen(false)}>Hủy</Button>
                            <Button onClick={handleSave} disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu'}</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
