import React, { useEffect, useState } from 'react';
import { getAllVehiclesApi, createVehicleApi } from '../services/vehicleService';
import { Vehicle } from '../types';
import { Search, Plus, Car, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const LOAI_XE_LABELS: Record<string, string> = {
    O_TO: 'Ô tô', XE_MAY: 'Xe máy', XE_TAI: 'Xe tải', XE_KHACH: 'Xe khách'
};

const EMPTY_VEHICLE = { bienSo: '', maChuXe: '', loaiXe: 'O_TO', hangXe: '', mauXe: '', namSanXuat: '', chuXe: { hoTen: '', soCccd: '', soDienThoai: '', email: '', diaChi: '' } };

export default function VehiclesPage() {
    const [vehicles, setVehicles] = useState<Vehicle[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState<any>(EMPTY_VEHICLE);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');

    const load = () => getAllVehiclesApi().then(setVehicles).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const filtered = vehicles.filter(v =>
        v.bienSo.toLowerCase().includes(search.toLowerCase()) ||
        v.chuXe?.hoTen?.toLowerCase().includes(search.toLowerCase()) ||
        v.hangXe.toLowerCase().includes(search.toLowerCase())
    );

    const handleSave = async () => {
        setSaving(true); setMsg('');
        try {
            await createVehicleApi(form);
            setOpen(false);
            setForm(EMPTY_VEHICLE);
            load();
        } catch (e: any) { setMsg(e.message); }
        finally { setSaving(false); }
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-3">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Tìm biển số, chủ xe..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <Button onClick={() => { setForm(EMPTY_VEHICLE); setMsg(''); setOpen(true); }} className="gap-2 rounded-xl"><Plus className="w-4 h-4" /> Đăng ký xe</Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" /></div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 text-slate-400"><Car className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>Không có phương tiện nào</p></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(v => (
                        <div key={v.bienSo} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <p className="font-mono font-bold text-xl text-slate-800 tracking-wider">{v.bienSo}</p>
                                    <p className="text-xs text-slate-400 mt-0.5">{LOAI_XE_LABELS[v.loaiXe] || v.loaiXe}</p>
                                </div>
                                <span className="bg-blue-50 text-blue-600 text-xs px-2 py-1 rounded-full font-medium">{v.hangXe}</span>
                            </div>
                            <div className="space-y-1 text-sm text-slate-600">
                                <p>🎨 Màu: {v.mauXe}</p>
                                {v.namSanXuat && <p>📅 Năm SX: {v.namSanXuat}</p>}
                                {v.chuXe && <>
                                    <p className="font-medium text-slate-700 mt-2">👤 {v.chuXe.hoTen}</p>
                                    <p className="text-xs text-slate-400">{v.chuXe.soDienThoai}</p>
                                    <p className="text-xs text-slate-400 truncate">{v.chuXe.diaChi}</p>
                                </>}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                    <DialogHeader><DialogTitle>Đăng ký Phương tiện mới</DialogTitle></DialogHeader>
                    <div className="space-y-4 mt-2">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Thông tin xe</p>
                        <div className="grid grid-cols-2 gap-3">
                            <div className="col-span-2"><label className="text-xs font-medium text-slate-600">Biển số *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm uppercase" value={form.bienSo} onChange={e => setForm((p: any) => ({ ...p, bienSo: e.target.value.toUpperCase() }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Loại xe</label>
                                <select className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.loaiXe} onChange={e => setForm((p: any) => ({ ...p, loaiXe: e.target.value }))}>
                                    {Object.entries(LOAI_XE_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                                </select>
                            </div>
                            <div><label className="text-xs font-medium text-slate-600">Hãng xe *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.hangXe} onChange={e => setForm((p: any) => ({ ...p, hangXe: e.target.value }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Màu xe</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.mauXe} onChange={e => setForm((p: any) => ({ ...p, mauXe: e.target.value }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Năm SX</label><input type="number" className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.namSanXuat} onChange={e => setForm((p: any) => ({ ...p, namSanXuat: e.target.value }))} /></div>
                        </div>
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mt-4">Thông tin chủ xe</p>
                        <div className="grid grid-cols-2 gap-3">
                            <div><label className="text-xs font-medium text-slate-600">Mã chủ xe *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.maChuXe} onChange={e => setForm((p: any) => ({ ...p, maChuXe: e.target.value }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Họ tên *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.chuXe.hoTen} onChange={e => setForm((p: any) => ({ ...p, chuXe: { ...p.chuXe, hoTen: e.target.value } }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">CCCD *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.chuXe.soCccd} onChange={e => setForm((p: any) => ({ ...p, chuXe: { ...p.chuXe, soCccd: e.target.value } }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">SĐT *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.chuXe.soDienThoai} onChange={e => setForm((p: any) => ({ ...p, chuXe: { ...p.chuXe, soDienThoai: e.target.value } }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Email</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.chuXe.email} onChange={e => setForm((p: any) => ({ ...p, chuXe: { ...p.chuXe, email: e.target.value } }))} /></div>
                            <div><label className="text-xs font-medium text-slate-600">Địa chỉ *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={form.chuXe.diaChi} onChange={e => setForm((p: any) => ({ ...p, chuXe: { ...p.chuXe, diaChi: e.target.value } }))} /></div>
                        </div>
                        {msg && <p className="text-sm text-red-500 flex items-center gap-1"><AlertTriangle className="w-4 h-4" />{msg}</p>}
                        <div className="flex gap-2 justify-end pt-2">
                            <Button variant="ghost" onClick={() => setOpen(false)}>Hủy</Button>
                            <Button onClick={handleSave} disabled={saving}>{saving ? 'Đang lưu...' : 'Đăng ký'}</Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
