import React, { useEffect, useState } from 'react';
import { getAllViolationsApi, updateViolationStatusApi } from '../services/violationService';
import { createFineApi } from '../services/fineService';
import { Violation, ViolationType, ViolationStatus, VIOLATION_TYPE_LABELS, VIOLATION_STATUS_LABELS } from '../types';
import { Search, Filter, CheckCircle, XCircle, FileText, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const STATUS_COLOR: Record<string, string> = {
    CHO_XAC_MINH: 'bg-yellow-100 text-yellow-700',
    DA_XAC_MINH: 'bg-green-100 text-green-700',
    KHONG_XAC_DINH: 'bg-slate-100 text-slate-600',
    DA_HUY: 'bg-red-100 text-red-600',
};

export default function ViolationsPage() {
    const [violations, setViolations] = useState<Violation[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [selected, setSelected] = useState<Violation | null>(null);
    const [fineDialog, setFineDialog] = useState(false);
    const [fineAmount, setFineAmount] = useState('');
    const [fineDeadline, setFineDeadline] = useState('');
    const [msg, setMsg] = useState('');
    const [saving, setSaving] = useState(false);

    const load = () => getAllViolationsApi().then(setViolations).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const filtered = violations.filter(v => {
        const matchSearch = v.bienSo?.toLowerCase().includes(search.toLowerCase()) ||
            v.maViPham.toLowerCase().includes(search.toLowerCase());
        const matchStatus = !filterStatus || v.trangThai === filterStatus;
        return matchSearch && matchStatus;
    });

    const handleVerify = async (v: Violation, status: 'DA_XAC_MINH' | 'KHONG_XAC_DINH') => {
        await updateViolationStatusApi(v.maViPham, status);
        load();
        setSelected(null);
    };

    const handleCreateFine = async () => {
        if (!selected) return;
        setSaving(true); setMsg('');
        try {
            await createFineApi({ maViPham: selected.maViPham, soTienPhat: parseFloat(fineAmount), hanNopPhat: fineDeadline });
            await updateViolationStatusApi(selected.maViPham, 'DA_XAC_MINH');
            setFineDialog(false);
            setSelected(null);
            load();
        } catch (e: any) { setMsg(e.message); }
        finally { setSaving(false); }
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Tìm biển số, mã vi phạm..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <select className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="">Tất cả trạng thái</option>
                    {Object.entries(VIOLATION_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
                                    <th className="px-4 py-3 text-left">Biển số</th>
                                    <th className="px-4 py-3 text-left">Loại vi phạm</th>
                                    <th className="px-4 py-3 text-left">Camera / Vị trí</th>
                                    <th className="px-4 py-3 text-left">Thời gian</th>
                                    <th className="px-4 py-3 text-left">Trạng thái</th>
                                    <th className="px-4 py-3 text-left">Thao tác</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filtered.length === 0 ? (
                                    <tr><td colSpan={6} className="text-center py-12 text-slate-400">Không có vi phạm nào</td></tr>
                                ) : filtered.map(v => (
                                    <tr key={v.maViPham} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono font-bold text-slate-700">{v.bienSo || '—'}</td>
                                        <td className="px-4 py-3 text-slate-600">{VIOLATION_TYPE_LABELS[v.loaiViPham as ViolationType]}</td>
                                        <td className="px-4 py-3 text-xs text-slate-500">{v.tenCamera}<br /><span className="text-slate-400">{v.viTri}</span></td>
                                        <td className="px-4 py-3 text-xs text-slate-500">{new Date(v.thoiGianViPham).toLocaleString('vi-VN')}</td>
                                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_COLOR[v.trangThai]}`}>{VIOLATION_STATUS_LABELS[v.trangThai as ViolationStatus]}</span></td>
                                        <td className="px-4 py-3">
                                            <Button variant="ghost" size="sm" className="text-xs" onClick={() => setSelected(v)}>Xem chi tiết</Button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {/* Detail Dialog */}
            <Dialog open={!!selected && !fineDialog} onOpenChange={() => setSelected(null)}>
                <DialogContent className="max-w-lg">
                    <DialogHeader><DialogTitle>Chi tiết Vi phạm</DialogTitle></DialogHeader>
                    {selected && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-3 text-sm">
                                <div><p className="text-xs text-slate-400">Mã vi phạm</p><p className="font-mono font-semibold">{selected.maViPham}</p></div>
                                <div><p className="text-xs text-slate-400">Biển số</p><p className="font-mono font-bold text-lg">{selected.bienSo || '—'}</p></div>
                                <div><p className="text-xs text-slate-400">Loại vi phạm</p><p>{VIOLATION_TYPE_LABELS[selected.loaiViPham as ViolationType]}</p></div>
                                <div><p className="text-xs text-slate-400">Tốc độ</p><p>{selected.tocDoViPham ? `${selected.tocDoViPham} km/h (giới hạn: ${selected.gioiHanTocDo})` : '—'}</p></div>
                                <div><p className="text-xs text-slate-400">Camera</p><p>{selected.tenCamera}</p></div>
                                <div><p className="text-xs text-slate-400">Vị trí</p><p>{selected.viTri}</p></div>
                                <div className="col-span-2"><p className="text-xs text-slate-400">Thời gian</p><p>{new Date(selected.thoiGianViPham).toLocaleString('vi-VN')}</p></div>
                                {selected.chuXe && <>
                                    <div><p className="text-xs text-slate-400">Chủ xe</p><p>{selected.chuXe.hoTen}</p></div>
                                    <div><p className="text-xs text-slate-400">SĐT</p><p>{selected.chuXe.soDienThoai}</p></div>
                                </>}
                            </div>
                            {selected.anhBangChung && (
                                <img src={selected.anhBangChung} alt="Bằng chứng" className="w-full rounded-lg border border-slate-200 max-h-48 object-cover" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                            )}
                            {selected.trangThai === 'CHO_XAC_MINH' && (
                                <div className="flex gap-2 pt-2">
                                    <Button className="flex-1 gap-2 bg-green-600 hover:bg-green-700" onClick={() => { setFineDialog(true); }}>
                                        <FileText className="w-4 h-4" /> Lập biên bản phạt
                                    </Button>
                                    <Button variant="ghost" className="flex-1 gap-2 text-slate-500" onClick={() => handleVerify(selected, 'KHONG_XAC_DINH')}>
                                        <XCircle className="w-4 h-4" /> Không xác định
                                    </Button>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Fine Dialog */}
            <Dialog open={fineDialog} onOpenChange={v => { if (!v) { setFineDialog(false); } }}>
                <DialogContent className="max-w-sm">
                    <DialogHeader><DialogTitle>Lập biên bản xử phạt</DialogTitle></DialogHeader>
                    <div className="space-y-3 mt-2">
                        <div><label className="text-xs font-medium text-slate-600">Số tiền phạt (VNĐ) *</label>
                            <input type="number" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" placeholder="500000" value={fineAmount} onChange={e => setFineAmount(e.target.value)} />
                        </div>
                        <div><label className="text-xs font-medium text-slate-600">Hạn nộp phạt *</label>
                            <input type="date" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={fineDeadline} onChange={e => setFineDeadline(e.target.value)} />
                        </div>
                        {msg && <p className="text-sm text-red-500">{msg}</p>}
                        <div className="flex gap-2 justify-end">
                            <Button variant="ghost" onClick={() => setFineDialog(false)}>Hủy</Button>
                            <Button onClick={handleCreateFine} disabled={saving || !fineAmount || !fineDeadline}>{saving ? 'Đang lưu...' : 'Xác nhận'}</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
