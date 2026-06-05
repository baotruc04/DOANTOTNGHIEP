import React, { useEffect, useState } from 'react';
import { getNotificationsApi, markAsReadApi } from '../services/notificationService';
import { SystemNotification } from '../types';
import { Bell, CheckCheck, Info, CheckCircle, AlertTriangle, XCircle } from 'lucide-react';
import { Button } from '../components/ui/button';

const TYPE_ICON: Record<string, React.ReactNode> = {
    info: <Info className="w-4 h-4 text-blue-500" />,
    success: <CheckCircle className="w-4 h-4 text-green-500" />,
    warning: <AlertTriangle className="w-4 h-4 text-yellow-500" />,
    error: <XCircle className="w-4 h-4 text-red-500" />,
};
const TYPE_BG: Record<string, string> = {
    info: 'border-blue-100 bg-blue-50/50',
    success: 'border-green-100 bg-green-50/50',
    warning: 'border-yellow-100 bg-yellow-50/50',
    error: 'border-red-100 bg-red-50/50',
};

export default function NotificationsPage() {
    const [notifications, setNotifications] = useState<SystemNotification[]>([]);
    const [loading, setLoading] = useState(true);

    const load = () => getNotificationsApi().then(setNotifications).finally(() => setLoading(false));
    useEffect(() => { load(); }, []);

    const handleMarkRead = async (id: number | 'all') => {
        await markAsReadApi(id);
        load();
    };

    const unread = notifications.filter(n => !n.daDoc);

    return (
        <div className="space-y-4 max-w-2xl mx-auto">
            <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{unread.length > 0 ? `${unread.length} thông báo chưa đọc` : 'Tất cả đã đọc'}</p>
                {unread.length > 0 && (
                    <Button variant="ghost" size="sm" className="gap-2 text-xs" onClick={() => handleMarkRead('all')}>
                        <CheckCheck className="w-4 h-4" /> Đánh dấu tất cả đã đọc
                    </Button>
                )}
            </div>

            {loading ? (
                <div className="flex justify-center py-20"><div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" /></div>
            ) : notifications.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <Bell className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    <p>Không có thông báo nào</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {notifications.map(n => (
                        <div key={n.id} className={`border rounded-2xl p-4 transition-all ${TYPE_BG[n.loai] || 'border-slate-100 bg-white'} ${!n.daDoc ? 'shadow-sm' : 'opacity-70'}`}>
                            <div className="flex items-start gap-3">
                                <div className="mt-0.5">{TYPE_ICON[n.loai]}</div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className={`text-sm font-semibold text-slate-700 ${!n.daDoc ? 'font-bold' : ''}`}>{n.tieuDe}</p>
                                        {!n.daDoc && <span className="w-2 h-2 bg-primary rounded-full flex-shrink-0 mt-1.5" />}
                                    </div>
                                    <p className="text-sm text-slate-500 mt-1">{n.noiDung}</p>
                                    <div className="flex items-center justify-between mt-2">
                                        <p className="text-xs text-slate-400">{new Date(n.ngayTao).toLocaleString('vi-VN')}</p>
                                        {!n.daDoc && (
                                            <Button variant="ghost" size="sm" className="text-xs h-auto py-1 px-2" onClick={() => handleMarkRead(n.id)}>
                                                Đánh dấu đã đọc
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
