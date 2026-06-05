import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserRole, ROLE_LABELS } from '../types';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { cn } from '../lib/utils';
import { getNotificationsApi } from '../services/notificationService';
import {
  ShieldAlert, LayoutDashboard, Camera, FileText, Scale,
  Car, Bell, Users, LogOut, ChevronLeft, Menu, UserCircle, BellRing
} from 'lucide-react';

export type PageKey =
  | 'dashboard' | 'cameras' | 'violations' | 'fines' | 'appeals'
  | 'vehicles' | 'users' | 'notifications' | 'profile';

interface NavItem {
  key: PageKey;
  label: string;
  icon: React.ReactNode;
  roles: UserRole[];
}

const navItems: NavItem[] = [
  { key: 'dashboard', label: 'Tổng quan', icon: <LayoutDashboard className="w-5 h-5" />, roles: ['ADMIN', 'CSGT', 'NV_VAN_HANH'] },
  { key: 'cameras', label: 'Vận hành Camera', icon: <Camera className="w-5 h-5" />, roles: ['ADMIN', 'CSGT', 'NV_VAN_HANH'] },
  { key: 'violations', label: 'Duyệt Vi phạm AI', icon: <ShieldAlert className="w-5 h-5" />, roles: ['ADMIN', 'CSGT'] },
  { key: 'fines', label: 'Quyết định xử phạt', icon: <FileText className="w-5 h-5" />, roles: ['ADMIN', 'CSGT'] },
  { key: 'appeals', label: 'Giải quyết Khiếu nại', icon: <Scale className="w-5 h-5" />, roles: ['ADMIN', 'CSGT'] },
  { key: 'vehicles', label: 'Đăng ký Phương tiện', icon: <Car className="w-5 h-5" />, roles: ['ADMIN', 'CSGT'] },
  { key: 'users', label: 'Quản trị Cán bộ', icon: <Users className="w-5 h-5" />, roles: ['ADMIN'] },
  { key: 'notifications', label: 'Thông báo', icon: <Bell className="w-5 h-5" />, roles: ['ADMIN', 'CSGT', 'NV_VAN_HANH'] },
  { key: 'profile', label: 'Trang cá nhân', icon: <UserCircle className="w-5 h-5" />, roles: ['ADMIN', 'CSGT', 'NV_VAN_HANH'] },
];

interface AppLayoutProps {
  currentPage: PageKey;
  onNavigate: (page: PageKey) => void;
  children: React.ReactNode;
}

export default function AppLayout({ currentPage, onNavigate, children }: AppLayoutProps) {
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const list = await getNotificationsApi();
        setUnreadCount(list.filter(n => !n.daDoc).length);
      } catch (err) {
        console.error("Error loading notifications in layout:", err);
      }
    };

    fetchUnread();
    const timer = setInterval(fetchUnread, 15000); // Check every 15s
    return () => clearInterval(timer);
  }, [user, currentPage]);

  if (!user) return null;

  const filteredNav = navItems.filter(item => item.roles.includes(user.vaiTro));

  const SidebarContent = () => (
    <div className="flex flex-col h-full gradient-sidebar text-slate-200">
      {/* Brand Header */}
      <div className="p-4 flex items-center gap-3 border-b border-slate-800">
        <div className="flex-shrink-0 w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
          <Camera className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <h2 className="text-sm font-bold text-white truncate">CAMERA GIÁM SÁT</h2>
            <p className="text-[10px] text-slate-400 truncate">Hệ thống xử lý vi phạm AI</p>
          </div>
        )}
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {filteredNav.map(item => (
          <button
            key={item.key}
            onClick={() => { onNavigate(item.key); setMobileOpen(false); }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all',
              currentPage === item.key
                ? 'bg-primary text-white shadow-md'
                : 'text-slate-400 hover:bg-slate-850 hover:text-slate-100'
            )}
          >
            {item.icon}
            {!collapsed && <span className="truncate">{item.label}</span>}
            {item.key === 'notifications' && unreadCount > 0 && !collapsed && (
              <Badge variant="destructive" className="ml-auto text-[10px] h-5 min-w-5 flex items-center justify-center font-bold">
                {unreadCount}
              </Badge>
            )}
          </button>
        ))}
      </nav>

      {/* Bottom Profile Info */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <div
          className={cn('flex items-center gap-3 p-2 cursor-pointer rounded-lg hover:bg-slate-850 transition-all', collapsed && 'justify-center')}
          onClick={() => { onNavigate('profile'); setMobileOpen(false); }}
        >
          <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user.hoTen.charAt(0)}
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{user.hoTen}</p>
              <p className="text-[10px] text-slate-400 truncate">{ROLE_LABELS[user.vaiTro]}</p>
            </div>
          )}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full mt-2 text-slate-400 hover:text-destructive hover:bg-destructive/10 text-xs py-2 rounded-lg"
          onClick={logout}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span className="ml-2">Đăng xuất</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className={cn(
        'hidden lg:flex flex-col transition-all duration-300 border-r border-border bg-card',
        collapsed ? 'w-20' : 'w-64'
      )}>
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-64 h-full">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header Navbar */}
        <header className="h-14 border-b border-border flex items-center justify-between px-4 bg-card flex-shrink-0">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileOpen(true)}>
              <Menu className="w-5 h-5" />
            </Button>
            <Button variant="ghost" size="icon" className="hidden lg:flex" onClick={() => setCollapsed(!collapsed)}>
              <ChevronLeft className={cn('w-5 h-5 transition-transform', collapsed && 'rotate-180')} />
            </Button>
            <h1 className="text-md font-bold tracking-tight text-foreground">
              {navItems.find(n => n.key === currentPage)?.label || 'Tổng quan'}
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full hover:bg-accent"
              onClick={() => onNavigate('notifications')}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-destructive text-destructive-foreground text-[8px] font-bold flex items-center justify-center ring-2 ring-background">
                  {unreadCount}
                </span>
              )}
            </Button>
          </div>
        </header>

        {/* Dynamic Page Component Outlet */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-slate-900/10">
          {children}
        </div>
      </main>
    </div>
  );
}
