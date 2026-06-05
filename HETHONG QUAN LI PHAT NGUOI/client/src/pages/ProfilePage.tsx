import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { changePasswordApi } from '../services/authService';
import { ROLE_LABELS } from '../types';
import { User, Lock, AlertTriangle, CheckCircle } from 'lucide-react';
import { Button } from '../components/ui/button';

export default function ProfilePage() {
    const { user } = useAuth();
    const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');
    const [success, setSuccess] = useState('');

    if (!user) return null;

    const handleChangePassword = async () => {
        setMsg(''); setSuccess('');
        if (pwForm.newPassword !== pwForm.confirmPassword) { setMsg('Mật khẩu mới không khớp!'); return; }
        if (pwForm.newPassword.length < 6) { setMsg('Mật khẩu phải ít nhất 6 ký tự!'); return; }
        setSaving(true);
        try {
            await changePasswordApi({ userId: user.maNguoiDung, currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
            setSuccess('Đổi mật khẩu thành công!');
            setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (e: any) { setMsg(e.message); }
        finally { setSaving(false); }
    };

    return (
        <div className="max-w-xl mx-auto space-y-6">
            {/* Profile Card */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <div className="flex items-center gap-4 mb-6">
                    <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center text-white text-2xl font-bold">
                        {user.hoTen.charAt(0)}
                    </div>
                    <div>
                        <h2 className="text-xl font-bold text-slate-800">{user.hoTen}</h2>
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full font-medium">{ROLE_LABELS[user.vaiTro]}</span>
                    </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-400 mb-1">Mã cán bộ</p>
                        <p className="font-mono font-semibold text-slate-700">{user.maNguoiDung}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-400 mb-1">Email</p>
                        <p className="font-medium text-slate-700 truncate">{user.email}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-400 mb-1">Số điện thoại</p>
                        <p className="font-medium text-slate-700">{user.soDienThoai || '—'}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3">
                        <p className="text-xs text-slate-400 mb-1">Số hiệu Công an</p>
                        <p className="font-mono font-medium text-slate-700">{user.soHieuCongAn || '—'}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3 col-span-2">
                        <p className="text-xs text-slate-400 mb-1">Trạng thái tài khoản</p>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${user.trangThai ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>
                            {user.trangThai ? '✅ Đang hoạt động' : '❌ Vô hiệu hóa'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Change Password */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6">
                <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2"><Lock className="w-4 h-4" /> Đổi mật khẩu</h3>
                <div className="space-y-3">
                    <div><label className="text-xs font-medium text-slate-600">Mật khẩu hiện tại</label>
                        <input type="password" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} />
                    </div>
                    <div><label className="text-xs font-medium text-slate-600">Mật khẩu mới</label>
                        <input type="password" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} />
                    </div>
                    <div><label className="text-xs font-medium text-slate-600">Xác nhận mật khẩu mới</label>
                        <input type="password" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={pwForm.confirmPassword} onChange={e => setPwForm(p => ({ ...p, confirmPassword: e.target.value }))} />
                    </div>
                    {msg && <p className="text-sm text-red-500 flex items-center gap-1"><AlertTriangle className="w-4 h-4" />{msg}</p>}
                    {success && <p className="text-sm text-green-600 flex items-center gap-1"><CheckCircle className="w-4 h-4" />{success}</p>}
                    <Button onClick={handleChangePassword} disabled={saving} className="w-full">
                        {saving ? 'Đang lưu...' : 'Đổi mật khẩu'}
                    </Button>
                </div>
            </div>
        </div>
    );
}
