/**
 * Sitenin adı ve marka bilgileri TEK BURADAN değişir.
 * Marka adı ve simge kararlaştırıldığında sadece bu dosyayı (ve logo için Base.astro + public/favicon.svg) güncellemek yeterli.
 */
import type { Lang } from './lib/i18n';

const REPO = 'https://github.com/firatiko/gercekligin-gelecegi';
/** GitHub Pages adresi (alan adı alınırsa burası ve astro.config.mjs güncellenir) */
const SITE_URL = 'https://firatiko.github.io/gercekligin-gelecegi/';

export const SITE = {
  /** GitHub deposu kurulunca güncelle (Hata bildir düğmesi ve Colab bağlantıları bunu kullanır) */
  repo: REPO,
  /** "Hata bildir" düğmesi: içerik hatası şablonunu açar, sayfa adresini forma önceden yazar */
  issues: `${REPO}/issues/new`,
  issueForm: (page: string) => `${REPO}/issues/new?template=icerik-hatasi.yml&sayfa=${encodeURIComponent(page)}`,
  url: SITE_URL,
  /** Depo gerçekten kuruldu mu? (yer tutucu adres değilse Colab bağlantıları gösterilir) */
  repoReady: true,
  branch: 'main',
  tr: {
    name: 'Gerçekliğin Geleceği',
    fullName: 'Gerçekliğin Geleceği Quantum',
    tagline: 'Kuantum bilgisayarın içine gir: lazerden algoritmaya',
    description: 'Kuantum bilgisayarların içinde neler olduğunu okuyarak ve simülasyonla öğrenmek için Türkçe, açık kaynak, kaynaklı bir platform.',
    reviewStatus: 'Ön sürüm · bilimsel danışman incelemesi bekleniyor',
  },
  en: {
    name: 'The Future of Reality',
    fullName: 'The Future of Reality: Quantum',
    tagline: 'Step inside a quantum computer: from lasers to algorithms',
    description: 'An open-source platform with references for learning what happens inside quantum computers, by reading and by simulation.',
    reviewStatus: 'Preview release · awaiting scientific advisor review',
  },
};
export const site = (lang: Lang) => SITE[lang];

/** Menü: Türkçe yollar; İngilizce karşılıkları i18n.ts içindeki ROUTES'tan bulunur */
export const NAV: { href: string; tr: string; en: string }[] = [
  { href: 'temeller/', tr: 'Temeller', en: 'Fundamentals' },
  { href: 'algoritmalar/', tr: 'Algoritmalar', en: 'Algorithms' },
  { href: 'donanim/', tr: 'Donanım', en: 'Hardware' },
  { href: 'laboratuvar/', tr: 'Laboratuvar', en: 'Lab' },
  { href: 'kripto/', tr: 'Kuantum ve Kripto', en: 'Quantum & Crypto' },
  { href: 'hakkinda/', tr: 'Hakkında', en: 'About' },
];

type Lesson = { slug: string; tr: { title: string; summary: string }; en: { title: string; summary: string } };

export const TEMELLER: Lesson[] = [
  { slug: 'kubit', tr: { title: 'Kübit ve Bloch küresi', summary: 'Bir kübit iki karmaşık sayıdan oluşan bir vektördür. Bloch küresi onu görmenin yolu.' }, en: { title: 'The qubit and the Bloch sphere', summary: 'A qubit is a vector of two complex numbers. The Bloch sphere is how we see it.' } },
  { slug: 'olcum', tr: { title: 'Süperpozisyon ve ölçüm', summary: 'Ölçüm sonucu olasılıklıdır ve durumu çöktürür. Born kuralını deneyerek gör.' }, en: { title: 'Superposition and measurement', summary: 'Measurement outcomes are probabilistic and collapse the state. Try the Born rule yourself.' } },
  { slug: 'girisim', tr: { title: 'Girişim', summary: 'Genlikler birbirini güçlendirebilir ya da söndürebilir. Bütün kuantum algoritmalarının sırrı.' }, en: { title: 'Interference', summary: 'Amplitudes can reinforce or cancel each other. The secret behind every quantum algorithm.' } },
  { slug: 'dolaniklik', tr: { title: 'Dolanıklık', summary: 'İki kübit tek bir nesne gibi davranır. Bell durumunu kur, korelasyonları ölç.' }, en: { title: 'Entanglement', summary: 'Two qubits behave as a single object. Build a Bell state and measure the correlations.' } },
];

export const ALGORITMALAR: Lesson[] = [
  { slug: 'deutsch-jozsa', tr: { title: 'Deutsch–Jozsa', summary: 'Tek bir sorguyla bir fonksiyonun sabit mi dengeli mi olduğunu anlamak. Faz geri tepmesinin ilk örneği.' }, en: { title: 'Deutsch–Jozsa', summary: 'Telling whether a function is constant or balanced with a single query. The first example of phase kickback.' } },
  { slug: 'grover', tr: { title: 'Grover araması', summary: 'Sırasız bir listede aranan elemanı √N adımda bulmak: ortalama etrafında yansıtma.' }, en: { title: "Grover's search", summary: 'Finding a marked item in an unsorted list in √N steps: inversion about the mean.' } },
  { slug: 'qft', tr: { title: 'Kuantum Fourier dönüşümü', summary: 'Periyotları fazlara, fazları ölçülebilir sayılara çeviren dönüşüm.' }, en: { title: 'Quantum Fourier transform', summary: 'The transform that turns periods into phases and phases into measurable numbers.' } },
  { slug: 'faz-kestirimi', tr: { title: 'Faz kestirimi ve Shor', summary: 'Bir kapının gizli fazını okumak ve bununla sayıları çarpanlarına ayırmak.' }, en: { title: "Phase estimation and Shor's algorithm", summary: 'Reading the hidden phase of a gate and using it to factor numbers.' } },
  { slug: 'varyasyonel', tr: { title: 'Varyasyonel algoritmalar: VQE ve QAOA', summary: 'Kuantum ve klasik bilgisayarın birlikte çalıştığı yöntemler: enerji bulma ve optimizasyon.' }, en: { title: 'Variational algorithms: VQE and QAOA', summary: 'Methods where quantum and classical computers work together: finding energies and optimizing.' } },
  { slug: 'hata-duzeltme', tr: { title: 'Kuantum hata düzeltme (QEC)', summary: 'Tekrarlama kodu, d=3 döndürülmüş yüzey kodu sendromları ve hata eşiği grafiği.' }, en: { title: 'Quantum error correction (QEC)', summary: 'Repetition code, d=3 rotated surface code syndromes and the threshold curve.' } },
];
