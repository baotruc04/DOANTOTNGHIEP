import React, { useEffect, useState } from 'react';
import { getDashboardStatsApi, DashboardStats } from '../services/dashboardService';
import { VIOLATION_TYPE_LABELS, VIOLATION_STATUS_LABELS, ViolationType, ViolationStatus } from '../types';
import { Camera, ShieldAlert, AlertTriangle, TrendingUp, CheckCircle, Clock, DollarSign, BarChart2 } from 'lucide-react';

function StatCard({ icon, label, value, sub, color }: { icon: React.ReactNode; label: string; value: string | number; sub?: string; color: string }) {
    return (
        <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                {icon}
            </div>
            <div>
                <p className="text-xs text-slate-500 font-medium">{label}</p>
                <p className="text-2xl font-bold text-slate-800">{value}</p>
                {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
            </div>
        </div>
    );
}

const STATUS_BADGE: Record<string, string> = {
    CHO_XAC_MINH: 'bg-yellow-100 text-yellow-700',
    DA_XAC_MINH: 'bg-green-100 text-green-700',
    KHONG_XAC_DINH: 'bg-slate-100 text-slate-600',
    DA_HUY: 'bg-red-100 text-red-600',
};

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        getDashboardStatsApi()
            .then(setStats)
            .catch(() => setError('Không thể tải dữ liệu thống kê'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center h-64 text-slate-400">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mr-3" />
            Đang tải...
        </div>
    );

    if (error) return (
        <div className="flex items-center justify-center h-64 text-red-500">
            <AlertTriangle className="w-5 h-5 mr-2" /> {error}
        </div>
    );

    if (!stats) return null;

    const { summary, typesBreakdown, monthlyStats, recentViolations } = stats;
    const maxMonthly = Math.max(...monthlyStats.map(m => m.count), 1);
    const maxType = Math.max(...typesBreakdown.map(t => t.value), 1);

    return (
        <div className="space-y-6">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard icon={<Camera className="w-6 h-6 text-white" />} label="Tổng Camera" value={summary.totalCameras} sub={`${summary.activeCameras} đang hoạt động`} color="bg-blue-500" />
                <StatCard icon={<ShieldAlert className="w-6 h-6 text-white" />} label="Tổng Vi phạm" value={summary.totalViolations} sub={`${summary.pendingViolations} chờ xác minh`} color="bg-orange-500" />
                <StatCard icon={<CheckCircle className="w-6 h-6 text-white" />} label="Đã thu phạt" value={`${(summary.totalPaidAmount / 1_000_000).toFixed(1)}M`} sub="VNĐ" color="bg-green-500" />
                <StatCard icon={<Clock className="w-6 h-6 text-white" />} label="Chưa thu" value={`${(summary.totalUnpaidAmount / 1_000_000).toFixed(1)}M`} sub="VNĐ" color="bg-red-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Monthly chart */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-primary" /> Vi phạm theo tháng</h3>
                    {monthlyStats.length === 0 ? (
                        <div className="text-center text-slate-400 py-8">Chưa có dữ liệu</div>
                    ) : (
                        <div className="flex items-end gap-2 h-40">
                            {monthlyStats.map((m, i) => (
                                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                                    <span className="text-xs text-slate-500 font-medium">{m.count}</span>
                                    <div
                                        className="w-full rounded-t-md bg-primary/80 hover:bg-primary transition-all"
                                        style={{ height: `${(m.count / maxMonthly) * 120}px`, minHeight: 4 }}
                                    />
                                    <span className="text-[10px] text-slate-400 text-center leading-tight">{m.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Type breakdown */}
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100">
                    <h3 className="font-semibold text-slate-700 mb-4 flex items-center gap-2"><BarChart2 className="w-4 h-4 text-primary" /> Phân loại vi phạm</h3>
                    {typesBreakdown.length === 0 ? (
                        <div className="text-center text-slate-400 py-8">Chưa có dữ liệu</div>
                    ) : (
                        <div className="space-y-3">
                            {typesBreakdown.map((t, i) => (
                                <div key={i}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="text-slate-600 font-medium">{t.name}</span>
                                        <span className="text-slate-400">{t.value}</span>
                                    </div>
                                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(t.value / maxType) * 100}%` }} />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Recent violations */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                    <h3 className="font-semibold text-slate-700">Vi phạm gần đây</h3>
                </div>
                {recentViolations.length === 0 ? (
                    <div className="text-center text-slate-400 py-8">Chưa có dữ liệu</div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50 text-slate-500 text-xs uppercase">
                                <tr>
                                    <th className="px-5 py-3 text-left">Biển số</th>
                                    <th className="px-5 py-3 text-left">Loại vi phạm</th>
                                    <th className="px-5 py-3 text-left">Camera / Vị trí</th>
                                    <th className="px-5 py-3 text-left">Thời gian</th>
                                    <th className="px-5 py-3 text-left">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {recentViolations.map((v, i) => (
                                    <tr key={i} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-5 py-3 font-mono font-semibold text-slate-700">{v.bienSo}</td>
                                        <td className="px-5 py-3 text-slate-600">{VIOLATION_TYPE_LABELS[v.loaiViPham as ViolationType] || v.loaiViPham}</td>
                                        <td className="px-5 py-3 text-slate-500 text-xs">{v.tenCamera}<br /><span className="text-slate-400">{v.viTri}</span></td>
                                        <td className="px-5 py-3 text-slate-500 text-xs">{new Date(v.thoiGianViPham).toLocaleString('vi-VN')}</td>
                                        <td className="px-5 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[v.trangThai] || 'bg-slate-100 text-slate-600'}`}>
                                                {VIOLATION_STATUS_LABELS[v.trangThai as ViolationStatus] || v.trangThai}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
