import React, { useEffect, useState } from 'react';
import { getAllFinesApi, payFineSimulatedApi } from '../services/fineService';
import { Fine, FineStatus, FINE_STATUS_LABELS, VIOLATION_TYPE_LABELS, ViolationType } from '../types';
import { Search, CreditCard, Eye, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const STATUS_COLOR: Record<FineStatus, string> = {
    CHUA_NOP: 'bg-yellow-100 text-yellow-700',
    DA_NOP: 'bg-green-100 text-green-700',
    QUA_HAN: 'bg-red-100 text-red-600',
    DANG_KHIEU_NAI: 'bg-blue-100 text-blue-700',
};

export default function FinesPage() {
    const [fines, setFines] = useState<Fine[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [selected, setSelected] = useState<Fine | null>(null);
    const [paying, setPaying] = useState(false);
    const [msg, setMsg] = useState('');

    const load = () => getAllFinesApi().then(setFines).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const filtered = fines.filter(f => {
        const matchSearch = f.maBienBan.toLowerCase().includes(search.toLowerCase()) ||
            f.viPham?.bienSo?.toLowerCase().includes(search.toLowerCase()) ||
            f.chuXe?.hoTen?.toLowerCase().includes(search.toLowerCase());
        const matchStatus = !filterStatus || f.trangThaiNopPhat === filterStatus;
        return matchSearch && matchStatus;
    });

    const handlePay = async (fine: Fine) => {
        setPaying(true); setMsg('');
        try {
            await payFineSimulatedApi(fine.maBienBan, 'TIEN_MAT');
            setSelected(null);
            load();
        } catch (e: any) { setMsg(e.message); }
        finally { setPaying(false); }
    };

    const fmt = (n: number) => n?.toLocaleString('vi-VN') + ' đ';

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Tìm biển số, mã biên bản..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(FINE_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
                                    <th className="px-4 py-3 text-left">Mã biên bản</th>
                                    <th className="px-4 py-3 text-left">Biển số</th>
                                    <th className="px-4 py-3 text-left">Chủ xe</th>
                                    <th className="px-4 py-3 text-left">Loại vi phạm</th>
                                    <th className="px-4 py-3 text-right">Số tiền</th>
                                    <th className="px-4 py-3 text-left">Hạn nộp</th>
                                    <th className="px-4 py-3 text-left">Trạng thái</th>
                                    <th className="px-4 py-3 text-left">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={8} className="text-center py-12 text-slate-400">Không có biên bản nào</td></tr>
                                ) : filtered.map(f => (
                                    <tr key={f.maBienBan} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{f.maBienBan}</td>
                                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{f.viPham?.bienSo || '—'}</td>
                                        <td className="px-4 py-3 text-slate-600">{f.chuXe?.hoTen || '—'}</td>
                                        <td className="px-4 py-3 text-slate-500 text-xs">{VIOLATION_TYPE_LABELS[f.viPham?.loaiViPham as ViolationType] || '—'}</td>
                                        <td className="px-4 py-3 text-right font-semibold text-slate-700">{fmt(f.soTienPhat)}</td>
                                        <td className="px-4 py-3 text-xs text-slate-500">{new Date(f.hanNopPhat).toLocaleDateString('vi-VN')}</td>
                                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[f.trangThaiNopPhat]}`}>{FINE_STATUS_LABELS[f.trangThaiNopPhat]}</span></td>
                                        <td className="px-4 py-3">
                                            <Button variant="ghost" size="sm" className="text-xs" onClick={() => { setSelected(f); setMsg(''); }}>
                                                <Eye className="w-3.5 h-3.5 mr-1" /> Xem
                                            </Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
                <DialogContent className="max-w-lg">
                    <DialogHeader><DialogTitle>Chi tiết Biên bản xử phạt</DialogTitle></DialogHeader>
                    {selected && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div><p className="text-xs text-slate-400">Mã biên bản</p><p className="font-mono font-semibold">{selected.maBienBan}</p></div>
                                <div><p className="text-xs text-slate-400">Ngày lập</p><p>{new Date(selected.ngayLap).toLocaleDateString('vi-VN')}</p></div>
                                <div><p className="text-xs text-slate-400">Người lập</p><p>{selected.hoTenNguoiLap}</p></div>
                                <div><p className="text-xs text-slate-400">Số tiền phạt</p><p className="font-bold text-lg text-red-600">{fmt(selected.soTienPhat)}</p></div>
                                <div><p className="text-xs text-slate-400">Hạn nộp</p><p>{new Date(selected.hanNopPhat).toLocaleDateString('vi-VN')}</p></div>
                                <div><p className="text-xs text-slate-400">Trạng thái</p><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[selected.trangThaiNopPhat]}`}>{FINE_STATUS_LABELS[selected.trangThaiNopPhat]}</span></div>
                                {selected.chuXe && <>
                                    <div><p className="text-xs text-slate-400">Chủ xe</p><p>{selected.chuXe.hoTen}</p></div>
                                    <div><p className="text-xs text-slate-400">SĐT</p><p>{selected.chuXe.soDienThoai}</p></div>
                                    <div className="col-span-2"><p className="text-xs text-slate-400">Địa chỉ</p><p>{selected.chuXe.diaChi}</p></div>
                                </>}
                                {selected.ghiChu && <div className="col-span-2"><p className="text-xs text-slate-400">Ghi chú</p><p>{selected.ghiChu}</p></div>}
                                {selected.ngayNopPhat && <div><p className="text-xs text-slate-400">Ngày nộp</p><p>{new Date(selected.ngayNopPhat).toLocaleDateString('vi-VN')}</p></div>}
                                {selected.maGiaoDich && <div><p className="text-xs text-slate-400">Mã giao dịch</p><p className="font-mono text-xs">{selected.maGiaoDich}</p></div>}
                            </div>
                            {msg && <p className="text-sm text-red-500 flex items-center gap-1"><AlertTriangle className="w-4 h-4" />{msg}</p>}
                            {selected.trangThaiNopPhat === 'CHUA_NOP' && (
                                <Button className="w-full gap-2" onClick={() => handlePay(selected)} disabled={paying}>
                                    <CreditCard className="w-4 h-4" /> {paying ? 'Đang xử lý...' : 'Xác nhận nộp phạt (Tiền mặt)'}
                                </Button>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
}
