const KEY = "kampus-circle-rojer:v1";

export const CATEGORIES = ["Akademik", "Organisasi", "Kegiatan", "Lainnya"];

const AVATAR_COLORS = ["#c0399b", "#3f5bd8", "#f0765a", "#2c9a6b", "#8a4fd8", "#d89a2c"];

const hoursAgo = (h) => Date.now() - h * 60 * 60 * 1000;

const seed = () => ({
  profileName: "Nabila",
  posts: [
    {
      id: "p1",
      author: "M rojer Fadli",
      category: "Akademik",
      text: "Hari ini kelompok kami selesai membuat prototipe untuk tugas aplikasi kampus. Terima kasih untuk teman-teman yang sudah membantu!",
      createdAt: hoursAgo(2),
      likes: 0,
      liked: false,
      replies: [
        { id: "r1", author: "Dina Nur", text: "Keren! Semangat terus ya.", createdAt: hoursAgo(1) },
        { id: "r2", author: "Bima", text: "Boleh lihat hasilnya nanti?", createdAt: hoursAgo(1) },
      ],
    },
    {
      id: "p2",
      author: "Dina Nur",
      category: "Kegiatan",
      text: "Baru selesai ikut kegiatan bersih-bersih taman kampus. Seru bisa berkegiatan bareng teman-teman lintas fakultas.",
      createdAt: hoursAgo(5),
      likes: 0,
      liked: false,
      replies: [
        { id: "r3", author: "Raka Aditya", text: "Next time ajak aku juga!", createdAt: hoursAgo(4) },
      ],
    },
  ],
});

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* abaikan data rusak */
  }
  return seed();
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* penyimpanan tidak tersedia */
  }
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

export function initials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function colorFor(name) {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

export function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const min = Math.floor(diff / 60000);
  if (min < 1) return "baru saja";
  if (min < 60) return `${min} menit lalu`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr} jam lalu`;
  return `${Math.floor(hr / 24)} hari lalu`;
}
