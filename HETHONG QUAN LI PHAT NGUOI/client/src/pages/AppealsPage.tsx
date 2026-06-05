import React, { useEffect, useState } from 'react';
import { getAllAppealsApi, resolveAppealApi } from '../services/appealService';
import { Appeal, AppealStatus, APPEAL_STATUS_LABELS, FINE_STATUS_LABELS, FineStatus, VIOLATION_TYPE_LABELS, ViolationType } from '../types';
import { Search, CheckCircle, XCircle, Eye } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const STATUS_COLOR: Record<AppealStatus, string> = {
    CHO_GIAI_QUYET: 'bg-yellow-100 text-yellow-700',
    CHAP_NHAN: 'bg-green-100 text-green-700',
    BAC_BO: 'bg-red-100 text-red-600',
};

export default function AppealsPage() {
    const [appeals, setAppeals] = useState<Appeal[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [selected, setSelected] = useState<Appeal | null>(null);
    const [resolveData, setResolveData] = useState<{ trangThai: 'CHAP_NHAN' | 'BAC_BO'; ketQua: string } | null>(null);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');

    const load = () => getAllAppealsApi().then(setAppeals).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const filtered = appeals.filter(a => {
        const matchSearch = a.maKhieuNai.toLowerCase().includes(search.toLowerCase()) ||
            a.hoTenNguoiGui.toLowerCase().includes(search.toLowerCase()) ||
            a.fine?.bienSo?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = !filterStatus || a.trangThai === filterStatus;
        return matchSearch && matchStatus;
    });

    const handleResolve = async () => {
        if (!selected || !resolveData) return;
        setSaving(true); setMsg('');
        try {
            await resolveAppealApi(selected.maKhieuNai, { trangThai: resolveData.trangThai, ketQuaGiaiQuyet: resolveData.ketQua });
            setSelected(null); setResolveData(null);
            load();
        } catch (e: any) { setMsg(e.message); }
        finally { setSaving(false); }
    };

    const fmt = (n: number) => n?.toLocaleString('vi-VN') + ' đ';

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Tìm tên, biển số, mã khiếu nại..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(APPEAL_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" /></div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                                <tr>
                                    <th className="px-4 py-3 text-left">Mã khiếu nại</th>
                                    <th className="px-4 py-3 text-left">Người gửi</th>
                                    <th className="px-4 py-3 text-left">Biển số</th>
                                    <th className="px-4 py-3 text-left">Vi phạm</th>
                                    <th className="px-4 py-3 text-right">Tiền phạt</th>
                                    <th className="px-4 py-3 text-left">Ngày gửi</th>
                                    <th className="px-4 py-3 text-left">Trạng thái</th>
                                    <th className="px-4 py-3 text-left">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={8} className="text-center py-12 text-slate-400">Không có khiếu nại nào</td></tr>
                                ) : filtered.map(a => (
                                    <tr key={a.maKhieuNai} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{a.maKhieuNai}</td>
                                        <td className="px-4 py-3 text-slate-700 font-medium">{a.hoTenNguoiGui}<br /><span className="text-xs text-slate-400">{a.soDienThoaiNguoiGui}</span></td>
                                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{a.fine?.bienSo || '—'}</td>
                                        <td className="px-4 py-3 text-xs text-slate-500">{VIOLATION_TYPE_LABELS[a.fine?.loaiViPham as ViolationType] || '—'}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{fmt(a.fine?.soTienPhat)}</td>
                                        <td className="px-4 py-3 text-xs text-slate-500">{new Date(a.ngayGui).toLocaleDateString('vi-VN')}</td>
                                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[a.trangThai]}`}>{APPEAL_STATUS_LABELS[a.trangThai]}</span></td>
                                        <td className="px-4 py-3"><Button variant="ghost" size="sm" className="text-xs" onClick={() => { setSelected(a); setResolveData(null); setMsg(''); }}><Eye className="w-3.5 h-3.5 mr-1" />Xem</Button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Dialog open={!!selected} onOpenChange={() => { setSelected(null); setResolveData(null); }}>
                <DialogContent className="max-w-lg">
                    <DialogHeader><DialogTitle>Chi tiết Khiếu nại</DialogTitle></DialogHeader>
                    {selected && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div><p className="text-xs text-slate-400">Mã khiếu nại</p><p className="font-mono font-semibold">{selected.maKhieuNai}</p></div>
                                <div><p className="text-xs text-slate-400">Trạng thái</p><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[selected.trangThai]}`}>{APPEAL_STATUS_LABELS[selected.trangThai]}</span></div>
                                <div><p className="text-xs text-slate-400">Người gửi</p><p className="font-medium">{selected.hoTenNguoiGui}</p></div>
                                <div><p className="text-xs text-slate-400">SĐT</p><p>{selected.soDienThoaiNguoiGui}</p></div>
                                <div><p className="text-xs text-slate-400">Mã biên bản</p><p className="font-mono text-xs">{selected.maBienBan}</p></div>
                                <div><p className="text-xs text-slate-400">Tiền phạt</p><p className="font-bold text-red-600">{fmt(selected.fine?.soTienPhat)}</p></div>
                                <div className="col-span-2"><p className="text-xs text-slate-400">Nội dung khiếu nại</p><p className="bg-slate-50 rounded-lg p-3 mt-1 text-slate-600 text-xs">{selected.noiDung}</p></div>
                                {selected.ketQuaGiaiQuyet && <div className="col-span-2"><p className="text-xs text-slate-400">Kết quả giải quyết</p><p className="bg-green-50 rounded-lg p-3 mt-1 text-slate-600 text-xs">{selected.ketQuaGiaiQuyet}</p></div>}
                            </div>
                            {selected.trangThai === 'CHO_GIAI_QUYET' && (
                                <div className="space-y-3 border-t border-slate-100 pt-3">
                                    <p className="text-xs font-semibold text-slate-600">Giải quyết khiếu nại:</p>
                                    <textarea className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none" rows={3} placeholder="Nhập kết quả giải quyết..." value={resolveData?.ketQua || ''} onChange={e => setResolveData(p => ({ trangThai: p?.trangThai || 'CHAP_NHAN', ketQua: e.target.value }))} />
                                    {msg && <p className="text-sm text-red-500">{msg}</p>}
                                    <div className="flex gap-2">
                                        <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700" onClick={() => { setResolveData(p => ({ ...p!, trangThai: 'CHAP_NHAN' })); setTimeout(handleResolve, 0); }} disabled={saving}>
                                            <CheckCircle className="w-4 h-4" /> Chấp nhận
                                        </Button>
                                        <Button className="flex-1 gap-2 bg-red-600 hover:bg-red-700" onClick={() => { setResolveData(p => ({ ...p!, trangThai: 'BAC_BO' })); setTimeout(handleResolve, 0); }} disabled={saving}>
                                            <XCircle className="w-4 h-4" /> Bác bỏ
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
