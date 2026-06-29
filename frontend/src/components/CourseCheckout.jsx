import React, { useState } from "react";
import { X, CreditCard, Loader2, CheckCircle2, ShieldCheck, AlertCircle } from "lucide-react";

export default function CourseCheckout({ course, onClose, onPaymentSuccess }) {
  const [method, setMethod] = useState("momo"); // "momo" | "vnpay" | "stripe"
  const [processing, setProcessing] = useState(false);
  const [paid, setPaid] = useState(false);

  const handleSimulatePayment = () => {
    setProcessing(true);
    
    // Simulate transaction delay
    setTimeout(() => {
      setProcessing(false);
      setPaid(true);
      
      // Notify parent component of successful enrollment after 1.5s
      setTimeout(() => {
        onPaymentSuccess(course.id);
      }, 1500);
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-100 relative overflow-hidden flex flex-col md:flex-row animate-fadeIn">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition z-10"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Left Side: Invoice Summary */}
        <div className="md:w-1/2 bg-slate-50 p-8 border-r border-slate-100 flex flex-col justify-between">
          <div className="space-y-6">
            <div>
              <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-lg text-[10px] font-extrabold uppercase tracking-wider">
                Hóa đơn mua khóa học
              </span>
              <h3 className="text-xl font-black text-slate-800 mt-2 leading-snug">{course.title}</h3>
              <p className="text-xs text-slate-400 font-semibold mt-1">Cung cấp bởi E-Learning platform</p>
            </div>

            <div className="border-t border-dashed border-slate-200 pt-4 space-y-2 text-sm text-slate-600 font-medium">
              <div className="flex justify-between">
                <span>Học phí gốc</span>
                <span className="text-slate-400 line-through">{(course.price * 1.2).toLocaleString("vi-VN")} đ</span>
              </div>
              <div className="flex justify-between text-blue-600 font-bold">
                <span>Giảm giá E-Learning</span>
                <span>-{(course.price * 0.2).toLocaleString("vi-VN")} đ</span>
              </div>
              <div className="border-t border-slate-200 my-2 pt-2 flex justify-between font-black text-lg text-slate-800">
                <span>Tổng cộng</span>
                <span className="text-indigo-600">{course.price.toLocaleString("vi-VN")} đ</span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-[11px] text-slate-500 flex gap-2 mt-4 md:mt-0">
            <ShieldCheck className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
            <span>Thanh toán được bảo mật 256-bit SSL. Hệ thống tự động kích hoạt khóa học ngay sau khi giao dịch thành công.</span>
          </div>
        </div>

        {/* Right Side: Gateway & Action */}
        <div className="md:w-1/2 p-8 flex flex-col justify-center">
          {paid ? (
            <div className="text-center space-y-4 py-8 animate-scaleUp">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle2 className="w-9 h-9" />
              </div>
              <h4 className="text-lg font-black text-slate-800">Thanh Toán Thành Công!</h4>
              <p className="text-xs text-slate-500 leading-relaxed px-4">
                Hóa đơn đã được gửi về email của bạn. Hệ thống đang kích hoạt khóa học...
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <h4 className="text-sm font-bold text-slate-700 uppercase tracking-wider">Chọn cổng thanh toán:</h4>
              
              {/* Gateways Grid */}
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setMethod("momo")}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition ${
                    method === "momo" ? "border-[#a50064] bg-[#a50064]/5 font-bold" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <img src="https://img.icons8.com/color/24/momo-gift.png" alt="Momo" className="w-6 h-6" />
                  <span className="text-[10px] text-slate-700">Ví Momo</span>
                </button>

                <button
                  onClick={() => setMethod("vnpay")}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition ${
                    method === "vnpay" ? "border-blue-600 bg-blue-50/50 font-bold" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <span className="w-6 h-6 bg-blue-600 text-white text-[9px] font-black rounded flex items-center justify-center">VN</span>
                  <span className="text-[10px] text-slate-700">VNPAY QR</span>
                </button>

                <button
                  onClick={() => setMethod("stripe")}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition ${
                    method === "stripe" ? "border-indigo-600 bg-indigo-50/50 font-bold" : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <CreditCard className="w-6 h-6 text-indigo-600" />
                  <span className="text-[10px] text-slate-700">Thẻ Visa/Master</span>
                </button>
              </div>

              {/* Dynamic Action Details */}
              <div className="bg-slate-50 border rounded-2xl p-4 flex flex-col items-center text-center">
                {method === "momo" && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 font-medium">Quét mã QR sau để hoàn tất mua hàng:</p>
                    <div className="w-32 h-32 bg-white border border-slate-200 rounded-xl p-1.5 mx-auto shadow-sm flex items-center justify-center">
                      {/* Simulated dynamic QR code */}
                      <img src="https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=momo_elearning_invoice_102938" alt="Mock QR Code" />
                    </div>
                    <p className="text-[10px] text-slate-400">Giao dịch Momo tự động chuyển hướng sau khi quét.</p>
                  </div>
                )}

                {method === "vnpay" && (
                  <div className="space-y-2 py-4">
                    <p className="text-xs text-slate-600 font-medium">Nhấp nút bên dưới để mở giao diện cổng thanh toán VNPAY QR.</p>
                  </div>
                )}

                {method === "stripe" && (
                  <div className="space-y-3 w-full text-left">
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="col-span-2">
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Số thẻ *</label>
                        <input type="text" defaultValue="4242 •••• •••• 4242" disabled className="w-full p-2 border rounded-lg bg-slate-100 cursor-not-allowed" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">Hạn dùng *</label>
                        <input type="text" defaultValue="12/28" disabled className="w-full p-2 border rounded-lg bg-slate-100 cursor-not-allowed" />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 mb-0.5">CVC *</label>
                        <input type="text" defaultValue="•••" disabled className="w-full p-2 border rounded-lg bg-slate-100 cursor-not-allowed" />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <button
                onClick={handleSimulatePayment}
                disabled={processing}
                className="w-full py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-blue-100 transition flex items-center justify-center gap-1.5"
              >
                {processing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang đồng bộ cổng thanh toán...
                  </>
                ) : (
                  "Xác nhận thanh toán (Simulate Webhook)"
                )}
              </button>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
