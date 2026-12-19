/**
 * Dil desteği (Türkçe varsayılan, İngilizce /en/ altında).
 * - getLang: sayfanın yolundan dili bulur (derleme zamanı).
 * - ROUTES: iki dildeki eş sayfalar (dil değiştirme bağlantısı için).
 * - UI: ortak arayüz metinleri.
 */
export type Lang = 'tr' | 'en';

export function getLang(url: URL): Lang {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const p = url.pathname.startsWith(base) ? url.pathname.slice(base.length) : url.pathname;
  return p.replace(/^\//, '').startsWith('en/') || p === '/en' ? 'en' : 'tr';
}

/** [Türkçe yol, İngilizce yol] — taban yoluna göre göreli, sonda / ile */
export const ROUTES: [string, string][] = [
  ['', 'en/'],
  ['temeller/', 'en/fundamentals/'],
  ['temeller/kubit/', 'en/fundamentals/qubit/'],
  ['temeller/olcum/', 'en/fundamentals/measurement/'],
  ['temeller/girisim/', 'en/fundamentals/interference/'],
  ['temeller/dolaniklik/', 'en/fundamentals/entanglement/'],
  ['algoritmalar/', 'en/algorithms/'],
  ['algoritmalar/deutsch-jozsa/', 'en/algorithms/deutsch-jozsa/'],
  ['algoritmalar/grover/', 'en/algorithms/grover/'],
  ['algoritmalar/qft/', 'en/algorithms/qft/'],
  ['algoritmalar/faz-kestirimi/', 'en/algorithms/phase-estimation/'],
  ['algoritmalar/varyasyonel/', 'en/algorithms/variational/'],
  ['donanim/', 'en/hardware/'],
  ['donanim/simulasyon/', 'en/hardware/simulation/'],
  ['laboratuvar/', 'en/lab/'],
  ['kripto/', 'en/crypto/'],
  ['algoritmalar/hata-duzeltme/', 'en/algorithms/error-correction/'],
  ['donanim/lazer-kontrol/', 'en/hardware/laser-control/'],
  ['laboratuvar/gurultu/', 'en/lab/noise/'],
  ['kripto/qkd/', 'en/crypto/qkd/'],
  ['hakkinda/', 'en/about/'],
];

/** Bir sayfanın diğer dildeki karşılığı */
export function altPath(path: string, lang: Lang): string {
  const p = path.replace(/^\//, '');
  const hit = ROUTES.find(([tr, en]) => (lang === 'tr' ? tr : en) === p);
  if (!hit) return lang === 'tr' ? 'en/' : '';
  return lang === 'tr' ? hit[1] : hit[0];
}
/** Türkçe yolu verilen sayfanın, istenen dildeki yolu */
export function localPath(trPath: string, lang: Lang): string {
  if (lang === 'tr') return trPath;
  const hit = ROUTES.find(([tr]) => tr === trPath);
  return hit ? hit[1] : 'en/' + trPath;
}

export const UI = {
  tr: {
    skip: 'İçeriğe geç',
    menu: 'Ana menü',
    home: 'Ana sayfa',
    langSwitch: 'English',
    langSwitchTitle: 'Switch to English',
    reportTitle: 'Bir hata mı buldun? Fizik, matematik ya da yazım hatası fark ettiysen bize bildir. Her bildirim içeriği daha doğru yapar.',
    report: 'Hata bildir',
    license: 'Kod (defterlerin kod hücreleri dahil): MIT · İçerik: CC BY 4.0',
    simNote: 'Simülasyonlar eğitim amaçlıdır ve gerçek donanımı basitleştirir; her sayfada basitleştirmeler açıkça yazılır.',
    crumbs: 'Konum',
    prev: '← Önceki',
    next: 'Sonraki →',
    pager: 'Ders gezinme',
    updated: 'Son güncelleme',
    sources: 'Kaynaklar',
    boxes: { basit: 'Basitleştirmeler', not: 'Not', dikkat: 'Sık yapılan yanlış anlama', guven: 'Güven düzeyi' },
    nb: {
      title: 'Qiskit defteri',
      text: 'Bu dersteki her şeyi gerçek Qiskit koduyla kendin çalıştır. Defter test edildi; tarayıcıda Google Colab ile ya da kendi bilgisayarında Jupyter ile açılır.',
      colab: "Colab'da aç",
      download: 'Defteri indir (.ipynb)',
      noRepo: 'Colab bağlantısı, proje GitHub\'a yüklendiğinde etkinleşecek.',
    },
  },
  en: {
    skip: 'Skip to content',
    menu: 'Main menu',
    home: 'Home',
    langSwitch: 'Türkçe',
    langSwitchTitle: 'Türkçeye geç',
    reportTitle: 'Found a mistake? If you spot a physics, math or typing error, please report it. Every report makes the content more accurate.',
    report: 'Report an error',
    license: 'Code (including notebook code cells): MIT · Content: CC BY 4.0',
    simNote: 'Simulations are educational and simplify real hardware; every page states its simplifications explicitly.',
    crumbs: 'Breadcrumb',
    prev: '← Previous',
    next: 'Next →',
    pager: 'Lesson navigation',
    updated: 'Last updated',
    sources: 'Sources',
    boxes: { basit: 'Simplifications', not: 'Note', dikkat: 'Common misconception', guven: 'Confidence level' },
    nb: {
      title: 'Qiskit notebook',
      text: 'Run everything in this lesson yourself with real Qiskit code. The notebook is tested; open it in your browser with Google Colab or locally with Jupyter.',
      colab: 'Open in Colab',
      download: 'Download notebook (.ipynb)',
      noRepo: 'The Colab link will work once the project is on GitHub.',
    },
  },
} as const;
