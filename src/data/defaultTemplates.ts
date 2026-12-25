import {
  DAY_META,
  DAY_ORDER,
  TIME_SLOT_META,
  TIME_SLOT_ORDER,
} from '../types/planner'
import type {
  Category,
  DayKey,
  DayPlan,
  GoalGroup,
  PlanTemplate,
  TimeBlock,
  TimeSlotId,
  WeekPlan,
} from '../types/planner'

interface BlockDraft {
  timeRange?: string
  title: string
  description: string
  category: Category
}

interface DayDraft {
  subtitle: string
  blocks: Record<TimeSlotId, BlockDraft>
}

function buildDays(
  templateId: string,
  drafts: Record<DayKey, DayDraft>,
): Record<DayKey, DayPlan> {
  const days = {} as Record<DayKey, DayPlan>
  for (const dayKey of DAY_ORDER) {
    const draft = drafts[dayKey]
    const blocks = {} as Record<TimeSlotId, TimeBlock>
    for (const slotId of TIME_SLOT_ORDER) {
      const b = draft.blocks[slotId]
      blocks[slotId] = {
        id: `${templateId}-${dayKey}-${slotId}`,
        slotId,
        timeRange: b.timeRange ?? TIME_SLOT_META[slotId].defaultTime,
        title: b.title,
        description: b.description,
        category: b.category,
        completed: false,
      }
    }
    days[dayKey] = {
      key: dayKey,
      shortLabel: DAY_META[dayKey].shortLabel,
      fullLabel: DAY_META[dayKey].fullLabel,
      subtitle: draft.subtitle,
      blocks,
    }
  }
  return days
}

function buildGoalGroups(
  templateId: string,
  career: string[],
  academic: string[],
  projects: string[],
): GoalGroup[] {
  return [
    {
      id: 'career',
      title: 'Kariyer & Gelir Hedefleri',
      items: career.map((text, i) => ({
        id: `${templateId}-career-${i}`,
        text,
        completed: false,
      })),
    },
    {
      id: 'academic',
      title: 'Akademik / Tez Çıktısı',
      items: academic.map((text, i) => ({
        id: `${templateId}-academic-${i}`,
        text,
        completed: false,
      })),
    },
    {
      id: 'projects',
      title: 'Yan Projeler & Notlar',
      items: projects.map((text, i) => ({
        id: `${templateId}-projects-${i}`,
        text,
        completed: false,
      })),
    },
  ]
}

const normalDonem: PlanTemplate = {
  id: 'normal-donem',
  name: 'Normal Dönem',
  description:
    'Ders, derin tez, Ozon & kuantum projeleri, remote kariyer otomasyonu ve sahne portföyünü dengeler.',
  defaultFocus:
    'Ders-tez dengesini koruyarak Ozon ve Kuantum çıktılarını ilerletmek, remote kariyer otomasyonunu sürdürmek.',
  days: buildDays('normal-donem', {
    mon: {
      subtitle: 'Ders + Ozon Projesi',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Lisansüstü Ders Bloğu',
          description:
            'Haftalık ders takibi, anahtar formül notları ve ödev/sunum gereksinimlerinin çıkarılması.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Ozon Projesi — Veri & Analiz',
          description:
            'Ozon ölçüm/model verilerinin temizlenmesi, grafik güncellemeleri ve teknik özet dokümanı.',
          category: 'proje',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Ozon Raporlama & 30 dk İngilizce Konuşma',
          description:
            'Proje bulgularını GitHub/notlara işle, ardından 30 dk sesli İngilizce teknik konuşma pratiği yap.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Toparlanma, Spor & Hafif Okuma',
          description:
            'Ekran dışı hareket/yürüyüş, akşam yemeği ve ertesi günün kariyer bloğu için kısa hazırlık.',
          category: 'mola',
        },
      },
    },
    tue: {
      subtitle: 'Kariyer, Otomasyon & Remote',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Kariyer & Remote Başvuru Otomasyonu',
          description:
            'Hedef remote Ar-Ge/veri rollerinin taranması, CV/özet eşleştirme otomasyonu ve 3 nitelikli başvuru.',
          category: 'kariyer',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Portföy & Gelir Akışı Geliştirme',
          description:
            'GitHub proje vitrini, freelance/otomasyon şablonları ve potansiyel iletişim mesajlarının hazırlanması.',
          category: 'kariyer',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'İngilizce Mülakat & Konuşma Pratiği (30 dk)',
          description:
            'Kendini tanıtma ve proje anlatımı üzerine 30 dk sesli İngilizce pratik + not düzeltme.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Orkestra Provası / Enstrüman Isınma',
          description:
            'Bas gitar teknik çalışma, repertuvar geçişleri ve sahne ton ayarlarının kontrolü.',
          category: 'sahne',
        },
      },
    },
    wed: {
      subtitle: 'Derin Tez & Kuantum Makalesi',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Derin Tez Çalışması',
          description:
            'Dikkat dağıtıcısız literatür taraması, deney/simülasyon kurgusu ve tez bölümü yazımı.',
          category: 'tez',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Kuantum Makalesi Araştırma & Yazım',
          description:
            'Temel kaynak okumaları, kavramsal özet çıkarma ve taslak bölümlerin bilimsel tutarlılık kontrolü.',
          category: 'proje',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Lab / Simülasyon Notları & Danışman Özeti',
          description:
            'Çarşamba tez çıktılarının düzenlenmesi, açık sorular listesi ve danışmana gidecek kısa güncelleme.',
          category: 'tez',
        },
        evening: {
          timeRange: '18:30+',
          title: '30 dk İngilizce Konuşma & Serbest Zaman',
          description:
            'Günlük tez konusunu İngilizce 30 dk özetleme pratiği, ardından dinlenme ve sosyal zaman.',
          category: 'dil',
        },
      },
    },
    thu: {
      subtitle: 'Ders & Akademik Pekiştirme',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Lisansüstü Ders Bloğu',
          description:
            'Derse aktif katılım, çözüm yöntemlerini not alma ve gelecek haftanın okuma listesini işaretleme.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Ders Tekrarı & Problem Çözümü',
          description:
            'Sabah işlenen konuların temiz notlara aktarılması ve haftalık problem setlerinin tamamlanması.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: '30 dk İngilizce Konuşma & Tez Okuması',
          description:
            'Akademik kelime dağarcığıyla 30 dk konuşma pratiği ve tez için 1 makale özetlemesi.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Dinlenme, Spor & Sosyal Akşam',
          description:
            'Zihinsel yenilenme için antrenman, yürüyüş veya arkadaşlarla sosyalleşme.',
          category: 'mola',
        },
      },
    },
    fri: {
      subtitle: 'İklim/Medium & Erasmus',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'İklim / Medium Yazı Üretimi',
          description:
            'Haftalık iklim ve bilim iletişimi yazısının taslağını bitirme, kaynak ekleme ve yayına hazırlık.',
          category: 'proje',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Erasmus & Araştırma Başvuru Dosyası',
          description:
            'Evrak kontrolü, motivasyon mektubu revizyonu ve uygun laboratuvar/hoca e-posta listesinin güncellenmesi.',
          category: 'kariyer',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: '30 dk İngilizce Konuşma & Haftalık Kapanış',
          description:
            'Erasmus mülakatı odaklı 30 dk sesli İngilizce pratik ve hafta içi açık kalan küçük işlerin temizliği.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Hafta Sonuna Geçiş & Dinlenme',
          description:
            'Bilgisayarı erken kapat, sevdiğin bir film/müzik veya dinlendirici bir akşam planıyla enerji topla.',
          category: 'mola',
        },
      },
    },
    sat: {
      subtitle: 'Bas Gitar Portföyü & Üretim',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Bas Gitar Portföy Kayıtları',
          description:
            'Portföy videosu için 1-2 parça seçimi, ses/video kaydı ve temiz performans denemeleri.',
          category: 'sahne',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Repertuvar, Aranje & Portföy Kurgusu',
          description:
            'Çekilen kayıtların düzenlenmesi, orkestra notasyon kontrolü ve portföy linkinin güncellenmesi.',
          category: 'sahne',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Yan Proje Senkronu & Okuma',
          description:
            'Ozon ve kuantum notlarının kısa kontrolü, gelecek hafta için kaynak biriktirme.',
          category: 'proje',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Sosyal Zaman & Sahne Keyfi',
          description:
            'Arkadaşlarla buluşma, konser/dinleti veya serbest dinlenme.',
          category: 'mola',
        },
      },
    },
    sun: {
      subtitle: 'Dinlenme & Hafta Hazırlığı',
      blocks: {
        morning: {
          timeRange: '10:00–12:30',
          title: 'Yavaş Başlangıç, Yürüyüş & Kahve',
          description:
            'Erken alarm kurmadan toparlanma, açık havada yürüyüş ve hafif kahvaltı.',
          category: 'mola',
        },
        earlyAfternoon: {
          timeRange: '13:30–16:00',
          title: 'Hafif Tez Okuması / Serbest Merak',
          description:
            'Stres yaratmayan 1-2 makale taraması veya yeni teknik araç keşfi.',
          category: 'tez',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: '30 dk İngilizce Konuşma & Hafta Planlama',
          description:
            'Haftanın kısa İngilizce özeti (30 dk), ardından Pazartesi–Pazar ana odağını gözden geçirme.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Dinlenme & Erken Uyku Hazırlığı',
          description:
            'Yeni haftaya yüksek enerjiyle başlamak için çanta/not hazırlığı ve dinlendirici rutin.',
          category: 'mola',
        },
      },
    },
  }),
  goalGroups: buildGoalGroups(
    'normal-donem',
    [
      'Remote başvuru otomasyonunu çalıştırıp en az 3 hedefli başvuru gönder',
      'Erasmus motivasyon mektubunu ve hedef lab listesini güncelle',
      'LinkedIn / GitHub vitrininde 1 otomasyon veya veri projesini öne çıkar',
    ],
    [
      'Pzt ve Per ders notlarını aynı gün temize çek ve özet çıkar',
      'Çarşamba derin tez bloğunda en az 1 alt bölümü veya simülasyon çıktısını tamamla',
      'Danışman için haftalık kısa ilerleme e-postasını hazırla',
    ],
    [
      'Ozon projesi veri analiz grafiğini ve kısa teknik özetini güncelle',
      'Kuantum makalesi için 2 temel kaynağı okuyup taslak argümanı netleştir',
      'Cuma İklim/Medium yazısını yayınla ve Cumartesi bas gitar portföy kaydını al',
    ],
  ),
}

const sinavHaftasi: PlanTemplate = {
  id: 'sinav-haftasi',
  name: 'Sınav Haftası',
  description:
    'Pzt–Per sunum ve Matematiksel Fizik final hazırlığı; Cuma–Pazar yoğun tekrar ve son genel prova.',
  defaultFocus:
    'Matematiksel Fizik finali ve akademik sunumları eksiksiz hazırlık, süreli deneme ve genel prova ile tamamlamak.',
  days: buildDays('sinav-haftasi', {
    mon: {
      subtitle: 'Sunum İskeleti & Mat. Fizik Giriş',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Matematiksel Fizik — Konu Çerçevesi',
          description:
            'Diferansiyel denklemler, özel fonksiyonlar ve temel teoremlerin formül özetini çıkar.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Dönem Sunumu — Slayt & Veri Hazırlığı',
          description:
            'Sunum akışını kurgula, grafik/denklem görsellerini düzenle ve kaynakça slaydını ekle.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Matematiksel Fizik — Problem Seti 1',
          description:
            'Geçmiş sınav tarzında 4-5 kritik soruyu çözümlü olarak analiz et.',
          category: 'akademi',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Zihin Boşaltma & Hafif Hareket',
          description:
            'Uzun odak sonrası yürüyüş/esneme, dengeli akşam yemeği ve erken uyku.',
          category: 'mola',
        },
      },
    },
    tue: {
      subtitle: 'Mat. Fizik Derin Problem & Sunum Metni',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Matematiksel Fizik — Çözümlü Problemler',
          description:
            'Fourier/Laplace dönüşümleri ve sınır değer problemleri üzerine yoğun pratik.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Sunum Konuşma Notları & Akış Kontrolü',
          description:
            'Her slayt için kısa konuşma kartları çıkar; soru-cevapta gelebilecek 5 zor soruyu listele.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: '20 dk İngilizce Sunum/Kavram Pratiği',
          description:
            'Anahtar kavramları akıcı özetleme alıştırması ve eksik formül tekrarları.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Kısa Mola & Uyku Hijyeni',
          description:
            'Aşırı yüklenmeden kaçın; ekranı erken kapatıp bir sonraki güne enerji sakla.',
          category: 'mola',
        },
      },
    },
    wed: {
      subtitle: 'Sunum Provası & Kompleks Analiz',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Matematiksel Fizik — Kompleks Analiz & Green',
          description:
            'Kalıntı teoremi, kontur integralleri ve Green fonksiyonu uygulamalarını pekiştir.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Sunum Tam Zamanlı Prova (2 Tur)',
          description:
            'Kronometre tutarak 2 tam prova al, ses kaydını dinle ve süre aşan slaytları sadeleştir.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Tez & Ders Çakışma Kontrolü (Hafif)',
          description:
            'Yalnızca acil e-postaları ve sınav haftası sonrası danışman notlarını kontrol et.',
          category: 'tez',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Dinlenme & Moral Molası',
          description:
            'Kısa sosyal görüşme, müzik dinleme veya sporla zihinsel tazelenme.',
          category: 'mola',
        },
      },
    },
    thu: {
      subtitle: 'Sunum Günü & Final Eksik Tespiti',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Sunum Öncesi Son Kontrol & Sunum',
          description:
            'Slayt yedeği, dosya testi ve dönem sonu akademik sunumun gerçekleştirilmesi.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Matematiksel Fizik — Zayıf Konular Listesi',
          description:
            'Tüm müfredatı hızlı tarayıp hata yapılan soru tiplerini tek sayfada işaretle.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Formül Kartları & Kısa Problem Turu',
          description:
            'Özellikle unutulan teorem koşullarını ve işaret kurallarını aktif hatırlama ile çalış.',
          category: 'akademi',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Sunum Sonrası Ödül & Dinlenme',
          description:
            'Sunum stresini atmak için güzel bir yemek, yürüyüş ve tamamen serbest akşam.',
          category: 'mola',
        },
      },
    },
    fri: {
      subtitle: 'Yoğun Tekrar — Blok 1',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Süreli Deneme Sınavı (Mat. Fizik)',
          description:
            'Gerçek sınav süresinde, notlara bakmadan tam kapsamlı deneme çözümü.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Deneme Analizi & Hata Defteri',
          description:
            'Yanlış veya boş bırakılan her soruyu kök nedenine göre analiz edip tekrar çöz.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'İkinci Derece Kritik Konu Tekrarı',
          description:
            'Vektör/tensör analizi ve matris özdeğer problemlerinde hızlı hızlanma seti.',
          category: 'akademi',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Hafif Kariyer Kontrolü & Mola',
          description:
            'Sadece acil başvuru/mail bildirimlerine 20 dk bak, kalan zamanda dinlen.',
          category: 'mola',
        },
      },
    },
    sat: {
      subtitle: 'Yoğun Tekrar — Blok 2',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Kapsamlı Konu Tekrarı (1. Yarı)',
          description:
            'Dönemin ilk yarısındaki tüm kilit türetmeleri kapalı defter yöntemiyle yeniden çıkar.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Kapsamlı Konu Tekrarı (2. Yarı)',
          description:
            'Zor sınav soruları üzerinden 2. yarı konularını birbirine bağlayan karma tekrar.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Kısa Gitar Arası & Zihin Yenileme',
          description:
            'Beyni dinlendirmek için 45 dk serbest bas gitar pratiği ve ardından kısa yürüyüş.',
          category: 'sahne',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Sakin Akşam & Uyku Düzeni',
          description:
            'Kafeini erken kes, zihni yormayan bir aktivite ile uykuya hazırlan.',
          category: 'mola',
        },
      },
    },
    sun: {
      subtitle: 'Son Genel Prova & Kapanış',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Son Genel Sınav Provası',
          description:
            'En kritik soru tiplerinden seçilmiş mini final provası ve süre yönetimi kontrolü.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–15:30',
          title: 'Tek Sayfalık Formül & Uyarı Özeti',
          description:
            'Sınav sabahı göz gezdirilecek nihai özet kâğıdını ve sık yapılan hatalar listesini bitir.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Tam Dinlenme & Ekipman Hazırlığı',
          description:
            'Kalem, kimlik, su ve sınav salonu bilgilerini hazırla; yeni ağır konu açma.',
          category: 'mola',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Erken Uyku & Sınav Rahatlığı',
          description:
            'Hafif akşam yemeği, rahatlatıcı okuma ve 23:00 öncesi uyku.',
          category: 'mola',
        },
      },
    },
  }),
  goalGroups: buildGoalGroups(
    'sinav-haftasi',
    [
      'Yalnızca acil mülakat/Erasmus e-postalarını takip et (derin otomasyon gelecek haftaya ertelendi)',
      'Sınav sonrası için 3 hedef ilanı yer imlerine ekle',
    ],
    [
      'Dönem sonu akademik sunumunu 2 tam zamanlı prova ile tamamla',
      'Matematiksel Fizik finali için en az 2 süreli deneme ve hata analizi bitir',
      'Tek sayfalık son tekrar formül özetini hazırla',
    ],
    [
      'Ozon ve kuantum projelerini yalnızca bakım modunda tut (hafta sonu not bırak)',
      'Her akşam en az 7.5 saat uyku ve 20 dk yürüyüş hedefini koru',
    ],
  ),
}

const yogunSahneHaftasi: PlanTemplate = {
  id: 'yogun-sahne-haftasi',
  name: 'Yoğun Sahne Haftası',
  description:
    'Salı, Perşembe ve Cumartesi 18:30+ orkestra sahneleri; 17:00 sonrası hazırlık tamponu ve Perşembe denge molası.',
  defaultFocus:
    'Üç orkestra sahnesini yüksek enerjiyle tamamlarken Perşembe uzun ders/sunum yükünü dinlenme tamponlarıyla dengelemek.',
  days: buildDays('yogun-sahne-haftasi', {
    mon: {
      subtitle: 'Hafif Akademi & Sahne Repertuvarı',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Lisansüstü Ders Bloğu',
          description:
            'Haftalık ders takibi ve Perşembe gününe sarkmaması gereken notların hemen düzenlenmesi.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Ozon / Tez Hızlı İlerleme Bloğu',
          description:
            'Sahne yoğunluğu başlamadan haftanın en kritik teknik çıktısını öne çek.',
          category: 'proje',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Setlist & Ekipman Bakımı',
          description:
            'Teller, kablo, pil, pedalboard ve nota/tablet yedeklerinin eksiksiz kontrolü.',
          category: 'sahne',
        },
        evening: {
          timeRange: '18:30+',
          title: '30 dk İngilizce Konuşma & Erken Dinlenme',
          description:
            'Hafif sesli İngilizce pratik ve Salı sahnesi öncesi iyi bir uyku.',
          category: 'dil',
        },
      },
    },
    tue: {
      subtitle: 'Sahne Günü #1',
      blocks: {
        morning: {
          timeRange: '09:00–12:00',
          title: 'Kariyer / Remote Kritik Görevler',
          description:
            'Yalnızca yüksek öncelikli 1-2 başvuru ve önemli iletişimleri sabah tamamla.',
          category: 'kariyer',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Odaklı Tez Okuması & Hafif Tempo',
          description:
            'Sahne akşamına enerji saklamak için düşük sürtünmeli makale taraması ve not düzenleme.',
          category: 'tez',
        },
        lateAfternoon: {
          timeRange: '17:00–18:15',
          title: 'Hazırlık Tamponu & Soundcheck',
          description:
            'Ulaşım, ekipman kurulumu, amfi/ton kontrolü ve sahne öncesi ısınma tamponu.',
          category: 'sahne',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Orkestra Sahnesi #1',
          description:
            'Canlı performans, sahne sonrası ekipman toplama ve hafif toparlanma.',
          category: 'sahne',
        },
      },
    },
    wed: {
      subtitle: 'Toparlanma & Perşembe Hazırlığı',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Sahne Sonrası Toparlanma & Esneme',
          description:
            'Geç dönüş sonrası kaliteli uyku, kahvaltı ve fiziksel gevşeme.',
          category: 'mola',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Perşembe Ders / Sunum Son Hazırlığı',
          description:
            'Uzun Perşembe gününü rahat geçirmek için slayt, not ve materyalleri eksiksiz bitir.',
          category: 'akademi',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: '30 dk İngilizce & Kuantum Notları',
          description:
            'Kısa sesli İngilizce pratik ve kuantum makalesi için 1 kaynaklık bakım çalışması.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Sakin Akşam & Erken Uyku',
          description:
            'Yarın hem uzun ders/sunum hem sahne var; ekipmanı akşamdan kapı önüne hazırla.',
          category: 'mola',
        },
      },
    },
    thu: {
      subtitle: 'Uzun Ders/Sunum + Sahne Günü #2',
      blocks: {
        morning: {
          timeRange: '09:30–12:30',
          title: 'Uzun Ders & Sunum Bloğu',
          description:
            'Aktif ders katılımı ve haftanın ana akademik sunumunun tamamlanması.',
          category: 'akademi',
        },
        earlyAfternoon: {
          timeRange: '13:00–15:30',
          title: 'Ders Sonrası Zorunlu Dinlenme & Yemek',
          description:
            'Sunum sonrası mental deşarj, protein ağırlıklı öğün, su ve 30 dk sessiz mola.',
          category: 'mola',
        },
        lateAfternoon: {
          timeRange: '17:00–18:15',
          title: 'Hazırlık Tamponu & Soundcheck',
          description:
            'Sahneye geçiş, ekipman kontrolü, nefes/el ısınması ve setlist son gözden geçirme.',
          category: 'sahne',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Orkestra Sahnesi #2',
          description:
            'Akşam performansı; performans sonrası bol su ve hızlı toparlanma rutini.',
          category: 'sahne',
        },
      },
    },
    fri: {
      subtitle: 'Denge Günü & Hafif Üretim',
      blocks: {
        morning: {
          timeRange: '09:30–12:00',
          title: 'Toparlanma & Serbest Sabah',
          description:
            'Yoğun Perşembe sonrası bedensel/zihinsel reset, yürüyüş ve geç kahvaltı.',
          category: 'mola',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'İklim / Medium Taslağı & Erasmus',
          description:
            'Kısa yazı taslağı veya Erasmus evrak kontrolü; kendini zorlamayan tek odaklı blok.',
          category: 'proje',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: '30 dk İngilizce Konuşma & Hafta Özeti',
          description:
            'Haftanın sahne/akademi deneyimini İngilizce anlatarak akıcılık pratiği yap.',
          category: 'dil',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Dinlenme & Cumartesi Enerji Koruma',
          description:
            'Evde dinlendirici bir akşam ve enstrüman ekipmanlarının hızlı kontrolü.',
          category: 'mola',
        },
      },
    },
    sat: {
      subtitle: 'Sahne Günü #3 (Hafta Finali)',
      blocks: {
        morning: {
          timeRange: '10:00–12:30',
          title: 'Dinlenme & Bas Gitar Teknik Isınma',
          description:
            'Rahat tempo sabah, ardından kısa parmak açma ve zor geçişlerin provası.',
          category: 'sahne',
        },
        earlyAfternoon: {
          timeRange: '13:00–16:00',
          title: 'Hafif Portföy Kayıt Seçimi / Sosyal',
          description:
            'Hafta içi alınan performans videolarını ayıkla ve öğleden sonra kendini yormadan dinlen.',
          category: 'mola',
        },
        lateAfternoon: {
          timeRange: '17:00–18:15',
          title: 'Hazırlık Tamponu & Soundcheck',
          description:
            'Ulaşım, kurulum, ses dengesi kontrolü ve sahne öncesi odaklanma.',
          category: 'sahne',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Orkestra Sahnesi #3',
          description:
            'Haftanın son sahnesi — keyfini çıkar ve konser sonrası iyi dinlen.',
          category: 'sahne',
        },
      },
    },
    sun: {
      subtitle: 'Tam Reset & Yeni Hafta',
      blocks: {
        morning: {
          timeRange: '10:00–12:30',
          title: 'Derin Dinlenme & Açık Hava',
          description:
            'Alarmsız sabah, uzun yürüyüş ve fiziksel toparlanma.',
          category: 'mola',
        },
        earlyAfternoon: {
          timeRange: '13:30–16:00',
          title: 'Hafif Proje Notları & Fotoğraf/Video Yedek',
          description:
            'Sahne kayıtlarını portföy klasörüne yedekle; en iyi klipleri işaretle.',
          category: 'sahne',
        },
        lateAfternoon: {
          timeRange: '16:00–18:00',
          title: 'Haftalık Planlama & Hafif Okuma',
          description:
            'Normal Dönem şablonuna dönüş için gelecek haftanın ana odağını belirle.',
          category: 'tez',
        },
        evening: {
          timeRange: '18:30+',
          title: 'Erken Uyku & Yeni Haftaya Hazırlık',
          description:
            'Uyku ritmini pazartesi sabahına hizala ve sakin bir akşam geçir.',
          category: 'mola',
        },
      },
    },
  }),
  goalGroups: buildGoalGroups(
    'yogun-sahne-haftasi',
    [
      'Salı sabah bloğunda en az 2 kritik remote/kariyer iletişimini tamamla',
      'Üç sahneden en iyi 1-2 performans klibini bas gitar portföyü için işaretle',
    ],
    [
      'Perşembe uzun ders/sunum bloğunu Çarşambadan eksiksiz hazırla',
      'Ders sonrası dinlenme tamponunu atlamadan sahneye taze enerjiyle geç',
    ],
    [
      'Salı, Perşembe ve Cumartesi 17:00 sonrası hazırlık tamponlarını koru',
      'Cuma hafif blokta İklim/Medium taslağına 1 paragraf veya kaynak ekle',
      'Sahne sonrası kulak dinlendirme, su ve uyku rutinini bozma',
    ],
  ),
}

export const DEFAULT_TEMPLATES: PlanTemplate[] = [
  normalDonem,
  sinavHaftasi,
  yogunSahneHaftasi,
]

const TURKISH_MONTHS = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
] as const

export function getMondayOfWeek(date: Date = new Date()): Date {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const day = result.getDay()
  const diffToMonday = day === 0 ? -6 : 1 - day
  result.setDate(result.getDate() + diffToMonday)
  return result
}

export function formatIsoDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function parseIsoDate(iso: string): Date {
  const parts = iso.split('-').map(Number)
  if (
    parts.length === 3 &&
    Number.isFinite(parts[0]) &&
    Number.isFinite(parts[1]) &&
    Number.isFinite(parts[2])
  ) {
    return new Date(parts[0], parts[1] - 1, parts[2])
  }
  return new Date()
}

export function getNextMondayIso(currentWeekStartIso: string): string {
  const base = getMondayOfWeek(parseIsoDate(currentWeekStartIso))
  base.setDate(base.getDate() + 7)
  return formatIsoDate(base)
}

export function formatWeekRangeLabel(weekStartDate: Date): string {
  const end = new Date(
    weekStartDate.getFullYear(),
    weekStartDate.getMonth(),
    weekStartDate.getDate() + 6,
  )
  const startDay = weekStartDate.getDate()
  const endDay = end.getDate()
  const startMonth = TURKISH_MONTHS[weekStartDate.getMonth()]
  const endMonth = TURKISH_MONTHS[end.getMonth()]
  const startYear = weekStartDate.getFullYear()
  const endYear = end.getFullYear()

  if (startYear === endYear && startMonth === endMonth) {
    return `${startDay} – ${endDay} ${endMonth} ${endYear}`
  }
  if (startYear === endYear) {
    return `${startDay} ${startMonth} – ${endDay} ${endMonth} ${endYear}`
  }
  return `${startDay} ${startMonth} ${startYear} – ${endDay} ${endMonth} ${endYear}`
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export function cloneDays(
  source: Record<DayKey, DayPlan>,
  resetBlockChecks: boolean = true,
): Record<DayKey, DayPlan> {
  const cloned = {} as Record<DayKey, DayPlan>
  for (const dayKey of DAY_ORDER) {
    const srcDay = source[dayKey]
    const blocks = {} as Record<TimeSlotId, TimeBlock>
    for (const slotId of TIME_SLOT_ORDER) {
      const srcBlock = srcDay.blocks[slotId]
      blocks[slotId] = {
        ...srcBlock,
        id: generateId(`${dayKey}-${slotId}`),
        completed: resetBlockChecks ? false : srcBlock.completed,
      }
    }
    cloned[dayKey] = {
      ...srcDay,
      blocks,
    }
  }
  return cloned
}

export function createWeekFromTemplate(
  template: PlanTemplate,
  referenceDate: Date = new Date(),
): WeekPlan {
  const monday = getMondayOfWeek(referenceDate)
  return {
    id: generateId('week'),
    weekStart: formatIsoDate(monday),
    dateRangeLabel: formatWeekRangeLabel(monday),
    mainFocus: template.defaultFocus,
    templateId: template.id,
    days: cloneDays(template.days, true),
    goalGroups: template.goalGroups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({
        ...item,
        id: generateId(group.id),
        completed: false,
      })),
    })),
    updatedAt: new Date().toISOString(),
  }
}

export interface CloneWeekOptions {
  resetBlockChecks: boolean
  carryOverIncompleteGoals: boolean
}

export function cloneWeekPlan(
  sourceWeek: WeekPlan,
  weekStartDate: Date,
  options: CloneWeekOptions,
): WeekPlan {
  const monday = getMondayOfWeek(weekStartDate)
  return {
    id: generateId('week'),
    weekStart: formatIsoDate(monday),
    dateRangeLabel: formatWeekRangeLabel(monday),
    mainFocus: sourceWeek.mainFocus,
    templateId: sourceWeek.templateId,
    days: cloneDays(sourceWeek.days, options.resetBlockChecks),
    goalGroups: sourceWeek.goalGroups.map((group) => ({
      ...group,
      items: options.carryOverIncompleteGoals
        ? group.items
            .filter((item) => !item.completed)
            .map((item) => ({
              ...item,
              id: generateId(group.id),
              completed: false,
            }))
        : [],
    })),
    updatedAt: new Date().toISOString(),
  }
}

export function createCustomTemplateFromWeek(
  sourceWeek: WeekPlan,
  name: string,
  description?: string,
): PlanTemplate {
  const templateId = generateId('custom-tpl')
  return {
    id: templateId,
    name: name.trim(),
    description:
      description?.trim() ||
      `${sourceWeek.dateRangeLabel} haftasından kaydedilen özel şablon.`,
    defaultFocus: sourceWeek.mainFocus,
    days: cloneDays(sourceWeek.days, true),
    goalGroups: sourceWeek.goalGroups.map((group) => ({
      ...group,
      items: group.items.map((item) => ({
        ...item,
        id: generateId(`${templateId}-${group.id}`),
        completed: false,
      })),
    })),
    isCustom: true,
  }
}
