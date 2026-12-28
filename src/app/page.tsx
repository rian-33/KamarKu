'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { addDays, hotelToday } from '@/lib/date';
import { HotelIcon, type HotelIconName } from '@/components/hotel-icon';
import { CasaSol } from '@/components/ui/casa-sol';
import { BookingTicketCard } from '@/components/ui/booking-ticket-card';
import { RoomCard } from '@/components/ui/room-card';
import { MealCard } from '@/components/ui/meal-card';
import { FacilityCard } from '@/components/ui/facility-card';
import { ReviewsSection } from '@/components/ui/reviews-section';

type Tab = 'beranda' | 'kamar' | 'fasilitas' | 'makan' | 'tentang';
type Room = {
  id: string;
  name: string;
  description: string;
  price: number;
  capacity: number;
  stock: number;
  image: string;
  amenities: string[];
};
type Facility = { id?: string; name: string; category: string; description: string; image: string };
type Schedule = {
  id: number;
  mealType: 'BREAKFAST' | 'LUNCH' | 'DINNER';
  startTime: string;
  endTime: string;
};
type Booking = {
  code: string;
  name: string;
  email: string;
  roomId: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  total: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
};
const initialRooms: Room[] = [
  {
    id: 'garden',
    name: 'Garden Room',
    description: 'Kamar nyaman dengan balkon pribadi menghadap taman tropis.',
    price: 780000,
    capacity: 2,
    stock: 5,
    image:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    amenities: ['King bed', 'Balkon', 'Wi-Fi', 'Sarapan'],
  },
  {
    id: 'deluxe',
    name: 'Deluxe Retreat',
    description: 'Ruang lega dengan interior kayu hangat dan area duduk santai.',
    price: 1120000,
    capacity: 2,
    stock: 4,
    image:
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    amenities: ['King bed', 'Bathtub', 'Wi-Fi', 'Sarapan'],
  },
  {
    id: 'family',
    name: 'Family Suite',
    description: 'Ruang luas untuk keluarga, lengkap dengan ruang keluarga terpisah.',
    price: 1680000,
    capacity: 4,
    stock: 3,
    image:
      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    amenities: ['2 kamar', 'Ruang keluarga', 'Wi-Fi', 'Sarapan'],
  },
  {
    id: 'family-garden',
    name: 'Family Garden Villa',
    description: 'Villa keluarga dengan dua kamar tidur dan teras pribadi yang menghadap taman tropis.',
    price: 2180000,
    capacity: 4,
    stock: 3,
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    amenities: ['2 kamar tidur', 'Teras pribadi', 'Ruang keluarga', 'Wi-Fi', 'Sarapan'],
  },
  {
    id: 'family-pool',
    name: 'Family Pool Suite',
    description: 'Suite keluarga dengan area duduk luas dan akses langsung ke kolam renang.',
    price: 2580000,
    capacity: 5,
    stock: 2,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    amenities: ['2 kamar tidur', 'Akses kolam renang', 'Ruang keluarga', 'Wi-Fi', 'Sarapan'],
  },
  {
    id: 'group-retreat',
    name: 'Group Retreat Residence',
    description: 'Hunian lega untuk perjalanan bersama, dilengkapi tiga area tidur dan ruang berkumpul.',
    price: 2980000,
    capacity: 5,
    stock: 2,
    image: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1200&q=85',
    amenities: ['3 area tidur', 'Ruang keluarga', 'Dapur kecil', 'Wi-Fi', 'Sarapan'],
  },
  {
    id: 'grand-family-villa',
    name: 'Grand Family Villa',
    description: 'Villa terbesar untuk keluarga besar dengan tiga kamar tidur dan ruang makan bersama.',
    price: 3580000,
    capacity: 6,
    stock: 2,
    image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=85',
    amenities: ['3 kamar tidur', 'Ruang makan', 'Teras pribadi', 'Wi-Fi', 'Sarapan'],
  },
];
const initialFacilities: Facility[] = [
  {
    id: 'facility-1',
    name: 'Kolam Renang Tropis',
    category: 'Relaksasi',
    description:
      'Kolam renang outdoor dikelilingi taman rimbun, buka setiap hari pukul 07.00–20.00.',
    image: 'photo-1576013551627-0cc20b96c2a7',
  },
  {
    id: 'facility-2',
    name: 'Restoran Senja',
    category: 'Kuliner',
    description: 'Sajian Nusantara dan hidangan musiman dengan bahan segar dari petani lokal.',
    image: 'photo-1414235077428-338989a2e8c0',
  },
  {
    id: 'facility-3',
    name: 'Ruang Kebugaran',
    category: 'Kebugaran',
    description: 'Peralatan kardio dan beban untuk menjaga rutinitas Anda selama menginap.',
    image: 'photo-1534438327276-14e5300c3a48',
  },
  {
    id: 'facility-4',
    name: 'Spa Purnama',
    category: 'Relaksasi',
    description: 'Perawatan tradisional yang menenangkan dengan bahan alami pilihan.',
    image: 'photo-1540555700478-4be289fbecef',
  },
  {
    id: 'facility-5',
    name: 'Ruang Pertemuan',
    category: 'Bisnis',
    description: 'Ruang fleksibel dengan fasilitas presentasi dan dukungan tim kami.',
    image: 'photo-1497366754035-f200968a6e72',
  },
  {
    id: 'facility-6',
    name: 'Taman Rasa',
    category: 'Aktivitas',
    description: 'Kebun herbal kecil yang dapat dijelajahi bersama keluarga.',
    image: 'photo-1416879595882-3373a0480b5b',
  },
];
const facilityDetails: Record<
  string,
  { floor: string; hours: string; amenities: string[]; icon: HotelIconName }
> = {
  'Kolam Renang Tropis': {
    floor: 'Lantai dasar · area taman',
    hours: 'Setiap hari · 07.00–20.00',
    amenities: ['Kolam renang outdoor', 'Kursi berjemur', 'Handuk kolam', 'Area bilas'],
    icon: 'sun',
  },
  'Restoran Senja': {
    floor: 'Lantai dasar',
    hours: 'Setiap hari · 06.30–22.00',
    amenities: [
      'Sarapan, makan siang, dan makan malam',
      'Hidangan Nusantara',
      'Pilihan vegetarian',
      'Area makan indoor dan outdoor',
    ],
    icon: 'utensils',
  },
  'Ruang Kebugaran': {
    floor: 'Lantai 2',
    hours: 'Setiap hari · 06.00–22.00',
    amenities: [
      'Treadmill dan sepeda statis',
      'Dumbbell dan alat beban',
      'Matras olahraga',
      'Air minum',
    ],
    icon: 'chart',
  },
  'Spa Purnama': {
    floor: 'Lantai 1',
    hours: 'Setiap hari · 09.00–21.00',
    amenities: [
      'Pijat tradisional',
      'Perawatan tubuh',
      'Ruang relaksasi',
      'Reservasi melalui front office',
    ],
    icon: 'sparkles',
  },
  'Ruang Pertemuan': {
    floor: 'Lantai 2',
    hours: 'Setiap hari · 08.00–20.00 (reservasi)',
    amenities: ['Proyektor dan layar', 'Wi-Fi', 'Peralatan presentasi', 'Dukungan teknis'],
    icon: 'clipboard',
  },
  'Taman Rasa': {
    floor: 'Lantai dasar · area taman',
    hours: 'Setiap hari · 07.00–18.00',
    amenities: [
      'Kebun herbal',
      'Jalur jalan santai',
      'Area duduk keluarga',
      'Tur kebun berdasarkan permintaan',
    ],
    icon: 'leaf',
  },
};
const initialMeals = [
  {
    type: 'Sarapan',
    time: '06.30 – 10.00',
    icon: '☀',
    dishes: ['Nasi goreng kampung', 'Telur pilihan', 'Buah potong', 'Kopi & teh'],
  },
  {
    type: 'Makan siang',
    time: '12.00 – 14.30',
    icon: '◉',
    dishes: ['Ikan bakar sambal matah', 'Sayur urap', 'Sup bening', 'Es teh serai'],
  },
  {
    type: 'Makan malam',
    time: '18.00 – 21.30',
    icon: '☾',
    dishes: ['Ayam panggang madu', 'Tumis sayuran', 'Nasi pandan', 'Puding kelapa'],
  },
];
const tabs: { id: Tab; label: string; icon: HotelIconName }[] = [
  { id: 'beranda', label: 'Beranda', icon: 'home' },
  { id: 'kamar', label: 'Kamar', icon: 'bed' },
  { id: 'fasilitas', label: 'Fasilitas', icon: 'sparkles' },
  { id: 'makan', label: 'Jam Makan', icon: 'utensils' },
  { id: 'tentang', label: 'Tentang', icon: 'info' },
];
const today = hotelToday;
const tomorrow = () => addDays(today(), 1);
const dayAfterTomorrow = () => addDays(today(), 2);
const rupiah = (value: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(value);
const formatHotelDate = (value: string) =>
  new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${value}T00:00:00Z`));
async function fetchAvailability(checkIn: string, checkOut: string) {
  const response = await fetch(
    `/api/availability?checkIn=${encodeURIComponent(checkIn)}&checkOut=${encodeURIComponent(checkOut)}`,
    { cache: 'no-store', signal: AbortSignal.timeout(12000) },
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? 'Ketersediaan kamar gagal dimuat.');
  return data.rooms as (Room & { available: number })[];
}

export default function HomePage() {
  const [tab, setTab] = useState<Tab>('beranda');
  const [checkIn, setCheckIn] = useState(tomorrow());
  const [checkOut, setCheckOut] = useState(dayAfterTomorrow());
  const [searchedDates, setSearchedDates] = useState({
    checkIn: tomorrow(),
    checkOut: dayAfterTomorrow(),
  });
  const [guests, setGuests] = useState(2);
  const [roomQuery, setRoomQuery] = useState('');
  const [mealDate, setMealDate] = useState(today());
  const [mealItems, setMealItems] = useState(initialMeals);
  const [category, setCategory] = useState('Semua');
  const [rooms, setRooms] = useState(initialRooms);
  const [facilityItems, setFacilityItems] = useState<Facility[]>(initialFacilities);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [serverAvailability, setServerAvailability] = useState<Record<string, number>>({});
  const [availabilityPending, setAvailabilityPending] = useState(true);
  const [notice, setNotice] = useState('');
  const [lookup, setLookup] = useState('');
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [selectedFacility, setSelectedFacility] = useState<Facility | null>(null);
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [admin, setAdmin] = useState(false);
  const [adminLogin, setAdminLogin] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newFacilityName, setNewFacilityName] = useState('');
  const [newFacilityCategory, setNewFacilityCategory] = useState('Relaksasi');
  const [newMenuName, setNewMenuName] = useState('');
  const [newMenuCategory, setNewMenuCategory] = useState<'main' | 'side' | 'dessert' | 'drink'>(
    'main',
  );
  const [newMenuSchedule, setNewMenuSchedule] = useState(1);
  const [schedules, setSchedules] = useState<Schedule[]>([
    { id: 1, mealType: 'BREAKFAST', startTime: '06:30', endTime: '10:00' },
    { id: 2, mealType: 'LUNCH', startTime: '12:00', endTime: '14:30' },
    { id: 3, mealType: 'DINNER', startTime: '18:00', endTime: '21:30' },
  ]);
  const nights = Math.max(
    1,
    Math.round(
      (new Date(searchedDates.checkOut).getTime() - new Date(searchedDates.checkIn).getTime()) /
        86400000,
    ),
  );

  useEffect(() => {
    const hash = window.location.hash.slice(1) as Tab;
    if (tabs.some((item) => item.id === hash)) setTab(hash);
  }, []);
  useEffect(() => {
    const restoreTab = () => {
      const hash = window.location.hash.slice(1) as Tab;
      if (tabs.some((item) => item.id === hash)) setTab(hash);
    };
    window.addEventListener('popstate', restoreTab);
    return () => window.removeEventListener('popstate', restoreTab);
  }, []);
  useEffect(() => {
    let active = true;
    const loadAvailability = async (showPending: boolean) => {
      if (showPending) setAvailabilityPending(true);
      try {
        const fetched = await fetchAvailability(searchedDates.checkIn, searchedDates.checkOut);
        if (!active) return;
        setRooms(fetched.map((room) => ({ ...room, amenities: room.amenities })));
        setServerAvailability(Object.fromEntries(fetched.map((room) => [room.id, room.available])));
        setAvailabilityPending(false);
      } catch (error) {
        if (active) {
          setAvailabilityPending(false);
          setNotice(
            error instanceof DOMException && error.name === 'TimeoutError'
              ? 'Pencarian terlalu lama. Periksa koneksi lalu coba kembali.'
              : error instanceof Error
                ? error.message
                : 'Ketersediaan kamar gagal dimuat.',
          );
        }
      }
    };
    setServerAvailability({});
    void loadAvailability(true);
    const refreshWhenPageReturns = () => {
      void loadAvailability(false);
    };
    window.addEventListener('pageshow', refreshWhenPageReturns);
    return () => {
      active = false;
      window.removeEventListener('pageshow', refreshWhenPageReturns);
    };
  }, [searchedDates]);
  useEffect(() => {
    let active = true;
    fetch('/api/facilities', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        if (active && Array.isArray(data.facilities))
          setFacilityItems(data.facilities as Facility[]);
      })
      .catch(() => {
        if (active) setNotice('Data fasilitas sementara belum dapat dimuat.');
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    let active = true;
    fetch(`/api/meals?date=${mealDate}`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        if (!active || !Array.isArray(data.meals)) return;
        setMealItems(
          data.meals.map(
            (meal: { label: string; time: string; icon: string; menus: { name: string }[] }) => ({
              type: meal.label,
              time: meal.time,
              icon: meal.icon,
              dishes: meal.menus.length
                ? meal.menus.map((menu) => menu.name)
                : ['Menu akan diumumkan'],
            }),
          ),
        );
      })
      .catch(() => {
        if (active) setNotice('Menu pada tanggal ini belum dapat dimuat.');
      });
    return () => {
      active = false;
    };
  }, [mealDate]);
  useEffect(() => {
    if (!admin) return;
    fetch('/api/admin/bookings', { cache: 'no-store' })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? 'Data booking gagal dimuat.');
        setBookings(data.bookings);
      })
      .catch((error: unknown) =>
        setNotice(error instanceof Error ? error.message : 'Data admin gagal dimuat.'),
      );
  }, [admin]);
  useEffect(() => {
    if (!admin) return;
    fetch(`/api/admin/meals?date=${mealDate}`, { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data.schedules)) setSchedules(data.schedules);
      })
      .catch(() => undefined);
  }, [admin, mealDate]);
  useEffect(() => {
    if (!admin) return;
    fetch('/api/admin/facilities', { cache: 'no-store' })
      .then((response) => response.json())
      .then((data) => {
        if (Array.isArray(data.facilities)) setFacilityItems(data.facilities);
      })
      .catch(() => undefined);
  }, [admin]);

  const available = useMemo(
    () => rooms.map((room) => ({ ...room, available: serverAvailability[room.id] ?? 0 })),
    [rooms, serverAvailability],
  );
  const candidateRooms = useMemo(
    () => available.filter((room) => room.capacity >= guests),
    [available, guests],
  );
  const visibleRooms = useMemo(() => {
    const query = roomQuery.trim().toLowerCase();
    return query
      ? candidateRooms.filter((room) => room.name.toLowerCase().includes(query))
      : candidateRooms;
  }, [candidateRooms, roomQuery]);
  const visibleFacilities = facilityItems.filter(
    (item) => category === 'Semua' || item.category === category,
  );

  function navigateTab(nextTab: Tab) {
    if (nextTab !== tab) window.history.pushState(null, '', `#${nextTab}`);
    setTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function showRooms() {
    navigateTab('kamar');
  }
  function showReviews() {
    navigateTab('beranda');
    window.setTimeout(() => document.getElementById('home-reviews')?.scrollIntoView({ behavior: 'smooth' }), 60);
  }
  async function submitBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedRoom || !guestName.trim() || !guestPhone.trim() || !guestEmail.includes('@'))
      return setNotice('Lengkapi nama, nomor telepon, dan alamat email yang valid.');
    if (searchedDates.checkIn < tomorrow() || searchedDates.checkOut <= searchedDates.checkIn)
      return setNotice('Pilih check-in mulai besok dan check-out setelah tanggal check-in.');
    const room = available.find((item) => item.id === selectedRoom.id);
    if (!room || room.available < 1)
      return setNotice('Maaf, kamar ini baru saja habis dipesan. Silakan pilih kamar lain.');
    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: guestName.trim(),
          phone: guestPhone.trim(),
          email: guestEmail.trim(),
          roomId: room.id,
          checkIn: searchedDates.checkIn,
          checkOut: searchedDates.checkOut,
          guests,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? 'Pemesanan gagal disimpan.');
      try {
        const refreshed = await fetchAvailability(searchedDates.checkIn, searchedDates.checkOut);
        setRooms(refreshed.map((room) => ({ ...room, amenities: room.amenities })));
        setServerAvailability(
          Object.fromEntries(refreshed.map((room) => [room.id, room.available])),
        );
      } catch {
        // Booking is already saved; the page reloads availability when the guest returns.
      }
      setSelectedRoom(null);
      window.location.assign(data.booking.paymentUrl);
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Pemesanan gagal. Silakan coba kembali.');
    }
  }
  async function updateStatus(code: string, status: Booking['status']) {
    const response = await fetch(`/api/admin/bookings?code=${encodeURIComponent(code)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Status booking gagal diperbarui.');
    const refreshed = await fetch('/api/admin/bookings', { cache: 'no-store' }).then((result) =>
      result.json(),
    );
    setBookings(refreshed.bookings);
    const availabilityResult = await fetch(
      `/api/availability?checkIn=${checkIn}&checkOut=${checkOut}`,
      { cache: 'no-store' },
    ).then((result) => result.json());
    setServerAvailability(
      Object.fromEntries(
        availabilityResult.rooms.map((item: { id: string; available: number }) => [
          item.id,
          item.available,
        ]),
      ),
    );
  }
  async function addRoom(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newRoomName.trim()) return;
    const response = await fetch('/api/admin/rooms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newRoomName.trim(),
        description: 'Kamar nyaman untuk perjalanan Anda.',
        price: 780000,
        capacity: 2,
        stock: 5,
        amenities: ['King bed', 'Wi-Fi', 'Sarapan'],
      }),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Tipe kamar gagal ditambahkan.');
    setRooms((all) => [...all, data.room]);
    setNewRoomName('');
    const refreshed = await fetch(`/api/availability?checkIn=${checkIn}&checkOut=${checkOut}`, {
      cache: 'no-store',
    }).then((result) => result.json());
    setServerAvailability(
      Object.fromEntries(
        refreshed.rooms.map((item: { id: string; available: number }) => [item.id, item.available]),
      ),
    );
    setNotice('Tipe kamar berhasil ditambahkan.');
  }
  async function saveRoom(event: FormEvent<HTMLFormElement>, room: Room) {
    event.preventDefault();
    const response = await fetch(`/api/admin/rooms/${room.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(room),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Perubahan kamar gagal disimpan.');
    const refreshed = await fetch(`/api/availability?checkIn=${checkIn}&checkOut=${checkOut}`, {
      cache: 'no-store',
    }).then((result) => result.json());
    setServerAvailability(
      Object.fromEntries(
        refreshed.rooms.map((item: { id: string; available: number }) => [item.id, item.available]),
      ),
    );
    setNotice(`Detail ${room.name} berhasil diperbarui.`);
  }
  async function deleteRoom(id: string) {
    const response = await fetch(`/api/admin/rooms/${id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Tipe kamar gagal dihapus.');
    setRooms((all) => all.filter((room) => room.id !== id));
    setNotice('Tipe kamar berhasil dihapus.');
  }
  async function addFacility(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch('/api/admin/facilities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: newFacilityName,
        category: newFacilityCategory,
        description: 'Fasilitas KamarKu untuk kenyamanan selama menginap.',
        image:
          'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=900&q=80',
      }),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Fasilitas gagal ditambahkan.');
    setFacilityItems((all) => [...all, data.facility]);
    setNewFacilityName('');
    setNotice('Fasilitas berhasil ditambahkan.');
  }
  async function deleteFacility(id: string) {
    const response = await fetch(`/api/admin/facilities/${id}`, { method: 'DELETE' });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Fasilitas gagal dihapus.');
    setFacilityItems((all) => all.filter((item) => item.id !== id));
  }
  async function saveFacility(event: FormEvent<HTMLFormElement>, facility: Facility) {
    event.preventDefault();
    if (!facility.id) return;
    const response = await fetch(`/api/admin/facilities/${facility.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(facility),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Perubahan fasilitas gagal disimpan.');
    setNotice(`Fasilitas ${facility.name} berhasil diperbarui.`);
  }
  async function addMenu(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch('/api/admin/meals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scheduleId: newMenuSchedule,
        date: mealDate,
        dishName: newMenuName,
        category: newMenuCategory,
      }),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Menu gagal ditambahkan.');
    setNewMenuName('');
    const updated = await fetch(`/api/meals?date=${mealDate}`, { cache: 'no-store' }).then(
      (result) => result.json(),
    );
    setMealItems(
      updated.meals.map(
        (meal: { label: string; time: string; icon: string; menus: { name: string }[] }) => ({
          type: meal.label,
          time: meal.time,
          icon: meal.icon,
          dishes: meal.menus.length ? meal.menus.map((menu) => menu.name) : ['Menu akan diumumkan'],
        }),
      ),
    );
    setNotice('Menu berhasil ditambahkan.');
  }
  async function deleteMenu(name: string, schedule: number) {
    const result = await fetch(`/api/admin/meals?date=${mealDate}`, { cache: 'no-store' }).then(
      (response) => response.json(),
    );
    const menu = result.menus?.find(
      (item: { dishName: string; scheduleId: number; id: string }) =>
        item.dishName === name && item.scheduleId === schedule,
    );
    if (!menu) return;
    const response = await fetch(`/api/admin/meals?id=${menu.id}`, { method: 'DELETE' });
    if (!response.ok) return setNotice('Menu gagal dihapus.');
    const updated = await fetch(`/api/meals?date=${mealDate}`, { cache: 'no-store' }).then((res) =>
      res.json(),
    );
    setMealItems(
      updated.meals.map(
        (meal: { label: string; time: string; icon: string; menus: { name: string }[] }) => ({
          type: meal.label,
          time: meal.time,
          icon: meal.icon,
          dishes: meal.menus.length ? meal.menus.map((item) => item.name) : ['Menu akan diumumkan'],
        }),
      ),
    );
  }
  async function updateSchedule(event: FormEvent<HTMLFormElement>, schedule: Schedule) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/admin/meals', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        mealType: schedule.mealType,
        startTime: form.get('startTime'),
        endTime: form.get('endTime'),
      }),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Jadwal makan gagal diperbarui.');
    const refreshed = await fetch(`/api/meals?date=${mealDate}`, { cache: 'no-store' }).then(
      (result) => result.json(),
    );
    setMealItems(
      refreshed.meals.map(
        (meal: { label: string; time: string; icon: string; menus: { name: string }[] }) => ({
          type: meal.label,
          time: meal.time,
          icon: meal.icon,
          dishes: meal.menus.length ? meal.menus.map((item) => item.name) : ['Menu akan diumumkan'],
        }),
      ),
    );
    setNotice('Jam makan berhasil diperbarui.');
  }
  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch('/api/admin/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
    });
    const data = await response.json();
    if (!response.ok) return setNotice(data.error ?? 'Login admin gagal.');
    setAdminLogin(false);
    setAdmin(true);
    setNotice('Anda berhasil masuk ke dashboard admin.');
  }
  async function signOut() {
    await fetch('/api/admin/session', { method: 'DELETE' });
    setAdmin(false);
    setBookings([]);
    setNotice('Anda telah keluar dari dashboard admin.');
  }

  const statusLabel: Record<Booking['status'], string> = { pending: 'Menunggu konfirmasi', confirmed: 'Terkonfirmasi', cancelled: 'Dibatalkan', completed: 'Selesai' };
  return <>
    <header className="topbar hotel-pill-nav">
      <a className="brand" href="#beranda" onClick={() => navigateTab('beranda')}><span className="brand-mark">K</span><span>Kamar<span className="brand-light">Ku</span><small>HOTEL & RETREAT</small></span></a>
      <nav className="hotel-pill-links" aria-label="Navigasi utama">
        {tabs.map((item) => <button key={item.id} type="button" className="hotel-pill-link" onClick={() => navigateTab(item.id)} aria-current={tab === item.id ? 'page' : undefined}>{item.label}</button>)}
      </nav>
      <div className="top-actions">
        <button className="hotel-nav-check" onClick={() => { navigateTab('beranda'); window.setTimeout(() => document.getElementById('booking-lookup')?.scrollIntoView({ behavior: 'smooth' }), 50); }}>Cek booking</button>
        <a className="hotel-nav-admin" href="/admin/login">Admin</a>
      </div>
    </header>
    <main>
      {notice && <div className="toast" role="status"><span>{notice}</span><button aria-label="Tutup" onClick={() => setNotice('')}>×</button></div>}
      {tab === 'beranda' && <>
        <CasaSol title="Temukan tenang," accent="rasakan rumah." location="Ubud, Bali" onExploreRooms={showRooms} />
        <section className="intro container"><div><span className="eyebrow">SELAMAT DATANG DI KAMARKU</span><h2>Lebih dari sekadar<br/><em>tempat menginap.</em></h2></div><p>Di sini, hari dimulai dengan udara segar dan berakhir dengan cerita yang ingin dikenang. Nikmati keramahan tulus, ruang yang menenangkan, dan cita rasa lokal.</p></section>
        <section className="quick-grid container">{[{ title: 'Kamar & Suite', text: 'Ruang istirahat pilihan untuk setiap perjalanan.', image: initialRooms[1].image, to: 'kamar' as Tab, number: '01' }, { title: 'Fasilitas', text: 'Temukan cara baru untuk bersantai dan beraktivitas.', image: 'https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=900&q=80', to: 'fasilitas' as Tab, number: '02' }, { title: 'Rasa & Cerita', text: 'Menu musiman yang diracik dari bahan setempat.', image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=900&q=80', to: 'makan' as Tab, number: '03' }].map((card) => <button className="quick-card" key={card.title} onClick={() => navigateTab(card.to)}><div className="quick-photo" style={{ backgroundImage: `url(${card.image})` }}><span>{card.number}</span><b><HotelIcon name="arrow-up-right" size={18}/></b></div><h3>{card.title}</h3><p>{card.text}</p></button>)}</section>
        <section className="quote-band"><div className="quote-inner"><span className="eyebrow eyebrow-light">SEBUAH JEDA DI UBUD</span><h2>Pagi yang tenang,<br/><em>malam yang nyaman.</em></h2><div className="hotel-home-tiles" aria-label="Akses cepat"><button className="hotel-home-tile lead" type="button" onClick={showRooms}><span className="hotel-home-tile-icon" aria-hidden="true"><HotelIcon name="calendar" size={24} strokeWidth={2}/></span><span>Pesan kamar</span></button><button className="hotel-home-tile" type="button" onClick={() => navigateTab('fasilitas')}><span className="hotel-home-tile-icon" aria-hidden="true"><HotelIcon name="sparkles" size={24} strokeWidth={2}/></span><span>Jelajahi fasilitas</span></button><button className="hotel-home-tile" type="button" onClick={() => navigateTab('makan')}><span className="hotel-home-tile-icon" aria-hidden="true"><HotelIcon name="utensils" size={24} strokeWidth={2}/></span><span>Lihat menu &amp; jam makan</span></button><button className="hotel-home-tile" type="button" onClick={() => { navigateTab('beranda'); window.setTimeout(() => document.getElementById('booking-lookup')?.scrollIntoView({ behavior: 'smooth' }), 50); }}><span className="hotel-home-tile-icon" aria-hidden="true"><HotelIcon name="clipboard" size={24} strokeWidth={2}/></span><span>Cek pemesanan</span></button></div></div></section>
      </>}
      {tab === 'kamar' && <section className="page-section container"><PageHead eyebrow="ISTIRAHAT DENGAN CARA ANDA" title={<>Kamar & <em>Suite</em></>} text="Pilih ruang yang paling pas untuk perjalanan Anda. Ketersediaan diperbarui berdasarkan tanggal menginap."/><form className="search-panel" onSubmit={(event) => event.preventDefault()}><div className="ukc-button-raised ukc-raised-fields"><label>Check-in<input className="ukc-raised-control" type="date" min={tomorrow()} value={checkIn} onChange={(e) => { const nextCheckIn = e.target.value; const nextCheckOut = checkOut <= nextCheckIn ? addDays(nextCheckIn, 1) : checkOut; setCheckIn(nextCheckIn); setCheckOut(nextCheckOut); setSearchedDates({ checkIn: nextCheckIn, checkOut: nextCheckOut }); }}/></label><label>Check-out<input className="ukc-raised-control" type="date" min={addDays(checkIn, 1)} value={checkOut} onChange={(e) => { const nextCheckOut = e.target.value; setCheckOut(nextCheckOut); setSearchedDates({ checkIn, checkOut: nextCheckOut }); }}/></label><label>Tamu<select className="ukc-raised-control" value={guests} onChange={(e) => setGuests(Number(e.target.value))}>{[1,2,3,4,5,6].map((n)=><option key={n} value={n}>{n} tamu</option>)}</select></label><label>Cari kamar<input className="ukc-raised-control" type="search" value={roomQuery} onChange={(e) => setRoomQuery(e.target.value)} placeholder="Ketik nama tipe kamar" autoComplete="off"/></label></div></form><div className="results-caption"><span>{availabilityPending ? 'Memeriksa ketersediaan…' : roomQuery.trim() ? `${visibleRooms.length} tipe kamar cocok dengan “${roomQuery.trim()}”` : `${visibleRooms.filter((r) => r.available > 0).length} tipe kamar tersedia`}</span><span>{searchedDates.checkIn} – {searchedDates.checkOut}</span></div>{availabilityPending && <div className="room-loading" role="status" aria-live="polite"><svg className="search-spinner" viewBox="0 0 100 100" aria-hidden="true"><circle className="search-spinner-track" cx="50" cy="50" r="44"/><circle className="search-spinner-progress" cx="50" cy="50" r="44"/></svg><span>Sedang memeriksa ketersediaan kamar…</span></div>}{!availabilityPending && <><div className="room-grid">{visibleRooms.map((room) => <RoomCard key={room.id} name={room.name} description={room.description} priceLabel={rupiah(room.price)} capacity={room.capacity} available={room.available} image={room.image} amenities={room.amenities} onBook={() => { setSelectedRoom(room); setGuestName(''); setGuestEmail(''); setNotice(''); }} />)}</div>{visibleRooms.length === 0 && <div className="empty-state"><span>⌂</span><h3>{roomQuery.trim() ? 'Kamar tidak ditemukan' : 'Belum ada kamar untuk pilihan ini'}</h3><p>{roomQuery.trim() ? `Tidak ada tipe kamar yang cocok dengan “${roomQuery.trim()}”.` : 'Coba ubah pencarian untuk melihat pilihan lainnya.'}</p>{roomQuery.trim() && <button className="button button-outline" onClick={() => setRoomQuery('')}>Hapus pencarian</button>}</div>}</>}</section>}
      {tab === 'fasilitas' && <section className="page-section container"><PageHead eyebrow="RUANG UNTUK MENIKMATI WAKTU" title={<>Fasilitas <em>kami</em></>} text="Setiap sudut dirancang agar Anda dapat beristirahat, menjelajah, dan merasa lebih baik."/><div className="filters">{['Semua', ...Array.from(new Set(facilityItems.map((f)=>f.category)))].map((name)=><button key={name} className={category===name?'selected':''} onClick={()=>setCategory(name)}>{name}</button>)}</div><div className="facility-grid">{visibleFacilities.map((item)=><FacilityCard key={item.name} name={item.name} category={item.category} description={item.description} image={item.image} icon={facilityDetails[item.name]?.icon ?? 'sparkles'} hours={facilityDetails[item.name]?.hours} onOpen={()=>setSelectedFacility(item)} />)}</div></section>}
      {tab === 'makan' && <section className="page-section container"><PageHead eyebrow="DARI DAPUR KAMARKU" title={<>Rasa yang <em>dirayakan.</em></>} text="Menu berganti mengikuti musim dan hasil terbaik dari kebun sekitar. Selalu ada sesuatu yang baru di meja."/><div className="meal-date"><label>Pilih tanggal menu <input type="date" value={mealDate} onChange={(e)=>setMealDate(e.target.value)}/></label><span>Menu untuk {new Intl.DateTimeFormat('id-ID',{dateStyle:'full'}).format(new Date(`${mealDate}T12:00:00`))}</span></div><div className="meal-grid">{mealItems.map((meal)=><MealCard key={meal.type} type={meal.type} time={meal.time} dishes={meal.dishes} />)}</div><div className="info-note"><span><HotelIcon name="sparkles" size={18}/></span><p>Memiliki alergi atau kebutuhan khusus? Hubungi tim kami sebelum kedatangan, kami senang membantu.</p></div></section>}
      {tab === 'tentang' && <section className="page-section container"><PageHead eyebrow="CERITA KAMARKU" title={<>Tempat untuk <em>kembali.</em></>} text="KamarKu Hotel & Retreat menyambut Anda untuk beristirahat dan menikmati waktu dengan lebih tenang."/><div className="about-image"/><div className="about-columns"><div><span className="eyebrow">TENTANG KAMARKU</span><h2>Ruang untuk<br/><em>beristirahat.</em></h2></div><div><p>Temukan pilihan kamar, fasilitas, dan menu yang tersedia selama menginap. Informasi di halaman ini dapat diperbarui oleh tim hotel.</p><p>Untuk pertanyaan mengenai kebijakan dan kebutuhan khusus, silakan hubungi tim kami sebelum kedatangan.</p></div></div><details className="policy"><summary>Kebijakan menginap</summary><p>Check-in mulai pukul 14.00 dan check-out pukul 12.00. Hubungi tim hotel untuk memastikan kebijakan terbaru sebelum memesan.</p></details></section>}
      {tab === 'beranda' && <section className="page-section container contact-section"><PageHead eyebrow="KAMI SIAP MENYAMBUT ANDA" title={<>Sampai jumpa <em>di sini.</em></>} text="Butuh bantuan merencanakan perjalanan? Tim kami dengan senang hati membantu."/><div className="contact-layout"><div className="map-card"><iframe title="Peta lokasi KamarKu Ubud" src="https://maps.google.com/maps?q=Ubud%2C%20Bali&t=&z=13&ie=UTF8&iwloc=&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade"/><a className="map-link" href="https://maps.google.com/?q=Ubud+Bali" target="_blank" rel="noreferrer">Buka di Google Maps ↗</a></div><div className="contact-info"><span className="eyebrow">KUNJUNGI KAMI</span><h3>KamarKu Hotel & Retreat</h3><p>Jl. Raya Sanggingan, Ubud<br/>Gianyar, Bali 80571, Indonesia</p><a href="tel:+623619751234">+62 361 975 1234</a><a href="mailto:hello@kamarku.id">hello@kamarku.id</a><div className="contact-hours"><span>Front office</span><b>Setiap hari · 07.00–22.00</b></div></div></div><div className="lookup" id="booking-lookup"><div><span className="eyebrow">SUDAH MEMESAN?</span><h2>Cek status <em>booking.</em></h2><p>Masukkan kode booking untuk melihat status dan mengajukan pembatalan.</p></div><form onSubmit={async (e)=>{e.preventDefault();try{const response=await fetch(`/api/bookings/${encodeURIComponent(lookup.trim())}`);const data=await response.json();if(!response.ok)throw new Error(data.error);window.location.assign(`/booking/result?code=${encodeURIComponent(data.booking.code)}`);}catch(error){setNotice(error instanceof Error?error.message:'Status booking gagal dimuat.');}}}><label htmlFor="lookup-code">Kode booking</label><div className="lookup-control booking-lookup-tag"><svg className="booking-tag-string" width="30" height="24" viewBox="0 0 30 24" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true"><path d="M29 17C22 3 12 22 1 5"/><path d="M29 17C20 24 9 12 3 20"/></svg><i className="booking-tag-hole" aria-hidden="true"/><input id="lookup-code" value={lookup} onChange={(e)=>setLookup(e.target.value)} placeholder="Contoh: KK12345678"/><button className="button">Cek status ↗</button></div></form></div></section>}
      {tab === 'beranda' && <section className="home-reviews page-section container" id="home-reviews"><PageHead eyebrow="SUARA PARA TAMU" title={<>Cerita yang <em>tinggal.</em></>} text="Baca pengalaman para tamu dan bagikan cerita Anda bersama KamarKu."/><ReviewsSection /></section>}
      {admin && <section className="admin-panel container"><div className="admin-head"><div><span className="eyebrow">AREA PENGELOLA</span><h2>Dashboard <em>KamarKu</em></h2></div><button className="button button-outline" onClick={signOut}>Keluar admin</button></div><div className="stats-row"><div><strong>{rooms.length}</strong><span>Tipe kamar</span></div><div><strong>{rooms.reduce((sum,r)=>sum+r.stock,0)}</strong><span>Total kamar</span></div><div><strong>{bookings.filter((b)=>b.checkIn===today()&&b.status!=='cancelled').length}</strong><span>Check-in hari ini</span></div><div><strong>{bookings.filter((b)=>b.status==='pending').length}</strong><span>Perlu konfirmasi</span></div></div><form className="admin-add" onSubmit={addRoom}><label htmlFor="new-room">Tambah tipe kamar</label><input id="new-room" value={newRoomName} onChange={(e)=>setNewRoomName(e.target.value)} placeholder="Nama tipe kamar"/><button className="button">Tambah</button></form><section className="admin-manage"><h3>Kelola fasilitas</h3><form className="admin-add" onSubmit={addFacility}><label>Nama fasilitas<input required value={newFacilityName} onChange={(e)=>setNewFacilityName(e.target.value)} placeholder="Contoh: Spa Purnama"/></label><label>Kategori<select value={newFacilityCategory} onChange={(e)=>setNewFacilityCategory(e.target.value)}>{['Relaksasi','Kuliner','Kebugaran','Bisnis','Aktivitas','Lainnya'].map((item)=><option key={item}>{item}</option>)}</select></label><button className="button">Tambah</button></form>{facilityItems.map((item)=><div className="admin-simple-row" key={item.id ?? item.name}><span>{item.name} · {item.category}</span><button disabled={!item.id} onClick={()=>item.id && deleteFacility(item.id)}>Hapus</button></div>)}</section><section className="admin-manage"><h3>Kelola menu untuk {mealDate}</h3><form className="admin-add" onSubmit={addMenu}><label>Jadwal<select value={newMenuSchedule} onChange={(e)=>setNewMenuSchedule(Number(e.target.value))}><option value={1}>Sarapan</option><option value={2}>Makan siang</option><option value={3}>Makan malam</option></select></label><label>Nama hidangan<input required value={newMenuName} onChange={(e)=>setNewMenuName(e.target.value)} placeholder="Nama menu"/></label><label>Kategori<select value={newMenuCategory} onChange={(e)=>setNewMenuCategory(e.target.value as typeof newMenuCategory)}><option value="main">Utama</option><option value="side">Pendamping</option><option value="dessert">Penutup</option><option value="drink">Minuman</option></select></label><button className="button">Tambah</button></form>{mealItems.map((meal,index)=><div className="admin-simple-row" key={meal.type}><span>{meal.type} · {meal.dishes.join(', ')}</span><div className="booking-actions">{meal.dishes.filter((dish)=>dish!=='Menu akan diumumkan').map((dish)=><button key={dish} onClick={()=>deleteMenu(dish,index+1)}>Hapus {dish}</button>)}</div></div>)}</section><div className="admin-table"><h3>Daftar booking</h3>{bookings.length===0?<p>Belum ada booking.</p>:bookings.map((booking)=><div className="booking-row" key={booking.code}><div><b>{booking.name}</b><span>{booking.code} · {rooms.find((r)=>r.id===booking.roomId)?.name ?? 'Kamar'} · {booking.checkIn} — {booking.checkOut}</span></div><span className={`status-pill status-${booking.status}`}>{statusLabel[booking.status]}</span><div className="booking-actions">{booking.status==='pending'&&<button onClick={()=>updateStatus(booking.code,'confirmed')}>Konfirmasi</button>}{booking.status!=='cancelled'&&booking.status!=='completed'&&<button onClick={()=>updateStatus(booking.code,'cancelled')}>Batalkan</button>}{booking.status==='confirmed'&&<button onClick={()=>updateStatus(booking.code,'completed')}>Selesaikan</button>}</div></div>)}</div></section>}
      {admin && <section className="admin-schedules container"><h3>Atur jam makan</h3>{schedules.map((schedule) => <form className="schedule-row" key={schedule.id} onSubmit={(event) => updateSchedule(event, schedule)}><b>{schedule.mealType === 'BREAKFAST' ? 'Sarapan' : schedule.mealType === 'LUNCH' ? 'Makan siang' : 'Makan malam'}</b><label>Mulai<input name="startTime" type="time" value={schedule.startTime} onChange={(event) => setSchedules((all) => all.map((item) => item.id === schedule.id ? { ...item, startTime: event.target.value } : item))}/></label><label>Selesai<input name="endTime" type="time" value={schedule.endTime} onChange={(event) => setSchedules((all) => all.map((item) => item.id === schedule.id ? { ...item, endTime: event.target.value } : item))}/></label><button className="button">Simpan</button></form>)}</section>}
      {admin && <section className="room-editor container"><h3>Kelola tipe kamar</h3>{rooms.map((room) => <form className="room-editor-row" key={room.id} onSubmit={(event) => saveRoom(event, room)}><label>Nama<input value={room.name} onChange={(event) => setRooms((all) => all.map((item) => item.id === room.id ? { ...item, name: event.target.value } : item))}/></label><label>Harga / malam<input type="number" min="0" step="10000" value={room.price} onChange={(event) => setRooms((all) => all.map((item) => item.id === room.id ? { ...item, price: Number(event.target.value) } : item))}/></label><label>Kapasitas<input type="number" min="1" max="12" value={room.capacity} onChange={(event) => setRooms((all) => all.map((item) => item.id === room.id ? { ...item, capacity: Number(event.target.value) } : item))}/></label><label>Stok kamar<input type="number" min="0" value={room.stock} onChange={(event) => setRooms((all) => all.map((item) => item.id === room.id ? { ...item, stock: Number(event.target.value) } : item))}/></label><label className="room-description">Deskripsi<input value={room.description} onChange={(event) => setRooms((all) => all.map((item) => item.id === room.id ? { ...item, description: event.target.value } : item))}/></label><div className="booking-actions"><button className="button">Simpan</button><button type="button" onClick={() => deleteRoom(room.id)}>Hapus</button></div></form>)}</section>}
      {admin && <section className="facility-editor container"><h3>Edit detail fasilitas</h3>{facilityItems.map((facility) => <form className="facility-editor-row" key={facility.id ?? facility.name} onSubmit={(event) => saveFacility(event, facility)}><label>Nama<input value={facility.name} onChange={(event) => setFacilityItems((all) => all.map((item) => item.id === facility.id ? { ...item, name: event.target.value } : item))}/></label><label>Kategori<input value={facility.category} onChange={(event) => setFacilityItems((all) => all.map((item) => item.id === facility.id ? { ...item, category: event.target.value } : item))}/></label><label>Deskripsi<input value={facility.description} onChange={(event) => setFacilityItems((all) => all.map((item) => item.id === facility.id ? { ...item, description: event.target.value } : item))}/></label><label>URL foto<input type="url" value={facility.image} onChange={(event) => setFacilityItems((all) => all.map((item) => item.id === facility.id ? { ...item, image: event.target.value } : item))}/></label><button className="button" disabled={!facility.id}>Simpan fasilitas</button></form>)}</section>}
    </main>
    <footer className="footer"><div className="footer-main container"><div><a className="brand brand-footer" href="#beranda" onClick={()=>navigateTab('beranda')}><span className="brand-mark">K</span><span>Kamar<span className="brand-light">Ku</span><small>HOTEL & RETREAT</small></span></a><p>Sebuah jeda yang berarti,<br/>di tengah hangatnya alam Ubud.</p></div><div><span className="eyebrow eyebrow-light">JELAJAHI</span>{tabs.slice(1).map((item)=><button key={item.id} onClick={()=>navigateTab(item.id)}>{item.label}</button>)}<button onClick={showReviews}>Ulasan</button></div><div><span className="eyebrow eyebrow-light">HUBUNGI KAMI</span><p>Ubud, Bali, Indonesia</p><a href="tel:+623619751234">+62 361 975 1234</a><a href="mailto:hello@kamarku.id">hello@kamarku.id</a></div></div><div className="footer-bottom container"><span>© {new Date().getFullYear()} KamarKu Hotel & Retreat</span><span>Dibuat dengan keramahan di Ubud, Bali</span><a href="/admin/login">Masuk admin</a></div></footer>
    {selectedFacility && <div className="modal-backdrop" role="presentation" onClick={(e)=>{if(e.target===e.currentTarget)setSelectedFacility(null);}}><section className="booking-modal facility-modal" role="dialog" aria-modal="true" aria-labelledby="facility-title"><button className="modal-close" aria-label="Tutup" onClick={()=>setSelectedFacility(null)}><HotelIcon name="close" size={20}/></button><span className="eyebrow">{selectedFacility.category.toUpperCase()}</span><h2 id="facility-title">{selectedFacility.name}</h2><p>{selectedFacility.description}</p><div className="facility-detail-row"><span><HotelIcon name="door" size={16}/> Lantai / lokasi</span><strong>{facilityDetails[selectedFacility.name]?.floor ?? 'Silakan tanyakan kepada front office'}</strong></div><div className="facility-detail-row"><span><HotelIcon name="clock" size={16}/> Jam operasional</span><strong>{facilityDetails[selectedFacility.name]?.hours ?? 'Silakan tanyakan kepada front office'}</strong></div><h3><HotelIcon name={facilityDetails[selectedFacility.name]?.icon ?? 'sparkles'} size={20}/> Yang tersedia</h3><ul className="facility-detail-list">{(facilityDetails[selectedFacility.name]?.amenities ?? ['Informasi fasilitas tersedia di front office']).map((amenity)=><li key={amenity}><HotelIcon name="check" size={16}/><span>{amenity}</span></li>)}</ul><button className="button" onClick={()=>setSelectedFacility(null)}>Selesai</button></section></div>}
    {selectedRoom && <div className="modal-backdrop" role="presentation" onClick={(e)=>{if(e.target===e.currentTarget)setSelectedRoom(null);}}><section className="booking-modal booking-modal-ticket" role="dialog" aria-modal="true" aria-labelledby="book-title"><button className="modal-close" aria-label="Tutup" onClick={()=>setSelectedRoom(null)}>×</button><div className="booking-modal-grid"><div className="booking-ticket-column"><BookingTicketCard title={selectedRoom.name} subtitle={`${nights} malam · ${rupiah(selectedRoom.price)} / malam`} guestName={guestName.trim() || 'Nama tamu'} checkIn={formatHotelDate(searchedDates.checkIn)} checkOut={formatHotelDate(searchedDates.checkOut)} totalLabel={rupiah(selectedRoom.price * nights)} barcodeId={`KK-${selectedRoom.id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'ROOM'}-${nights}N`} stubLabel="Tamu" stubValue={guests} /><small className="booking-ticket-note">Selesaikan pembayaran melalui QRIS atau transfer bank. Pembatalan tersedia sampai 2 jam sebelum check-in pukul 14.00 WITA.</small></div><div className="booking-form-column"><span className="eyebrow">PEMESANAN &amp; PEMBAYARAN</span><h2 id="book-title">Satu langkah menuju <em>istirahat.</em></h2><form onSubmit={submitBooking} className="booking-form"><label>Nama lengkap<input required autoComplete="name" value={guestName} onChange={(e)=>setGuestName(e.target.value)} placeholder="Nama lengkap"/></label><label>Nomor telepon<input required type="tel" autoComplete="tel" value={guestPhone} onChange={(e)=>setGuestPhone(e.target.value)} placeholder="08xxxxxxxxxx"/></label><label>Email<input required type="email" autoComplete="email" value={guestEmail} onChange={(e)=>setGuestEmail(e.target.value)} placeholder="nama@email.com"/></label><label>Jumlah tamu<select value={guests} onChange={(e)=>setGuests(Number(e.target.value))}>{Array.from({length:selectedRoom.capacity},(_,i)=>i+1).map((n)=><option key={n} value={n}>{n} tamu</option>)}</select></label><button className="button booking-offset-button">Lanjutkan ke pembayaran ↗</button><small>Booking baru dikonfirmasi setelah pembayaran diterima.</small></form></div></div></section></div>}
    {adminLogin && <div className="modal-backdrop" role="presentation" onClick={(e)=>{if(e.target===e.currentTarget)setAdminLogin(false);}}><section className="booking-modal login-modal" role="dialog" aria-modal="true" aria-labelledby="admin-title"><button className="modal-close" aria-label="Tutup" onClick={()=>setAdminLogin(false)}>×</button><span className="eyebrow">PENGELOLA HOTEL</span><h2 id="admin-title">Masuk ke <em>dashboard.</em></h2><form onSubmit={signIn} className="booking-form"><label>Email<input required name="email" type="email" placeholder="admin@kamarku.id"/></label><label>Password<input required name="password" type="password" placeholder="••••••••"/></label><button className="button">Masuk</button></form></section></div>}
  </>;
}

function PageHead({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: React.ReactNode;
  text: string;
}) {
  return (
    <div className="page-head">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="heading-rule" />
    </div>
  );
}
