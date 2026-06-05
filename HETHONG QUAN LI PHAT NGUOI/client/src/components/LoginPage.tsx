import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { lookupPlateApi, payFineSimulatedApi, createAppealApi, PublicLookupResponse } from '../services/fineService';
import { VIOLATION_TYPE_LABELS, FINE_STATUS_LABELS } from '../types';
import { ShieldAlert, Search, Lock, User, Eye, EyeOff, Camera, AlertCircle, FileCheck2, CreditCard, Send, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const [activeTab, setActiveTab] = useState<'lookup' | 'login'>('lookup');
  
  // Login states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Lookup states
  const [plate, setPlate] = useState('');
  const [lookupResult, setLookupResult] = useState<PublicLookupResponse | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');

  // Modals
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [appealModalOpen, setAppealModalOpen] = useState(false);
  const [selectedFineId, setSelectedFineId] = useState('');
  
  // Appeal Form states
  const [appealName, setAppealName] = useState('');
  const [appealPhone, setAppealPhone] = useState('');
  const [appealReason, setAppealReason] = useState('');
  const [appealSuccessMsg, setAppealSuccessMsg] = useState('');
  const [appealLoading, setAppealLoading] = useState(false);

  // Payment states
  const [paymentMethod, setPaymentMethod] = useState('VNPAY');
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState('');
  const [paymentLoading, setPaymentLoading] = useState(false);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLoginError('Vui lòng nhập đầy đủ email và mật khẩu.');
      return;
    }
    setLoginLoading(true);
    setLoginError('');
    try {
      const res = await login(email, password);
      if (!res.success) {
        setLoginError(res.message || 'Email hoặc mật khẩu không chính xác.');
      }
    } catch (err: any) {
      setLoginError('Không thể kết nối tới máy chủ.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!plate.trim()) {
      setLookupError('Vui lòng nhập biển số xe.');
      return;
    }
    setLookupLoading(true);
    setLookupError('');
    setLookupResult(null);
    try {
      const res = await lookupPlateApi(plate.trim().toUpperCase());
      if (res.success) {
        setLookupResult(res);
        if (res.violations.length === 0) {
          setLookupError('Chúc mừng! Không phát hiện lỗi vi phạm nào cho phương tiện này.');
        }
      } else {
        setLookupError('Không tìm thấy thông tin phương tiện.');
      }
    } catch (err: any) {
      setLookupError('Lỗi hệ thống tra cứu.');
    } finally {
      setLookupLoading(false);
    }
  };

  const handlePayment = async () => {
    setPaymentLoading(true);
    try {
      const res = await payFineSimulatedApi(selectedFineId, `Cổng ${paymentMethod}`);
      if (res.success) {
        setPaymentSuccessMsg(`Thanh toán thành công! Mã giao dịch: ${res.maGiaoDich}`);
        // Refresh lookup
        setTimeout(async () => {
          const updated = await lookupPlateApi(plate.trim().toUpperCase());
          setLookupResult(updated);
          setPaymentModalOpen(false);
          setPaymentSuccessMsg('');
        }, 2000);
      }
    } catch (err) {
      alert('Thanh toán thất bại.');
    } finally {
      setPaymentLoading(false);
    }
  };

  const handleAppeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!appealName || !appealPhone || !appealReason) {
      alert('Vui lòng điền đủ thông tin khiếu nại.');
      return;
    }
    setAppealLoading(true);
    try {
      const res = await createAppealApi({
        maBienBan: selectedFineId,
        hoTenNguoiGui: appealName,
        soDienThoaiNguoiGui: appealPhone,
        noiDung: appealReason
      });
      if (res.success) {
        setAppealSuccessMsg('Gửi đơn khiếu nại thành công! Cán bộ CSGT sẽ thẩm định và phản hồi sớm nhất.');
        setTimeout(async () => {
          const updated = await lookupPlateApi(plate.trim().toUpperCase());
          setLookupResult(updated);
          setAppealModalOpen(false);
          setAppealSuccessMsg('');
          setAppealName('');
          setAppealPhone('');
          setAppealReason('');
        }, 3000);
      }
    } catch (err) {
      alert('Gửi đơn khiếu nại thất bại.');
    } finally {
      setAppealLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between bg-slate-900 text-slate-100 selection:bg-primary selection:text-white">
      {/* Top Header Decor */}
      <header className="w-full bg-slate-950/80 backdrop-blur border-b border-slate-800 p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center shadow-lg">
              <Camera className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-md font-bold tracking-tight text-white flex items-center gap-2">
                HỆ THỐNG PHẠT NGUỘI QUỐC GIA
                <Badge variant="warning" className="text-[10px] py-0 px-1.5 font-bold">AI CAMERA</Badge>
              </h1>
              <p className="text-xs text-slate-400">Cổng thông tin tra cứu & xử lý vi phạm giao thông tự động</p>
            </div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={() => setActiveTab('lookup')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'lookup' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:text-white'}`}
            >
              Tra cứu phạt nguội
            </button>
            <button 
              onClick={() => setActiveTab('login')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === 'login' ? 'bg-slate-800 text-white border border-slate-700' : 'text-slate-400 hover:text-white'}`}
            >
              Cán bộ đăng nhập
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-8 flex flex-col justify-center items-center">
        {activeTab === 'lookup' ? (
          /* TAB 1: PUBLIC LOOKUP */
          <div className="w-full max-w-2xl space-y-5 animate-fade-in">
            <div className="text-center space-y-2 mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">Tra Cứu Phạt Nguội</h2>
              <p className="text-slate-400 max-w-md mx-auto text-sm">
                Nhập biển số xe (VD: 29A-999.99) để kiểm tra vi phạm.
              </p>
            </div>

            <form onSubmit={handleLookupSubmit} className="bg-slate-950/50 p-4 rounded-xl border border-slate-850 shadow-lg flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Nhập biển số xe (VD: 29A-999.99)..."
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:border-primary transition-all font-mono tracking-wider uppercase text-base"
                />
              </div>
              <Button type="submit" className="py-2 px-6 rounded-lg font-bold bg-primary text-white hover:bg-primary/90" disabled={lookupLoading}>
                {lookupLoading ? 'Đang tra cứu...' : 'Tra cứu ngay'}
              </Button>
            </form>

            {lookupError && !lookupResult && (
              <div className="p-4 bg-slate-950/30 border border-slate-850 rounded-xl flex items-center gap-3 text-sm text-slate-300">
                <AlertCircle className="w-5 h-5 text-warning flex-shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}

            {lookupResult && (
              <div className="space-y-6">
                {/* Vehicle Owner Details */}
                {lookupResult.vehicle && (
                  <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-850 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    <div><span className="text-slate-400">Chủ phương tiện:</span> <strong className="text-white">{lookupResult.vehicle.chuXe}</strong></div>
                    <div><span className="text-slate-400">Hãng xe:</span> <strong className="text-white">{lookupResult.vehicle.hangXe} ({lookupResult.vehicle.mauXe})</strong></div>
                    <div><span className="text-slate-400">Loại xe:</span> <strong className="text-white">{lookupResult.vehicle.loaiXe === 'O_TO' ? 'Ô tô' : 'Xe máy'}</strong></div>
                  </div>
                )}

                {/* List Fines */}
                {lookupResult.fines.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <ShieldAlert className="w-5 h-5 text-destructive" />
                      Quyết định xử phạt nguội ({lookupResult.fines.length})
                    </h3>
                    <div className="grid gap-4 md:grid-cols-2">
                      {lookupResult.fines.map(fine => (
                        <div key={fine.maBienBan} className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-4 flex flex-col justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">{fine.maBienBan}</span>
                              <Badge 
                                variant={
                                  fine.trangThaiNopPhat === 'DA_NOP' ? 'success' : 
                                  fine.trangThaiNopPhat === 'DANG_KHIEU_NAI' ? 'warning' : 'destructive'
                                }
                              >
                                {FINE_STATUS_LABELS[fine.trangThaiNopPhat as any] || fine.trangThaiNopPhat}
                              </Badge>
                            </div>
                            <h4 className="text-md font-bold text-white">{VIOLATION_TYPE_LABELS[fine.loaiViPham as any]}</h4>
                            <p className="text-xs text-slate-400">{fine.viTri}</p>
                            <p className="text-xs text-slate-400">Thời gian: {new Date(fine.thoiGianViPham).toLocaleString('vi-VN')}</p>
                            <p className="text-sm font-bold text-primary">Tiền phạt: {fine.soTienPhat.toLocaleString('vi-VN')} VND</p>
                            <p className="text-xs text-slate-500">Hạn nộp: {new Date(fine.hanNopPhat).toLocaleDateString('vi-VN')}</p>
                          </div>

                          {fine.trangThaiNopPhat === 'CHUA_NOP' && (
                            <div className="flex gap-2 pt-2 border-t border-slate-900">
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="flex-1 border-slate-800 text-slate-300"
                                onClick={() => { setSelectedFineId(fine.maBienBan); setAppealModalOpen(true); }}
                              >
                                Khiếu nại
                              </Button>
                              <Button 
                                variant="default" 
                                size="sm" 
                                className="flex-1 bg-primary text-white"
                                onClick={() => { setSelectedFineId(fine.maBienBan); setPaymentModalOpen(true); }}
                              >
                                Nộp phạt trực tuyến
                              </Button>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* List raw/pending violations */}
                {lookupResult.violations.length > 0 && (
                  <div className="space-y-3 pt-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <Camera className="w-5 h-5 text-primary" />
                      Lỗi vi phạm ghi nhận từ Camera AI ({lookupResult.violations.length})
                    </h3>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      {lookupResult.violations.map(violation => (
                        <div key={violation.maViPham} className="bg-slate-950 rounded-xl border border-slate-850 overflow-hidden group">
                          <div className="relative aspect-video overflow-hidden bg-slate-900">
                            <img 
                              src={violation.anhBangChung} 
                              alt="Bằng chứng vi phạm" 
                              className="w-full h-full object-cover transition-transform group-hover:scale-105"
                            />
                            <div className="absolute top-2 left-2">
                              <Badge variant="secondary" className="bg-black/70 border-none text-white text-[10px]">
                                AI Camera
                              </Badge>
                            </div>
                          </div>
                          <div className="p-4 space-y-2">
                            <span className="text-[10px] text-slate-500 font-mono tracking-wider">{violation.maViPham}</span>
                            <h4 className="text-sm font-bold text-white truncate">{VIOLATION_TYPE_LABELS[violation.loaiViPham as any]}</h4>
                            <p className="text-[11px] text-slate-400 line-clamp-1">{violation.viTri}</p>
                            <p className="text-[11px] text-slate-400">{new Date(violation.thoiGianViPham).toLocaleString('vi-VN')}</p>
                            <div className="flex items-center justify-between pt-2">
                              <span className="text-[10px] text-slate-500">Trạng thái:</span>
                              <Badge variant={violation.trangThai === 'DA_XAC_MINH' ? 'success' : 'warning'} className="text-[9px] py-0 px-1">
                                {violation.trangThai === 'DA_XAC_MINH' ? 'Đã duyệt phạt' : 'Chờ xác minh'}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          /* TAB 2: OFFICER LOGIN */
          <div className="w-full max-w-sm bg-slate-950/60 p-6 rounded-xl border border-slate-850 shadow-xl space-y-4 animate-fade-in">
            <div className="text-center space-y-1">
              <div className="w-10 h-10 rounded-lg bg-primary/20 border border-primary flex items-center justify-center mx-auto text-primary mb-2">
                <Lock className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-bold text-white">Đăng Nhập Cán Bộ</h2>
              <p className="text-xs text-slate-400">Dành cho Cảnh sát giao thông và Nhân viên kỹ thuật vận hành</p>
            </div>

            {loginError && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-xl text-xs text-destructive-foreground text-center">
                {loginError}
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Email ngành</label>
                <input
                  type="email"
                  placeholder="nhap@phatnguoi.vn"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-primary transition-all"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold flex items-center gap-1.5"><Lock className="w-3.5 h-3.5" /> Mật khẩu</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-white text-sm focus:outline-none focus:border-primary transition-all"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" className="w-full py-2 bg-primary text-white font-bold rounded-lg mt-2" disabled={loginLoading}>
                {loginLoading ? 'Đang xác thực...' : 'Đăng nhập hệ thống'}
              </Button>
            </form>
          </div>
        )}
      </main>

      {/* Payment Simulator Modal */}
      <Dialog open={paymentModalOpen} onOpenChange={setPaymentModalOpen}>
        <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-slate-100">
          <DialogHeader>
            <DialogTitle className="text-white">Nộp Phạt Trực Tuyến (Giả Lập)</DialogTitle>
          </DialogHeader>
          {paymentSuccessMsg ? (
            <div className="text-center p-6 space-y-3">
              <CheckCircle2 className="w-16 h-16 text-success mx-auto" />
              <h4 className="text-lg font-bold text-white">Thanh Toán Hoàn Tất</h4>
              <p className="text-sm text-slate-400">{paymentSuccessMsg}</p>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-slate-300">
                Bạn đang thực hiện nộp phạt trực tuyến cho biên bản <strong className="text-white">{selectedFineId}</strong>. Đây là môi trường giả lập cổng thanh toán trực tuyến.
              </p>
              <div className="space-y-2">
                <label className="text-xs text-slate-400">Chọn ngân hàng / ví điện tử</label>
                <div className="grid grid-cols-1 gap-2">
                  {['Thanh toán qua VNPAY / QR Code'].map(method => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`p-3 rounded-lg border text-sm font-semibold transition-all border-primary bg-primary/10 text-white`}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>
              <div className="pt-4 flex gap-2 border-t border-slate-800">
                <Button variant="outline" className="flex-1 border-slate-850" onClick={() => setPaymentModalOpen(false)}>Hủy</Button>
                <Button className="flex-1 bg-primary text-white flex gap-1.5" onClick={handlePayment} disabled={paymentLoading}>
                  <CreditCard className="w-4 h-4" />
                  {paymentLoading ? 'Đang xử lý...' : 'Xác nhận nộp phạt'}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Appeal Submission Modal */}
      <Dialog open={appealModalOpen} onOpenChange={setAppealModalOpen}>
        <DialogContent className="sm:max-w-md bg-slate-950 border-slate-800 text-slate-100">
          <DialogHeader>
            <DialogTitle className="text-white">Gửi Đơn Khiếu Nại Biên Bản</DialogTitle>
          </DialogHeader>
          {appealSuccessMsg ? (
            <div className="text-center p-6 space-y-3">
              <FileCheck2 className="w-16 h-16 text-success mx-auto" />
              <h4 className="text-lg font-bold text-white">Đã Tiếp Nhận Khiếu Nại</h4>
              <p className="text-sm text-slate-300">{appealSuccessMsg}</p>
            </div>
          ) : (
            <form onSubmit={handleAppeal} className="space-y-4">
              <p className="text-xs text-slate-400">
                Vui lòng điền đúng thông tin chính chủ xe và lý do giải trình chi tiết về biên bản <strong className="text-white">{selectedFineId}</strong> để cán bộ thụ lý kiểm duyệt.
              </p>
              <div className="space-y-3 text-sm">
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Họ và tên người khiếu nại</label>
                  <input
                    type="text"
                    placeholder="Nguyễn Văn A"
                    value={appealName}
                    onChange={(e) => setAppealName(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Số điện thoại liên hệ</label>
                  <input
                    type="tel"
                    placeholder="090xxxxxxx"
                    value={appealPhone}
                    onChange={(e) => setAppealPhone(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs text-slate-400">Lý do khiếu nại / Giải trình lỗi</label>
                  <textarea
                    placeholder="Giải trình chi tiết lý do vi phạm hoặc sự cố nhận diện nhầm biển số..."
                    value={appealReason}
                    onChange={(e) => setAppealReason(e.target.value)}
                    rows={4}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-white text-xs focus:outline-none focus:border-primary resize-none"
                    required
                  />
                </div>
              </div>
              <div className="pt-4 flex gap-2 border-t border-slate-800">
                <Button type="button" variant="outline" className="flex-1 border-slate-850" onClick={() => setAppealModalOpen(false)}>Hủy</Button>
                <Button type="submit" className="flex-1 bg-primary text-white flex gap-1.5" disabled={appealLoading}>
                  <Send className="w-4 h-4" />
                  {appealLoading ? 'Đang gửi...' : 'Gửi đơn khiếu nại'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Footer Info */}
      <footer className="w-full bg-slate-950 p-4 border-t border-slate-900 text-center text-xs text-slate-500">
        <p>© 2026 Cục Cảnh sát Giao thông - Bộ Công An. Phát triển dựa trên nền tảng AI Camera Giám sát Giao thông Quốc gia.</p>
      </footer>
    </div>
  );
}
