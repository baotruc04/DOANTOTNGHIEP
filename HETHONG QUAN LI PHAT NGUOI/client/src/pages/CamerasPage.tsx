import React, { useEffect, useState } from 'react';
import { getAllCamerasApi, createCameraApi, updateCameraApi, deleteCameraApi } from '../services/cameraService';
import { Camera, CameraStatus, CAMERA_STATUS_LABELS } from '../types';
import { Plus, Edit2, Trash2, Search, Camera as CameraIcon, AlertTriangle } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../components/ui/dialog';

const STATUS_COLOR: Record<CameraStatus, string> = {
    HOAT_DONG: 'bg-green-100 text-green-700',
    BAO_TRI: 'bg-yellow-100 text-yellow-700',
    NGUNG_HOAT_DONG: 'bg-red-100 text-red-600',
};

const EMPTY: Partial<Camera> = { maCamera: '', tenCamera: '', viTri: '', trangThai: 'HOAT_DONG', rtspUrl: '' };

export default function CamerasPage() {
    const [cameras, setCameras] = useState<Camera[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<Partial<Camera>>(EMPTY);
    const [isNew, setIsNew] = useState(true);
    const [saving, setSaving] = useState(false);
    const [msg, setMsg] = useState('');

    const load = () => getAllCamerasApi().then(setCameras).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const filtered = cameras.filter(c =>
        c.tenCamera.toLowerCase().includes(search.toLowerCase()) ||
        c.viTri.toLowerCase().includes(search.toLowerCase()) ||
        c.maCamera.toLowerCase().includes(search.toLowerCase())
    );

    const openNew = () => { setEditing(EMPTY); setIsNew(true); setMsg(''); setOpen(true); };
    const openEdit = (c: Camera) => { setEditing({ ...c }); setIsNew(false); setMsg(''); setOpen(true); };

    const handleSave = async () => {
        setSaving(true); setMsg('');
        try {
            if (isNew) await createCameraApi(editing);
            else await updateCameraApi(editing.maCamera!, editing);
            setOpen(false);
            load();
        } catch (e: any) { setMsg(e.message || 'Có lỗi xảy ra'); }
        finally { setSaving(false); }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Xóa camera này?')) return;
        const res = await deleteCameraApi(id);
        if (!res.success) {
            alert(res.message || 'Không thể xóa camera này.');
        }
        load();
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between gap-4">
                <div className="relative flex-1 max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Tìm camera..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
                <Button onClick={openNew} className="gap-2 rounded-xl"><Plus className="w-4 h-4" /> Thêm Camera</Button>
            </div>

            {loading ? (
                <div className="flex justify-center py-20 text-slate-400"><div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" /></div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 text-slate-400"><CameraIcon className="w-10 h-10 mx-auto mb-2 opacity-30" /><p>Không có camera nào</p></div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {filtered.map(c => (
                        <div key={c.maCamera} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <p className="font-semibold text-slate-800">{c.tenCamera}</p>
                                    <p className="text-xs text-slate-400 font-mono mt-0.5">{c.maCamera}</p>
                                </div>
                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${STATUS_COLOR[c.trangThai]}`}>{CAMERA_STATUS_LABELS[c.trangThai]}</span>
                            </div>
                            <p className="text-sm text-slate-500 mb-1">📍 {c.viTri}</p>
                            {c.rtspUrl && <p className="text-xs text-slate-400 truncate font-mono">{c.rtspUrl}</p>}
                            <div className="flex gap-2 mt-4">
                                <Button variant="ghost" size="sm" className="gap-1.5 text-xs" onClick={() => openEdit(c)}><Edit2 className="w-3.5 h-3.5" /> Sửa</Button>
                                <Button variant="ghost" size="sm" className="gap-1.5 text-xs text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(c.maCamera)}><Trash2 className="w-3.5 h-3.5" /> Xóa</Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent className="max-w-md">
                    <DialogHeader><DialogTitle>{isNew ? 'Thêm Camera mới' : 'Chỉnh sửa Camera'}</DialogTitle></DialogHeader>
                    <div className="space-y-3 mt-2">
                        {isNew && <div><label className="text-xs font-medium text-slate-600">Mã Camera *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={editing.maCamera || ''} onChange={e => setEditing(p => ({ ...p, maCamera: e.target.value }))} /></div>}
                        <div><label className="text-xs font-medium text-slate-600">Tên Camera *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={editing.tenCamera || ''} onChange={e => setEditing(p => ({ ...p, tenCamera: e.target.value }))} /></div>
                        <div><label className="text-xs font-medium text-slate-600">Vị trí *</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={editing.viTri || ''} onChange={e => setEditing(p => ({ ...p, viTri: e.target.value }))} /></div>
                        <div><label className="text-xs font-medium text-slate-600">RTSP URL</label><input className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={editing.rtspUrl || ''} onChange={e => setEditing(p => ({ ...p, rtspUrl: e.target.value }))} /></div>
                        <div><label className="text-xs font-medium text-slate-600">Trạng thái</label>
                            <select className="w-full mt-1 px-3 py-2 border border-slate-200 rounded-lg text-sm" value={editing.trangThai || 'HOAT_DONG'} onChange={e => setEditing(p => ({ ...p, trangThai: e.target.value as CameraStatus }))}>
                                {Object.entries(CAMERA_STATUS_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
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
