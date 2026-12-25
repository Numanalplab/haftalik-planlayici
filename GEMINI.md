# Proje: Haftalık Akademi, Ar-Ge & Kariyer Planlayıcı (PWA)

## 1. Amaç ve Kapsam
Mobil öncelikli (mobile-first), telefon ana ekranına kurulabilen (PWA), kişisel haftalık program düzenleme, görev tamamlama takibi ve tek sayfa yatay A4 PDF dışa aktarım uygulaması.

## 2. Teknoloji Yığını
- React + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite` eklentisi ve `src/index.css` içinde `@import "tailwindcss";` kullanılacak)
- İkonlar: `lucide-react`
- PDF Motoru: `jsPDF` + `jspdf-autotable` (ekran görüntüsü/html2canvas YASAK, kesinlikle vektörel tablo)
- PWA: `vite-plugin-pwa` (registerType: 'autoUpdate')
- Faz 1-2 Depolama: `localStorage` (Faz 3'te Supabase'e kolay geçiş için tüm okuma/yazma işlemleri `src/hooks/usePlannerStore.ts` üzerinden soyutlanacak)

## 3. Kesin Tasarım ve Kullanıcı Deneyimi Kuralları
- **Dil:** Tüm arayüz, gün isimleri, etiketler ve PDF başlıkları tamamen **Türkçe** olacak.
- **Mobil Ekran (Varsayılan):** 7 sütunlu sıkışık tablo GÖSTERİLMEYECEK. Üstte yatay kaydırılabilir gün sekmeleri (`Pzt, Sal, Çar, Per, Cum, Cmt, Paz`), seçili günün alt başlığı ve altında 4 dikey zaman bloğu kartı (`Sabah 09:00–12:00`, `Erken Öğleden Sonra 13:00–16:00`, `Geç Öğleden Sonra 16:00–18:00`, `Akşam 18:30+`) yer alacak.
- **Masaüstü Ekran (`lg:` ve üzeri):** İsteğe bağlı olarak "Haftalık Tablo Görünümü" ile "Günlük Kart Görünümü" arasında geçiş butonu bulunacak.
- **Kategori Renk Kodları:** Her blok şu kategorilerden birini taşır ve sol kenar şeridi/etiketi bu renkte olur:
  - `akademi`: Lacivert / İndigo (Ders, sınav, sunum)
  - `tez`: Mor (Yüksek lisans tezi, lab, makale)
  - `kariyer`: Zümrüt Yeşili (İş arama, otomasyon, remote, Erasmus)
  - `sahne`: Turuncu / Amber (Orkestra sahnesi, bas gitar portföyü)
  - `proje`: Turkuaz / Camgöbeği (Ozon, kuantum makalesi, iklim/Medium)
  - `dil`: Mavi (İngilizce konuşma pratiği)
  - `mola`: Nötr Gri (Dinlenme, spor, sosyal)
- **Hızlı Düzenleme:** Her karta dokunulduğunda başlık, açıklama, kategori ve saat bilgisi anında düzenlenebilmeli; kart üzerindeki onay kutusu (checkbox) ile tamamlandı durumu işaretlenebilmeli.
- **Tema:** Arayüz açık/koyu tema desteklidir ancak PDF dışa aktarımı her zaman yazdırmaya uygun açık/beyaz zeminde üretilir.

## 4. Tek Sayfa Yatay A4 PDF Kuralları (`src/utils/exportPdf.ts`)
- Sayfa boyutu: **A4 Landscape (297mm × 210mm)**.
- **KESİN KURAL:** Çıktı HER ZAMAN **tek sayfaya** sığmalıdır; ikinci sayfaya taşma kesinlikle engellenmelidir.
- **Türkçe Karakter:** `jsPDF` içine `Roboto` veya `Inter` fontunun düzenli (Regular) ve kalın (Bold) `.ttf` dosyaları yüklenerek `ğ, ş, ı, İ, ö, ü, ç` karakterlerinin kusursuz basılması sağlanacak.
- **PDF Düzeni:**
  1. Üst şerit: Başlık ("Haftalık Akademi & Kariyer Planlayıcı"), tarih aralığı ve "Haftanın Ana Odağı" alanı.
  2. Orta alan: 7 gün × 4 zaman bloğu tablosu (kategori rengine göre hafif pastel hücre vurgusu).
  3. Alt şerit: Yan yana 3 eşit kutu (`Kariyer & Gelir Hedefleri`, `Akademik / Tez Çıktısı`, `Yan Projeler & Notlar`) — kutucuklu (☐ / ☑) liste formatında.
