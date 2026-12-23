import * as THREE from 'three';
import type { FeatureItem, IconKey, Lang, ProductItem, ServiceItem, StepItem } from '../data/stageContent';
import { ACCENTS } from '../data/stageContent';

const TAU = Math.PI * 2;
const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');

/** Persegi panjang dengan sudut membulat (fallback ke rect bila roundRect tidak tersedia). */
function rrect(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, r: number) {
  x.beginPath();
  if (x.roundRect) x.roundRect(a, b, w, h, r);
  else x.rect(a, b, w, h);
}

/** Membuat canvas offscreen lalu mengubahnya menjadi tekstur Three.js. */
function tex(w: number, h: number, draw: (x: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d')!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Menulis teks dengan pembungkusan baris sederhana, mengembalikan jumlah baris terpakai. */
function wrapText(
  x: CanvasRenderingContext2D,
  txt: string,
  cx: number,
  y: number,
  maxW: number,
  lh: number,
  maxL = 3,
) {
  const words = txt.split(' ');
  let line = '';
  const lines: string[] = [];
  words.forEach((w) => {
    const t = line ? line + ' ' + w : w;
    if (x.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  });
  lines.push(line);
  lines.slice(0, maxL).forEach((l, i) => x.fillText(l, cx, y + i * lh));
  return Math.min(lines.length, maxL);
}

/** Ikon garis vektor untuk layanan, digambar pada sumbu (0,0) dengan skala s. */
export function drawIcon(
  x: CanvasRenderingContext2D,
  type: IconKey,
  cx: number,
  cy: number,
  s: number,
  col: string,
) {
  x.save();
  x.translate(cx, cy);
  x.scale(s, s);
  x.strokeStyle = col;
  x.fillStyle = col;
  x.lineWidth = 7;
  x.lineCap = 'round';
  x.lineJoin = 'round';
  const rr = (a: number, b: number, w: number, h: number, r: number) => rrect(x, a, b, w, h, r);
  switch (type) {
    case 'web':
      rr(-60, -45, 120, 90, 10);
      x.stroke();
      x.beginPath();
      x.moveTo(-60, -20);
      x.lineTo(60, -20);
      x.stroke();
      [-45, -30, -15].forEach((a) => {
        x.beginPath();
        x.arc(a, -32, 4, 0, TAU);
        x.fill();
      });
      x.beginPath();
      x.moveTo(-40, 2);
      x.lineTo(20, 2);
      x.moveTo(-40, 22);
      x.lineTo(40, 22);
      x.stroke();
      break;
    case 'erp':
      ([[-58, 30], [-26, 55], [6, 40], [38, 80]] as [number, number][]).forEach(([a, h]) => {
        rr(a, 45 - h, 22, h, 5);
        x.fill();
      });
      x.beginPath();
      x.moveTo(-68, 52);
      x.lineTo(68, 52);
      x.stroke();
      break;
    case 'app':
      rr(-32, -58, 64, 116, 12);
      x.stroke();
      x.beginPath();
      x.moveTo(-10, -44);
      x.lineTo(10, -44);
      x.stroke();
      ([[-20, -24], [2, -24], [-20, 0], [2, 0]] as [number, number][]).forEach(([a, b]) => {
        rr(a, b, 18, 18, 4);
        x.fill();
      });
      x.beginPath();
      x.arc(0, 42, 4, 0, TAU);
      x.fill();
      break;
    case 'shop':
      x.beginPath();
      x.moveTo(-64, -48);
      x.lineTo(-42, -48);
      x.lineTo(-24, 22);
      x.lineTo(46, 22);
      x.lineTo(58, -24);
      x.lineTo(-36, -24);
      x.stroke();
      [-10, 38].forEach((a) => {
        x.beginPath();
        x.arc(a, 44, 8, 0, TAU);
        x.fill();
      });
      break;
    case 'ai':
      x.beginPath();
      ([[0, -60], [14, -14], [60, 0], [14, 14], [0, 60], [-14, 14], [-60, 0], [-14, -14]] as [number, number][]).forEach(
        ([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)),
      );
      x.closePath();
      x.stroke();
      x.beginPath();
      x.arc(48, -46, 6, 0, TAU);
      x.fill();
      x.beginPath();
      x.arc(-48, 46, 4, 0, TAU);
      x.fill();
      break;
    case 'it':
      x.beginPath();
      x.arc(0, -14, 34, Math.PI * 0.8, Math.PI * 0.2);
      x.lineTo(16, 28);
      x.lineTo(-16, 28);
      x.closePath();
      x.stroke();
      x.beginPath();
      x.moveTo(-12, 42);
      x.lineTo(12, 42);
      x.moveTo(-6, 54);
      x.lineTo(6, 54);
      x.stroke();
      break;
  }
  x.restore();
}

/** Tekstur planet untuk panggung Beranda (tata surya layanan). */
export const planetTexture = (s: ServiceItem) =>
  tex(256, 256, (x, w, h) => {
    x.fillStyle = '#17141f';
    x.fillRect(0, 0, w, h);
    const g = x.createRadialGradient(128, 128, 10, 128, 128, 150);
    g.addColorStop(0, hex(s.c) + '44');
    g.addColorStop(1, hex(s.c) + '00');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = hex(s.c);
    x.lineWidth = 8;
    x.strokeRect(4, 4, w - 8, h - 8);
    drawIcon(x, s.k, 128, 128, 1.05, hex(s.c));
  });

/** Kartu layanan untuk cincin carousel di panggung Layanan. */
export const cardTexture = (s: ServiceItem, i: number, total: number) =>
  tex(512, 680, (x, w, h) => {
    const col = hex(s.c);
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#1f1c29');
    g.addColorStop(1, '#0f0d15');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    const rg = x.createRadialGradient(w / 2, 230, 10, w / 2, 230, 280);
    rg.addColorStop(0, col + '66');
    rg.addColorStop(1, col + '00');
    x.fillStyle = rg;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = col + 'aa';
    x.lineWidth = 4;
    x.strokeRect(8, 8, w - 16, h - 16);
    drawIcon(x, s.k, w / 2, 235, 2, col);
    x.textAlign = 'center';
    x.fillStyle = '#8b8494';
    x.font = '600 26px Inter,system-ui,sans-serif';
    x.fillText(
      String(i + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0'),
      w / 2,
      430,
    );
    x.fillStyle = '#f3ece4';
    x.font = '700 44px Sora,system-ui,sans-serif';
    wrapText(x, s.t, w / 2, 500, w - 70, 54, 2);
    x.fillStyle = col;
    x.fillRect(w / 2 - 32, 618, 64, 6);
  });

/** Ubin modul untuk dinding Fitur. */
export const featureTexture = (f: FeatureItem, i: number) =>
  tex(400, 450, (x, w, h) => {
    const col = hex(ACCENTS[i % ACCENTS.length]);
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#201d2b');
    g.addColorStop(1, '#100e16');
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.strokeStyle = col;
    x.lineWidth = 7;
    x.lineCap = 'round';
    [0, 1, 2].forEach((k) => {
      x.globalAlpha = 1 - k * 0.25;
      x.beginPath();
      x.arc(200, 150, 36 + k * 26, i * 0.7 + k, i * 0.7 + k + 3.6);
      x.stroke();
    });
    x.globalAlpha = 1;
    x.fillStyle = col;
    x.beginPath();
    x.arc(200, 150, 9, 0, TAU);
    x.fill();
    x.textAlign = 'left';
    x.fillStyle = col;
    x.font = '700 30px Sora,system-ui,sans-serif';
    x.fillText(String(i + 1).padStart(2, '0'), 28, 52);
    x.fillStyle = '#f3ece4';
    x.font = '700 38px Sora,system-ui,sans-serif';
    x.textAlign = 'center';
    wrapText(x, f.t, w / 2, 318, w - 50, 46, 3);
  });

/** Papan angka langkah untuk jalur pilar di panggung Proses. */
export const stepTexture = (s: StepItem, i: number) =>
  tex(512, 256, (x, w, h) => {
    const col = hex(ACCENTS[i % ACCENTS.length]);
    x.textAlign = 'center';
    x.fillStyle = col;
    x.font = '800 96px Sora,system-ui,sans-serif';
    x.fillText('0' + (i + 1), w / 2, 120);
    x.fillStyle = '#f3ece4';
    x.font = '700 44px Sora,system-ui,sans-serif';
    x.fillText(s.t, w / 2, 196);
  });

/** Chip melayang di panggung Produk. */
export const chipTexture = (t: string, col: number) =>
  tex(512, 112, (x, w, h) => {
    x.fillStyle = 'rgba(20,18,28,.92)';
    rrect(x, 4, 4, w - 8, h - 8, 50);
    x.fill();
    x.strokeStyle = hex(col);
    x.lineWidth = 3;
    x.stroke();
    x.fillStyle = hex(col);
    x.beginPath();
    x.arc(52, 56, 13, 0, TAU);
    x.fill();
    x.fillStyle = '#f3ece4';
    x.font = '600 34px Inter,system-ui,sans-serif';
    x.textAlign = 'left';
    x.fillText(t, 86, 69);
  });

/** Label sprite untuk penanda lokasi di panggung Kontak. */
export const locationLabelTexture = (title: string, sub: string) =>
  tex(640, 160, (x, w, h) => {
    x.fillStyle = 'rgba(20,18,28,.94)';
    rrect(x, 4, 4, w - 8, h - 8, 40);
    x.fill();
    x.strokeStyle = '#ffc15e';
    x.lineWidth = 3;
    x.stroke();
    x.fillStyle = '#ffc15e';
    x.beginPath();
    x.arc(52, 80, 13, 0, TAU);
    x.fill();
    x.fillStyle = '#f3ece4';
    x.textAlign = 'left';
    x.font = '700 40px Sora,sans-serif';
    x.fillText(title, 84, 74);
    x.fillStyle = '#a69fae';
    x.font = '500 27px Inter,sans-serif';
    x.fillText(sub, 84, 118);
  });

interface MockupLabels {
  erpMenu: string[];
  erpStats: string[];
  erpChart: string;
  erpBranches: string;
  erpBrand: string;
  shopBrand: string;
  shopPromo: string;
  shopPromoSub: string;
  shopProduct: string;
  mobGreeting: string;
  mobHello: string;
  mobTotal: string;
  mobActivity: string;
  mobRows: string[];
  santriBrand: string;
  santriSubtitle: string;
  santriStats: string[];
  santriRows: string[];
  schoolBrand: string;
  schoolGreeting: string;
  schoolHello: string;
  schoolStats: string[];
  schoolSchedule: string[];
  schoolMenu: string[];
}

/** Teks pada ilustrasi layar perangkat, mengikuti bahasa aktif. */
export const MOCKUP_LABELS: Record<Lang, MockupLabels> = {
  id: {
    erpBrand: 'BREN ERP',
    erpMenu: ['Dashboard', 'Penjualan', 'Stok', 'Keuangan', 'SDM', 'Laporan'],
    erpStats: ['Penjualan', 'Pesanan', 'Stok kritis'],
    erpChart: 'Tren penjualan',
    erpBranches: 'Per cabang',
    shopBrand: 'TOKO BREN',
    shopPromo: 'Promo Akhir Tahun',
    shopPromoSub: 'Diskon hingga 40%',
    shopProduct: 'Produk',
    mobGreeting: 'Selamat pagi',
    mobHello: 'Halo, Bu Sari',
    mobTotal: 'Total pesanan bulan ini',
    mobActivity: 'Aktivitas',
    mobRows: ['Pesanan #1042', 'Pembayaran masuk', 'Stok hampir habis', 'Pelanggan baru'],
    santriBrand: 'SANTRIQ',
    santriSubtitle: 'Progres hafalan',
    santriStats: ['Total santri', 'Setoran hari ini', 'Tagihan jatuh tempo'],
    santriRows: ['Ahmad Fauzi', 'Siti Aminah', 'Muhammad Rizki', 'Nur Hidayah'],
    schoolBrand: 'SEKOLAHKU',
    schoolGreeting: 'Selamat pagi',
    schoolHello: 'Halo, Budi',
    schoolStats: ['Kehadiran', 'Tugas', 'Nilai'],
    schoolSchedule: ['Matematika · 07:30', 'B. Inggris · 09:00', 'IPA · 10:30', 'Olahraga · 13:00'],
    schoolMenu: ['Pengumuman', 'Jadwal', 'Nilai', 'SPP'],
  },
  en: {
    erpBrand: 'BREN ERP',
    erpMenu: ['Dashboard', 'Sales', 'Stock', 'Finance', 'HR', 'Reports'],
    erpStats: ['Sales', 'Orders', 'Low stock'],
    erpChart: 'Sales trend',
    erpBranches: 'By branch',
    shopBrand: 'BREN STORE',
    shopPromo: 'Year-End Promo',
    shopPromoSub: 'Up to 40% off',
    shopProduct: 'Product',
    mobGreeting: 'Good morning',
    mobHello: 'Hi, Mrs. Sari',
    mobTotal: 'Orders this month',
    mobActivity: 'Activity',
    mobRows: ['Order #1042', 'Payment received', 'Stock almost out', 'New customer'],
    santriBrand: 'SANTRIQ',
    santriSubtitle: 'Memorization progress',
    santriStats: ['Total students', 'Today’s memorization', 'Overdue bills'],
    santriRows: ['Ahmad Fauzi', 'Siti Aminah', 'Muhammad Rizki', 'Nur Hidayah'],
    schoolBrand: 'MYSCHOOL',
    schoolGreeting: 'Good morning',
    schoolHello: 'Hi, Budi',
    schoolStats: ['Attendance', 'Assignments', 'Grades'],
    schoolSchedule: ['Math · 7:30', 'English · 9:00', 'Science · 10:30', 'Sports · 1:00'],
    schoolMenu: ['News', 'Schedule', 'Grades', 'Tuition'],
  },
};

/** Layar dashboard ERP pada perangkat desktop. */
export const erpTexture = (lang: Lang) =>
  tex(1024, 640, (x, w, h) => {
    const L = MOCKUP_LABELS[lang];
    x.fillStyle = '#0f1117';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#161923';
    x.fillRect(0, 0, 170, h);
    x.fillStyle = '#ff7a3d';
    rrect(x, 24, 22, 34, 34, 10);
    x.fill();
    x.fillStyle = '#e9e4dc';
    x.font = '700 22px Sora,sans-serif';
    x.textAlign = 'left';
    x.fillText(L.erpBrand, 68, 48);
    L.erpMenu.forEach((t, i) => {
      if (i === 0) {
        x.fillStyle = 'rgba(255,122,61,.2)';
        rrect(x, 12, 92, 146, 40, 10);
        x.fill();
      }
      x.fillStyle = i === 0 ? '#ffb38a' : '#8b8494';
      x.font = '500 20px Inter,sans-serif';
      x.fillText(t, 30, 119 + i * 52);
    });
    (
      [
        [L.erpStats[0], 'Rp 48,2 jt', '#3fe0d0'],
        [L.erpStats[1], '124', '#ffc15e'],
        [L.erpStats[2], '7', '#ff5d8f'],
      ] as [string, string, string][]
    ).forEach(([a, b, c], i) => {
      const X = 200 + i * 270;
      x.fillStyle = '#181b26';
      rrect(x, X, 24, 250, 110, 16);
      x.fill();
      x.fillStyle = '#8b8494';
      x.font = '500 18px Inter,sans-serif';
      x.fillText(a, X + 20, 58);
      x.fillStyle = c;
      x.font = '700 34px Sora,sans-serif';
      x.fillText(b, X + 20, 108);
    });
    x.fillStyle = '#181b26';
    rrect(x, 200, 154, 520, 250, 16);
    x.fill();
    x.fillStyle = '#8b8494';
    x.font = '500 18px Inter,sans-serif';
    x.fillText(L.erpChart, 222, 186);
    const pts = [0.7, 0.55, 0.62, 0.4, 0.5, 0.3, 0.36, 0.18];
    const gr = x.createLinearGradient(0, 220, 0, 390);
    gr.addColorStop(0, 'rgba(255,122,61,.4)');
    gr.addColorStop(1, 'rgba(255,122,61,0)');
    x.beginPath();
    pts.forEach((p, i) => {
      const X = 226 + i * (468 / 7);
      const Y = 210 + p * 170;
      i ? x.lineTo(X, Y) : x.moveTo(X, Y);
    });
    x.strokeStyle = '#ff7a3d';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.stroke();
    x.lineTo(694, 390);
    x.lineTo(226, 390);
    x.closePath();
    x.fillStyle = gr;
    x.fill();
    x.fillStyle = '#181b26';
    rrect(x, 740, 154, 260, 250, 16);
    x.fill();
    x.fillStyle = '#8b8494';
    x.font = '500 18px Inter,sans-serif';
    x.fillText(L.erpBranches, 762, 186);
    [0.5, 0.8, 0.35, 0.65, 0.9, 0.45].forEach((p, i) => {
      x.fillStyle = hex(ACCENTS[(i + 2) % ACCENTS.length]);
      rrect(x, 764 + i * 36, 380 - p * 150, 24, p * 150, 6);
      x.fill();
    });
    x.fillStyle = '#181b26';
    rrect(x, 200, 424, 800, 190, 16);
    x.fill();
    (
      [
        ['INV-0231', 'Toko Maju Jaya', 'Rp 4.250.000'],
        ['INV-0230', 'CV Harapan Baru', 'Rp 2.980.000'],
        ['INV-0229', 'PT Samudra Niaga', 'Rp 7.120.000'],
      ] as [string, string, string][]
    ).forEach((r, i) => {
      x.fillStyle = '#e9e4dc';
      x.font = '500 20px Inter,sans-serif';
      x.fillText(r[0], 224, 476 + i * 52);
      x.fillText(r[1], 400, 476 + i * 52);
      x.fillStyle = '#3fe0d0';
      x.fillText(r[2], 790, 476 + i * 52);
      x.fillStyle = 'rgba(255,255,255,.06)';
      x.fillRect(224, 490 + i * 52, 752, 1);
    });
  });

/** Layar toko online pada perangkat tablet. */
export const shopTexture = (lang: Lang) =>
  tex(640, 830, (x, w, h) => {
    const L = MOCKUP_LABELS[lang];
    x.fillStyle = '#f6f1ea';
    x.fillRect(0, 0, w, h);
    x.fillStyle = '#fff';
    x.fillRect(0, 0, w, 86);
    x.fillStyle = '#1a1410';
    x.font = '800 32px Sora,sans-serif';
    x.textAlign = 'left';
    x.fillText(L.shopBrand, 30, 57);
    x.fillStyle = '#ff7a3d';
    x.beginPath();
    x.arc(590, 44, 22, 0, TAU);
    x.fill();
    x.fillStyle = '#fff';
    x.font = '700 20px Inter,sans-serif';
    x.textAlign = 'center';
    x.fillText('3', 590, 51);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#ff7a3d');
    g.addColorStop(1, '#ffc15e');
    x.fillStyle = g;
    rrect(x, 30, 108, w - 60, 170, 22);
    x.fill();
    x.fillStyle = '#1a0d05';
    x.textAlign = 'left';
    x.font = '800 40px Sora,sans-serif';
    x.fillText(L.shopPromo, 54, 180);
    x.font = '500 22px Inter,sans-serif';
    x.fillText(L.shopPromoSub, 54, 222);
    const cols = ['#3fe0d0', '#8b7cff', '#ff5d8f', '#ffc15e'];
    for (let i = 0; i < 4; i++) {
      const X = 30 + (i % 2) * 300;
      const Y = 306 + Math.floor(i / 2) * 250;
      x.fillStyle = '#fff';
      rrect(x, X, Y, 280, 230, 20);
      x.fill();
      x.fillStyle = cols[i];
      rrect(x, X + 16, Y + 16, 248, 120, 14);
      x.fill();
      x.fillStyle = 'rgba(255,255,255,.55)';
      x.beginPath();
      x.arc(X + 140, Y + 76, 34, 0, TAU);
      x.fill();
      x.fillStyle = '#1a1410';
      x.font = '600 22px Inter,sans-serif';
      x.fillText(L.shopProduct + ' ' + (i + 1), X + 18, Y + 170);
      x.fillStyle = '#ff7a3d';
      x.font = '700 22px Inter,sans-serif';
      x.fillText('Rp ' + (89 + i * 40) + '.000', X + 18, Y + 204);
    }
  });

/** Layar aplikasi mobile pada perangkat ponsel. */
export const mobileTexture = (lang: Lang) =>
  tex(390, 800, (x, w, h) => {
    const L = MOCKUP_LABELS[lang];
    x.fillStyle = '#12131a';
    x.fillRect(0, 0, w, h);
    x.textAlign = 'left';
    x.fillStyle = '#8b8494';
    x.font = '500 18px Inter,sans-serif';
    x.fillText(L.mobGreeting, 28, 92);
    x.fillStyle = '#f3ece4';
    x.font = '700 30px Sora,sans-serif';
    x.fillText(L.mobHello, 28, 130);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#8b7cff');
    g.addColorStop(1, '#ff5d8f');
    x.fillStyle = g;
    rrect(x, 24, 164, w - 48, 150, 22);
    x.fill();
    x.fillStyle = 'rgba(255,255,255,.8)';
    x.font = '500 17px Inter,sans-serif';
    x.fillText(L.mobTotal, 46, 208);
    x.fillStyle = '#fff';
    x.font = '800 34px Sora,sans-serif';
    x.fillText('Rp 12.450.000', 46, 262);
    ['#3fe0d0', '#ffc15e', '#ff7a3d', '#b6f061'].forEach((c, i) => {
      const X = 24 + i * 88;
      x.fillStyle = '#1c1e29';
      rrect(x, X, 346, 74, 74, 20);
      x.fill();
      x.fillStyle = c;
      rrect(x, X + 22, 368, 30, 30, 8);
      x.fill();
    });
    x.fillStyle = '#f3ece4';
    x.font = '700 22px Sora,sans-serif';
    x.fillText(L.mobActivity, 28, 478);
    const status = lang === 'id'
      ? ['Diproses', 'Berhasil', 'Cek', 'Hari ini']
      : ['Processing', 'Success', 'Check', 'Today'];
    L.mobRows.forEach((row, i) => {
      const Y = 500 + i * 68;
      x.fillStyle = '#1c1e29';
      rrect(x, 24, Y, w - 48, 56, 16);
      x.fill();
      x.fillStyle = hex(ACCENTS[(i + 1) % ACCENTS.length]);
      x.beginPath();
      x.arc(52, Y + 28, 10, 0, TAU);
      x.fill();
      x.fillStyle = '#e9e4dc';
      x.font = '500 18px Inter,sans-serif';
      x.fillText(row, 76, Y + 34);
      x.fillStyle = '#8b8494';
      x.textAlign = 'right';
      x.font = '500 15px Inter,sans-serif';
      x.fillText(status[i], w - 42, Y + 34);
      x.textAlign = 'left';
    });
  });

/** Layar dashboard SantriQ pada perangkat tablet. */
export const santriTexture = (lang: Lang) =>
  tex(640, 830, (x, w, h) => {
    const L = MOCKUP_LABELS[lang];
    x.fillStyle = '#eef6f2';
    x.fillRect(0, 0, w, h);
    const hg = x.createLinearGradient(0, 0, w, 0);
    hg.addColorStop(0, '#0e7c61');
    hg.addColorStop(1, '#19c79a');
    x.fillStyle = hg;
    x.fillRect(0, 0, w, 156);
    x.textAlign = 'left';
    x.fillStyle = '#ffffff';
    x.font = '800 42px Sora,system-ui,sans-serif';
    x.fillText(L.santriBrand, 34, 70);
    x.fillStyle = 'rgba(255,255,255,.82)';
    x.font = '500 23px Inter,system-ui,sans-serif';
    x.fillText(L.santriSubtitle, 34, 116);
    const stats: [string, string][] = [
      ['1.248', '#0e7c61'],
      ['86', '#19c79a'],
      ['12', '#ff7a3d'],
    ];
    stats.forEach(([v, c], i) => {
      const X = 34 + i * 196;
      x.fillStyle = '#ffffff';
      rrect(x, X, 190, 176, 122, 18);
      x.fill();
      x.fillStyle = c;
      x.font = '800 40px Sora,system-ui,sans-serif';
      x.fillText(v, X + 20, 262);
      x.fillStyle = '#6b7a73';
      x.font = '500 19px Inter,system-ui,sans-serif';
      wrapText(x, L.santriStats[i], X + 20, 296, 140, 24, 2);
    });
    x.fillStyle = '#123c30';
    x.font = '700 26px Sora,system-ui,sans-serif';
    x.fillText(L.santriSubtitle, 34, 388);
    L.santriRows.forEach((row, i) => {
      const Y = 420 + i * 96;
      x.fillStyle = '#ffffff';
      rrect(x, 34, Y, w - 68, 80, 16);
      x.fill();
      x.fillStyle = '#19c79a';
      x.beginPath();
      x.arc(74, Y + 40, 22, 0, TAU);
      x.fill();
      x.fillStyle = '#123c30';
      x.font = '600 24px Inter,system-ui,sans-serif';
      x.fillText(row, 116, Y + 34);
      const p = 0.9 - i * 0.18;
      x.fillStyle = '#d7e8e0';
      rrect(x, 116, Y + 48, 320, 14, 7);
      x.fill();
      x.fillStyle = '#0e7c61';
      rrect(x, 116, Y + 48, 320 * p, 14, 7);
      x.fill();
      x.fillStyle = '#6b7a73';
      x.font = '600 18px Inter,system-ui,sans-serif';
      x.textAlign = 'right';
      x.fillText(Math.round(p * 100) + '%', w - 52, Y + 42);
      x.textAlign = 'left';
    });
  });

/** Layar aplikasi sekolah pada perangkat ponsel. */
export const schoolTexture = (lang: Lang) =>
  tex(390, 800, (x, w, h) => {
    const L = MOCKUP_LABELS[lang];
    x.fillStyle = '#141726';
    x.fillRect(0, 0, w, h);
    x.textAlign = 'left';
    x.fillStyle = '#8b8494';
    x.font = '500 18px Inter,system-ui,sans-serif';
    x.fillText(L.schoolGreeting, 28, 92);
    x.fillStyle = '#f3ece4';
    x.font = '700 30px Sora,system-ui,sans-serif';
    x.fillText(L.schoolHello, 28, 130);
    const stats: [string, string][] = [
      ['98%', '#b6f061'],
      ['12', '#ffc15e'],
      ['A', '#8b7cff'],
    ];
    stats.forEach(([v, c], i) => {
      const X = 24 + i * 116;
      x.fillStyle = '#1c1e29';
      rrect(x, X, 164, 104, 106, 20);
      x.fill();
      x.fillStyle = c;
      x.font = '800 34px Sora,system-ui,sans-serif';
      x.fillText(v, X + 20, 224);
      x.fillStyle = '#8b8494';
      x.font = '500 16px Inter,system-ui,sans-serif';
      x.fillText(L.schoolStats[i], X + 20, 252);
    });
    x.fillStyle = '#f3ece4';
    x.font = '700 22px Sora,system-ui,sans-serif';
    x.fillText(L.schoolMenu[1], 28, 322);
    L.schoolSchedule.forEach((row, i) => {
      const Y = 344 + i * 62;
      x.fillStyle = '#1c1e29';
      rrect(x, 24, Y, w - 48, 52, 16);
      x.fill();
      x.fillStyle = hex(ACCENTS[(i + 1) % ACCENTS.length]);
      x.beginPath();
      x.arc(52, Y + 26, 9, 0, TAU);
      x.fill();
      x.fillStyle = '#e9e4dc';
      x.font = '500 18px Inter,system-ui,sans-serif';
      x.fillText(row, 76, Y + 32);
    });
    const cols = ['#3fe0d0', '#ffc15e', '#8b7cff', '#ff5d8f'];
    L.schoolMenu.forEach((m, i) => {
      const X = 24 + i * 88;
      x.fillStyle = '#1c1e29';
      rrect(x, X, 604, 74, 74, 20);
      x.fill();
      x.fillStyle = cols[i];
      rrect(x, X + 22, 626, 30, 30, 8);
      x.fill();
      x.fillStyle = '#8b8494';
      x.font = '500 15px Inter,system-ui,sans-serif';
      x.fillText(m, X, 706);
    });
  });
