"use client";

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Bus, MapPin, Clock, Search, Plane, Loader2, CheckCircle, Armchair, Calendar } from 'lucide-react';

const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://127.0.0.1:5200';

interface BusRoute {
  id: string;
  from: string;
  to: string;
  tourId: string;
  tourTitle: string;
  operator: string;
  busType: string;
  departure: string;
  duration: string;
  price: number;
  seatsAvailable: number;
  image: string;
}

interface BusTicketResult {
  id: string;
  from: string;
  to: string;
  date: string;
  seats: number;
}

const fallbackRoutes: BusRoute[] = [
  { id: 'BUS-1', from: 'Hà Nội', to: 'Quảng Ninh', tourId: '1', tourTitle: 'Du ngoạn Vịnh Hạ Long', operator: 'Hoàng Long', busType: 'Giường nằm', departure: '07:00', duration: '3 giờ 30 phút', price: 250000, seatsAvailable: 28, image: '' },
  { id: 'BUS-2', from: 'Hà Nội', to: 'Quảng Ninh', tourId: '1', tourTitle: 'Du ngoạn Vịnh Hạ Long', operator: 'Kumho Việt Thanh', busType: 'Limousine', departure: '13:30', duration: '3 giờ', price: 350000, seatsAvailable: 11, image: '' },
  { id: 'BUS-3', from: 'TP. Hồ Chí Minh', to: 'Kiên Giang', tourId: '2', tourTitle: 'Thiên đường Phú Quốc', operator: 'Phương Trang', busType: 'Giường nằm', departure: '06:30', duration: '6 giờ', price: 320000, seatsAvailable: 32, image: '' },
  { id: 'BUS-4', from: 'Hà Nội', to: 'Lào Cai', tourId: '3', tourTitle: 'Mù Cang Chải - Sa Pa', operator: 'Sao Việt', busType: 'Giường nằm', departure: '21:00', duration: '5 giờ 30 phút', price: 300000, seatsAvailable: 24, image: '' },
  { id: 'BUS-5', from: 'Hà Nội', to: 'Lào Cai', tourId: '3', tourTitle: 'Mù Cang Chải - Sa Pa', operator: 'Inter Bus Line', busType: 'Limousine', departure: '22:30', duration: '5 giờ', price: 420000, seatsAvailable: 9, image: '' },
  { id: 'BUS-6', from: 'Huế', to: 'Đà Nẵng', tourId: '4', tourTitle: 'Biển xanh Đà Nẵng', operator: 'Hải Vân', busType: 'Ghế ngồi', departure: '08:00', duration: '2 giờ 30 phút', price: 120000, seatsAvailable: 40, image: '' },
  { id: 'BUS-7', from: 'Đà Nẵng', to: 'Quảng Nam', tourId: '5', tourTitle: 'Phố cổ Hội An', operator: 'Barri Travel', busType: 'Limousine', departure: '09:00', duration: '1 giờ', price: 90000, seatsAvailable: 16, image: '' },
  { id: 'BUS-8', from: 'TP. Hồ Chí Minh', to: 'Khánh Hòa', tourId: '6', tourTitle: 'Nha Trang - Vịnh xanh', operator: 'Phương Trang', busType: 'Giường nằm', departure: '20:00', duration: '8 giờ', price: 280000, seatsAvailable: 30, image: '' },
];

function BusPageInner() {
  const router = useRouter();
  const navigate = (url: string) => router.push(url);
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const initialDestination = searchParams.get('destination') || '';
  const [searchTerm, setSearchTerm] = useState(initialDestination);
  const [routes, setRoutes] = useState<BusRoute[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedRoute, setSelectedRoute] = useState<BusRoute | null>(null);
  const [date, setDate] = useState('');
  const [seats, setSeats] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [successTicket, setSuccessTicket] = useState<BusTicketResult | null>(null);

  const fetchRoutes = async (destination: string) => {
    try {
      setLoading(true);
      const url = destination
        ? `${BACKEND_URL}/api/buses?destination=${encodeURIComponent(destination)}`
        : `${BACKEND_URL}/api/buses`;
      const response = await fetch(url);
      if (!response.ok) throw new Error('Không thể tải tuyến xe');
      const data = await response.json();
      setRoutes(data);
    } catch {
      const dest = destination.toLowerCase();
      setRoutes(
        dest
          ? fallbackRoutes.filter(r =>
              r.to.toLowerCase().includes(dest) ||
              r.from.toLowerCase().includes(dest) ||
              r.tourTitle.toLowerCase().includes(dest))
          : fallbackRoutes
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoutes(initialDestination);
  }, [initialDestination]);

  const handleSearch = () => {
    fetchRoutes(searchTerm);
  };

  const openBooking = (route: BusRoute) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSelectedRoute(route);
    setDate('');
    setSeats(1);
  };

  const handleConfirmBooking = async () => {
    if (!selectedRoute || !user) return;
    if (!date) {
      alert('Vui lòng chọn ngày khởi hành');
      return;
    }
    try {
      setSubmitting(true);
      const response = await fetch(`${BACKEND_URL}/api/bus-bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          routeId: selectedRoute.id,
          userId: user.id,
          userEmail: user.email,
          date,
          seats,
        }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.message || 'Đặt vé thất bại');
      }
      const ticket = await response.json();
      setSelectedRoute(null);
      setSuccessTicket(ticket);
      fetchRoutes(searchTerm);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Lỗi kết nối máy chủ');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => navigate('/')}>
              <Plane className="size-8 text-blue-600" />
              <span className="text-2xl text-gray-900 font-bold">TravelHub</span>
            </div>
            <button onClick={() => navigate('/')} className="text-blue-600 hover:text-blue-700 font-semibold cursor-pointer">
              ← Quay lại
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-left mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Bus className="size-8 text-blue-600" />
            <h1 className="text-3xl text-gray-900 font-bold">Đặt vé xe khách</h1>
          </div>
          <p className="text-gray-600">Đặt xe khách đi tới điểm đến của các tour có sẵn</p>
        </div>

        {/* Search bar */}
        <div className="bg-white rounded-xl p-4 shadow-sm mb-8 flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="Tìm theo điểm đến hoặc tên tour..."
              className="w-full pl-10 pr-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            />
          </div>
          <button
            onClick={handleSearch}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 font-semibold cursor-pointer"
          >
            <Search className="size-5" />
            Tìm tuyến xe
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="size-10 text-blue-600 animate-spin" />
            <span className="ml-3 text-gray-600 text-lg">Đang tải tuyến xe...</span>
          </div>
        ) : routes.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100 shadow-sm">
            <Bus className="size-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 font-semibold">Không tìm thấy tuyến xe phù hợp</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-gray-600 text-left font-medium">{routes.length} tuyến xe được tìm thấy</p>
            {routes.map((route) => (
              <div key={route.id} className="bg-white rounded-xl p-6 border border-gray-100 shadow-sm text-left">
                <div className="flex flex-col md:flex-row md:items-center gap-4">
                  <div className="size-12 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <Bus className="size-6 text-blue-600" />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-xl text-gray-900 font-bold">{route.from} → {route.to}</h3>
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-semibold">{route.busType}</span>
                    </div>
                    <p className="text-sm text-gray-500 mb-2">{route.operator} • Tour: {route.tourTitle}</p>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
                      <span className="flex items-center gap-1"><Clock className="size-4 text-gray-400" /> {route.departure} • {route.duration}</span>
                      <span className="flex items-center gap-1"><Armchair className="size-4 text-gray-400" /> Còn {route.seatsAvailable} ghế</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between md:flex-col md:items-end gap-2">
                    <div className="text-2xl text-blue-600 font-bold">{route.price.toLocaleString('vi-VN')}đ</div>
                    <button
                      onClick={() => openBooking(route)}
                      disabled={route.seatsAvailable < 1}
                      className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold text-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {route.seatsAvailable < 1 ? 'Hết vé' : 'Đặt vé'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedRoute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-left">
            <h2 className="text-2xl text-gray-900 mb-1 font-bold">Đặt vé xe khách</h2>
            <p className="text-gray-500 text-sm mb-6">{selectedRoute.from} → {selectedRoute.to} • {selectedRoute.operator}</p>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Ngày khởi hành</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full pl-10 pr-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-700 mb-2 font-medium">Số vé</label>
                <div className="relative">
                  <Armchair className="absolute left-3 top-1/2 -translate-y-1/2 size-5 text-gray-400" />
                  <input
                    type="number"
                    value={seats}
                    onChange={(e) => setSeats(Math.max(1, Math.min(selectedRoute.seatsAvailable, parseInt(e.target.value) || 1)))}
                    min="1"
                    max={selectedRoute.seatsAvailable}
                    className="w-full pl-10 pr-4 py-3 border rounded-lg outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                </div>
              </div>
            </div>

            <div className="border-t pt-4 mb-6 flex justify-between text-lg font-bold">
              <span className="text-gray-900">Tổng cộng</span>
              <span className="text-blue-600">{(selectedRoute.price * seats).toLocaleString('vi-VN')}đ</span>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setSelectedRoute(null)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium cursor-pointer"
              >
                Hủy
              </button>
              <button
                onClick={handleConfirmBooking}
                disabled={submitting}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium cursor-pointer disabled:opacity-50"
              >
                {submitting ? 'Đang đặt...' : 'Xác nhận đặt vé'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {successTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <CheckCircle className="size-8 text-green-600" />
            </div>
            <h2 className="text-2xl text-gray-900 mb-2 font-bold">Đặt vé thành công!</h2>
            <p className="text-gray-600 mb-2 text-sm">
              Mã vé: <span className="font-bold text-gray-900">{successTicket.id}</span>
            </p>
            <p className="text-gray-600 mb-6 text-sm">
              {successTicket.from} → {successTicket.to} • {successTicket.date} • {successTicket.seats} vé
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setSuccessTicket(null)}
                className="flex-1 px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium cursor-pointer"
              >
                Đặt tiếp
              </button>
              <button
                onClick={() => navigate('/dashboard')}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium cursor-pointer"
              >
                Xem vé của tôi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function BusPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="size-10 text-blue-600 animate-spin" />
      </div>
    }>
      <BusPageInner />
    </Suspense>
  );
}
