/**
 * Derslerin sonundaki "Kavram kontrolü" soruları (tr + en).
 * Her soruda doğru cevap options[0]'dır; bileşen şıkları sayfa açılırken karıştırır.
 * tests/quizzes.test.ts iki dilin aynı yapıda olduğunu denetler.
 */
export type QuizQ = { q: string; options: string[]; explain: string };
export type QuizSet = { tr: QuizQ[]; en: QuizQ[] };

export const QUIZZES: Record<string, QuizSet> = {
  "kubit": {
    "tr": [
      {
        "q": "Bloch küresinde |0⟩ ve |1⟩ durumları neden birbirine 90° değil, 180° (karşıt kutuplarda) yer alır?",
        "options": [
          "Bloch küresi iki açıyı (θ, φ) küreye eşlerken θ/2 kullandığı için dik durumlar karşıt kutuplara düşer.",
          "Çünkü |0⟩ ve |1⟩ dik değildir, aralarında 180° faz farkı vardır.",
          "Sadece görsel kolaylık için keyfi olarak karşıt kutuplara konmuştur."
        ],
        "explain": "Durum |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)sin(θ/2)|1⟩ biçiminde yazılır; θ = 0 için |0⟩, θ = π için |1⟩ gelir."
      },
      {
        "q": "Bir kübitin durumu e^(iγ) gibi küresel bir fazla çarpılırsa ölçüm olasılıklarına ne olur?",
        "options": [
          "Hiçbir ölçüm olasılığı değişmez; küresel faz fiziksel olarak gözlemlenemez.",
          "Olasılıklar faz açısına göre sinüzoidal olarak değişir.",
          "Yalnızca X tabanındaki ölçüm sonuçları değişir."
        ],
        "explain": "Born kuralında |e^(iγ)α|² = |α|² olduğundan küresel faz tüm tabanlarda gözlemlenemez; yalnızca bağıl faz φ önemlidir."
      },
      {
        "q": "Başlangıçta |0⟩ durumunda olan bir kübite önce H, sonra Z, sonra tekrar H uygulanırsa sonuç ne olur?",
        "options": [
          "|1⟩",
          "|0⟩",
          "|+⟩"
        ],
        "explain": "H|0⟩ = |+⟩, Z|+⟩ = |−⟩ ve H|−⟩ = |1⟩. Bu özdeşlik (HZH = X) kuantum devrelerinde çok sık kullanılır."
      }
    ],
    "en": [
      {
        "q": "Why do orthogonal states |0⟩ and |1⟩ sit 180° apart (opposite poles) on the Bloch sphere instead of 90°?",
        "options": [
          "Because the Bloch parameterization uses θ/2, mapping orthogonal states to antipodal points.",
          "Because |0⟩ and |1⟩ are not orthogonal in Hilbert space.",
          "It is purely an arbitrary drawing convention with no mathematical link."
        ],
        "explain": "In |ψ⟩ = cos(θ/2)|0⟩ + e^(iφ)sin(θ/2)|1⟩, θ = 0 gives |0⟩ and θ = π gives |1⟩."
      },
      {
        "q": "What happens to measurement probabilities when you multiply a single-qubit state by a global phase e^(iγ)?",
        "options": [
          "Nothing changes; global phase is physically unobservable.",
          "Probabilities oscillate with γ.",
          "Only X-basis measurements change."
        ],
        "explain": "Since |e^(iγ)α|² = |α|², global phase cancels in every basis; only the relative phase φ is observable."
      },
      {
        "q": "Starting from |0⟩, applying H, then Z, then H again produces which state?",
        "options": [
          "|1⟩",
          "|0⟩",
          "|+⟩"
        ],
        "explain": "H|0⟩ = |+⟩, Z|+⟩ = |−⟩, and H|−⟩ = |1⟩ — reflecting the circuit identity HZH = X."
      }
    ]
  },
  "olcum": {
    "tr": [
      {
        "q": "Bir kübit |ψ⟩ = √0,2 |0⟩ + √0,8 |1⟩ durumundaysa ve Z tabanında ölçüm yapılıp '1' sonucu alınırsa, hemen ardından yapılan ikinci Z ölçümü ne verir?",
        "options": [
          "%100 olasılıkla 1; çünkü ilk ölçüm durumu |1⟩'e çökertmiştir.",
          "%80 olasılıkla yine 1, %20 olasılıkla 0.",
          "%50 olasılıkla 0 veya 1."
        ],
        "explain": "Projektif ölçüm durumu ölçülen özduruma (|1⟩) indirger; arada başka kapı yoksa tekrarlanan ölçüm hep 1 verir."
      },
      {
        "q": "Tek bir bilinmeyen kübit kopyası verildiğinde Bloch vektörünü tam olarak okumak neden mümkün değildir?",
        "options": [
          "Çünkü ölçüm yalnızca tek bir klasik bit verir ve durumu çökertir; bilinmeyen durum kopyalanamaz (no-cloning).",
          "Çünkü bilgisayarların kayan nokta hassasiyeti yetersizdir.",
          "Yalnızca gürültülü donanımlarda imkânsızdır; ideal cihazda tek ölçüm yeterlidir."
        ],
        "explain": "Durum tomografisi için aynı şekilde hazırlanmış çok sayıda kopya ve farklı tabanlarda (X, Y, Z) ölçümler gerekir."
      },
      {
        "q": "Atış sayısı (shots) N = 100'den N = 10 000'e çıkarıldığında olasılık tahminindeki istatistiksel hata yaklaşık ne kadar azalır?",
        "options": [
          "10 kat azalır (1/√N ölçeklenmesi).",
          "100 kat azalır.",
          "Değişmez."
        ],
        "explain": "Binom örnekleme hatası 1/√N ile küçülür; 100 kat fazla atış hatayı √100 = 10 kat azaltır."
      }
    ],
    "en": [
      {
        "q": "A qubit in √0.2|0⟩ + √0.8|1⟩ is measured in the Z basis and yields '1'. What does an immediate second Z measurement give?",
        "options": [
          "1 with 100% probability, because the first measurement collapsed the state to |1⟩.",
          "1 with 80% probability and 0 with 20%.",
          "50/50 between 0 and 1."
        ],
        "explain": "Projective measurement collapses the state to |1⟩; without intervening gates, repeating the measurement always returns 1."
      },
      {
        "q": "Why can't you read out the exact Bloch vector from a single copy of an unknown qubit?",
        "options": [
          "A single measurement yields only one classical bit and collapses the state, and unknown states cannot be cloned.",
          "Floating-point precision in classical computers is too low.",
          "It is only impossible on noisy hardware; ideal hardware reads it in one shot."
        ],
        "explain": "State tomography requires many identically prepared copies measured across multiple bases (X, Y, Z)."
      },
      {
        "q": "Increasing the shot count from N = 100 to N = 10,000 reduces statistical sampling error by roughly how much?",
        "options": [
          "10× (1/√N scaling)",
          "100×",
          "It stays the same"
        ],
        "explain": "Sampling standard error scales as 1/√N; 100× more shots reduces error by √100 = 10×."
      }
    ]
  },
  "girisim": {
    "tr": [
      {
        "q": "Klasik bir yazı-tura deneyinde iki kez 'yazı-tura atmak' yine %50/%50 verirken, iki kez Hadamard (H·H) neden %100 |0⟩ verir?",
        "options": [
          "Çünkü genlikler negatif işaretli olabilir; |1⟩ yolları birbirini yıkıcı girişimle yok eder.",
          "Çünkü ikinci Hadamard kapısı ilkini donanım düzeyinde iptal eden bir ölçüm yapar.",
          "Çünkü kuantum bilgisayarlarda olasılıklar 1'den büyük olabilir."
        ],
        "explain": "İlk H sonrası |+⟩ elde edilir; ikinci H uygulandığında |1⟩'e giden +1/2 ve −1/2 genlikleri sıfırlanır."
      },
      {
        "q": "İki Hadamard kapısı arasına faz kapısı P(π) (= Z) koyduğumuzda ne gözlemleriz?",
        "options": [
          "Yapıcı girişim |1⟩'e kayar ve sonuç %100 |1⟩ olur.",
          "Sonuç hâlâ %100 |0⟩ olur.",
          "Sonuç %50 |0⟩, %50 |1⟩ olur."
        ],
        "explain": "Bağıl fazı π kadar çevirmek hangi yolun yapıcı, hangi yolun yıkıcı girişim yapacağını tersine çevirir."
      },
      {
        "q": "Kuantum algoritmalarının hızlanmasının temel mekanizması hangisidir?",
        "options": [
          "Doğru cevabın genliğini yapıcı girişimle büyütüp yanlış cevapları yıkıcı girişimle söndürmek.",
          "Tüm çözümleri aynı anda paralel deneyip hepsini tek seferde okumak.",
          "Klasik işlemcilerden daha yüksek saat frekansında çalışmak."
        ],
        "explain": "Ölçüm tek sonuç verdiği için tek başına süperpozisyon yetmez; fazları yöneterek girişim oluşturmak gerekir."
      }
    ],
    "en": [
      {
        "q": "Flipping a fair coin twice stays 50/50, so why does applying Hadamard twice (H·H) to |0⟩ return |0⟩ with 100% probability?",
        "options": [
          "Amplitudes can be negative; the paths to |1⟩ cancel via destructive interference.",
          "The second Hadamard performs an internal measurement.",
          "Quantum probabilities can exceed 1."
        ],
        "explain": "After the first H we have |+⟩; the second H sends +1/2 and −1/2 to |1⟩, canceling completely."
      },
      {
        "q": "What happens if we place a phase gate P(π) (= Z) between two Hadamard gates starting from |0⟩?",
        "options": [
          "Constructive interference shifts to |1⟩ (100% |1⟩).",
          "The outcome remains 100% |0⟩.",
          "The outcome becomes 50/50."
        ],
        "explain": "Flipping the relative phase by π swaps constructive and destructive interference between |0⟩ and |1⟩."
      },
      {
        "q": "What is the core mechanism behind quantum algorithmic speedups?",
        "options": [
          "Amplifying right answers via constructive interference while canceling wrong ones.",
          "Reading out all exponentially many superposed answers at once.",
          "Running at higher clock frequencies than classical CPUs."
        ],
        "explain": "Superposition alone yields a random answer upon measurement; controlled interference is what concentrates probability."
      }
    ]
  },
  "dolaniklik": {
    "tr": [
      {
        "q": "Bell durumundaki (|00⟩ + |11⟩)/√2 iki kübitten yalnızca birinin Bloch okuna bakarsak ne görürüz?",
        "options": [
          "Okun uzunluğu sıfıra iner (kürenin merkezi); tek başına bakıldığında tamamen karışık durumdur.",
          "Ok +z yönünde tam boy (uzunluk 1) olur.",
          "Ok sürekli ekvatorda döner."
        ],
        "explain": "Diğer kübit üzerinden kısmi iz alındığında ρ₀ = I/2 elde edilir; saflık Tr(ρ²) = 0,5 ve Bloch vektörü (0,0,0)'dır."
      },
      {
        "q": "CHSH deneyinde yerel gizli değişkenli klasik kuramların sınırı S ≤ 2 iken, kuantum mekaniği maksimum kaça ulaşır?",
        "options": [
          "S = 2√2 ≈ 2,828",
          "S = 4",
          "S = π ≈ 3,141"
        ],
        "explain": "Tsirelson sınırı S = 2√2'dir; Bell durumlarıyla bu değere ulaşılır ve yerel gerçekçilik ihlal edilir."
      },
      {
        "q": "Dolanık bir çift kullanılarak ışık hızından hızlı mesaj gönderilebilir mi?",
        "options": [
          "Hayır; karşı tarafın tek başına gördüğü istatistik her zaman %50/%50'dir, klasik haberleşme gerekir.",
          "Evet, bir kübiti ölçmek diğerini anında belirlediği için bilgi aktarılır.",
          "Yalnızca 3 veya daha fazla kübitlik GHZ durumlarında mümkündür."
        ],
        "explain": "İletişimsizlik teoremi gereği yerel ölçümlerin marjinal dağılımı diğer tarafın seçimine bağlı değildir."
      }
    ],
    "en": [
      {
        "q": "If you inspect the Bloch vector of a single qubit from the Bell state (|00⟩ + |11⟩)/√2, what do you see?",
        "options": [
          "A zero-length vector at the center of the sphere — a maximally mixed reduced state.",
          "A full-length arrow pointing along +z.",
          "An arrow rotating continuously around the equator."
        ],
        "explain": "Tracing out the partner qubit leaves ρ₀ = I/2, with purity Tr(ρ²) = 0.5 and Bloch vector (0,0,0)."
      },
      {
        "q": "In the CHSH inequality, classical local hidden-variable models satisfy S ≤ 2. What is the quantum maximum?",
        "options": [
          "S = 2√2 ≈ 2.828",
          "S = 4",
          "S = π ≈ 3.141"
        ],
        "explain": "Quantum mechanics reaches Tsirelson's bound S = 2√2 with maximally entangled Bell states."
      },
      {
        "q": "Can entanglement be used to send a message faster than light?",
        "options": [
          "No; each side's local marginal statistics remain 50/50 regardless of what the other side does.",
          "Yes, measuring one qubit instantaneously encodes a bit on the other.",
          "Only with 3-qubit GHZ states."
        ],
        "explain": "By the no-communication theorem, correlations only appear when measurement outcomes are compared classically."
      }
    ]
  },
  "dj": {
    "tr": [
      {
        "q": "Deutsch–Jozsa algoritmasında yardımcı (ancilla) kübit neden |−⟩ durumuna hazırlanır?",
        "options": [
          "Faz geri tepmesi (phase kickback) ile fonksiyon çıktısını f(x) ∈ {0,1} işaret fazına (−1)^f(x) aktarmak için.",
          "Devrenin ölçüm süresini kısaltmak için.",
          "Yardımcı kübiti |0⟩ yapmakla tamamen aynı sonucu verir."
        ],
        "explain": "U_f|x⟩|−⟩ = (−1)^f(x)|x⟩|−⟩ ilişkisi sayesinde bilgi hedef kübitten giriş kaydının fazına geçer."
      },
      {
        "q": "n bitlik bir fonksiyonun sabit mi dengeli mi olduğunu kesin (deterministik) belirlemek için klasik ve kuantum sorgu sayıları nasıldır?",
        "options": [
          "Klasik en kötü durumda 2^(n−1)+1 sorgu, Deutsch–Jozsa tek (1) sorgu.",
          "Klasik n sorgu, Deutsch–Jozsa √n sorgu.",
          "İkisi de en kötü durumda 2^n sorgu ister."
        ],
        "explain": "En kötü durumda ilk 2^(n−1) sorgunun hepsi aynı çıkabilir; kesin karar için bir sorgu daha gerekir. Deutsch–Jozsa ise tek sorguda karar verir."
      },
      {
        "q": "Sondaki ölçümde |00…0⟩ dışında herhangi bir bit dizisi çıkarsa fonksiyon hakkında ne söylenebilir?",
        "options": [
          "Fonksiyon kesinlikle dengelidir (sabit olamaz).",
          "Fonksiyon kesinlikle sabittir.",
          "Sonuç belirsizdir, tekrar çalıştırılmalıdır."
        ],
        "explain": "Sabit fonksiyonlarda tüm genlik yapıcı girişimle |0…0⟩'da toplanır (P = 1); başka bir sonuç dengeli olduğunu kanıtlar."
      }
    ],
    "en": [
      {
        "q": "Why is the ancilla qubit prepared in the |−⟩ state in the Deutsch–Jozsa algorithm?",
        "options": [
          "To trigger phase kickback, encoding f(x) into a relative sign (−1)^f(x) on the input register.",
          "To reduce measurement time.",
          "It gives the exact same result as leaving the ancilla in |0⟩."
        ],
        "explain": "Because U_f|x⟩|−⟩ = (−1)^f(x)|x⟩|−⟩, the oracle's output is kicked back into the phase of the input superposition."
      },
      {
        "q": "How many oracle queries are needed deterministically for an n-bit constant vs. balanced function?",
        "options": [
          "Classical worst case: 2^(n−1)+1 queries; Deutsch–Jozsa: 1 query.",
          "Classical: n queries; Deutsch–Jozsa: √n queries.",
          "Both require 2^n queries in the worst case."
        ],
        "explain": "In the worst case the first 2^(n−1) queries all agree, so one more is needed to be sure; Deutsch–Jozsa decides with a single query."
      },
      {
        "q": "If the final measurement yields any bitstring other than |00…0⟩, what do we know?",
        "options": [
          "The function is balanced (cannot be constant).",
          "The function is guaranteed constant.",
          "The run failed and must be repeated."
        ],
        "explain": "A constant function interferes constructively onto |0…0⟩ with probability 1; any other outcome proves it is balanced."
      }
    ]
  },
  "grover": {
    "tr": [
      {
        "q": "N = 4 öğeli bir aramada (1 hedef) Grover algoritması tam %100 başarı olasılığına kaç iterasyonda ulaşır?",
        "options": [
          "1 iterasyonda",
          "2 iterasyonda",
          "4 iterasyonda"
        ],
        "explain": "Başlangıç açısı sin(θ) = 1/√4 = 1/2 ⇒ θ = 30°; tek bir Grover adımı vektörü 2θ = 60° döndürüp tam 90°'ye (hedefe) getirir."
      },
      {
        "q": "Grover iterasyonlarını optimal sayı olan ≈ (π/4)√N değerinin ötesinde çalıştırmaya devam ederseniz ne olur?",
        "options": [
          "Durum vektörü hedefi aşarak dönmeye devam eder ve başarı olasılığı tekrar düşer.",
          "Başarı olasılığı %100'de sabit kalır.",
          "Devre otomatik olarak durur."
        ],
        "explain": "Grover bir 2B düzlemde dönme hareketidir; fazla adım atmak (over-rotation) hedefi geçip olasılığı azaltır."
      },
      {
        "q": "Grover difüzyon operatörü genliklere ne yapar?",
        "options": [
          "Her genliği tüm genliklerin ortalamasına göre yansıtır (inversion about the mean).",
          "Tüm genlikleri sıfırlar.",
          "Yalnızca son kübite faz uygular."
        ],
        "explain": "Kâhin hedefin işaretini ters çevirir, difüzyon ise ortalamaya göre yansıtarak hedefin genliğini büyütür."
      }
    ],
    "en": [
      {
        "q": "For an N = 4 search with 1 marked item, how many Grover iterations reach 100% success probability?",
        "options": [
          "1 iteration",
          "2 iterations",
          "4 iterations"
        ],
        "explain": "With sin(θ) = 1/√4 = 1/2 (θ = 30°), a single Grover step rotates by 2θ = 60° directly onto the target at 90°."
      },
      {
        "q": "What happens if you keep running Grover iterations past the optimal count ≈ (π/4)√N?",
        "options": [
          "The state rotates past the target and success probability drops again (over-rotation).",
          "The success probability stays locked at 100%.",
          "The circuit halts automatically."
        ],
        "explain": "Grover is a rotation in a 2D subspace; too many iterations overshoot the marked state."
      },
      {
        "q": "What does the Grover diffusion operator do to the state amplitudes?",
        "options": [
          "Reflects every amplitude about the mean amplitude (inversion about the mean).",
          "Resets all amplitudes to zero.",
          "Applies a phase only to the last qubit."
        ],
        "explain": "After the oracle flips the target's sign, reflection about the mean amplifies the marked state."
      }
    ]
  },
  "qft": {
    "tr": [
      {
        "q": "n kübitlik QFT devresi O(n²) kapı kullanırken, neden klasik bir ses dosyasının FFT'sini (O(n·2^n)) hızlandırmak için doğrudan kullanılamaz?",
        "options": [
          "Çünkü klasik veriyi 2^n genliğe yüklemek ve çıktıdaki tüm genlikleri ölçümle okumak üstel maliyetlidir.",
          "Çünkü QFT çıktısının doğruluğu düşüktür.",
          "Çünkü QFT yalnızca 2 kübitte çalışır."
        ],
        "explain": "QFT ancak giriş ve çıkışın kuantum devresi içinde kaldığı algoritmalarda (faz kestirimi, Shor) üstel avantaj sağlar."
      },
      {
        "q": "Periyodu r = 4 olan 6 kübitlik (N = 64) periyodik bir duruma QFT uygulandığında ölçüm tepeleri nerede toplanır?",
        "options": [
          "y = 0, 16, 32, 48 (N/r'nin katlarında)",
          "Yalnızca y = 4'te",
          "Tüm 64 sonuçta eşit olasılıkla"
        ],
        "explain": "QFT, periyot r'yi frekans uzayında N/r = 16 aralıklı keskin tepelere dönüştürür."
      },
      {
        "q": "Qiskit'in QFT devresi ile Nielsen & Chuang ders kitabındaki QFT çizimi neden birbirinin ayna görüntüsü gibi görünür?",
        "options": [
          "Qiskit q0'ı en düşük basamak (sağdaki bit), ders kitabı ise ilk kübiti en yüksek basamak (soldaki bit) kabul ettiği için.",
          "Farklı matematiksel dönüşümler hesapladıkları için.",
          "Qiskit sondaki SWAP kapılarını hiç kullanmadığı için."
        ],
        "explain": "İki devre aynı üniter dönüşümü uygular; fark yalnızca bit etiketleme sırasından (little-endian vs. big-endian) gelir."
      }
    ],
    "en": [
      {
        "q": "Even though an n-qubit QFT uses only O(n²) gates, why doesn't it directly speed up classical audio FFT?",
        "options": [
          "Loading 2^n classical samples into amplitudes and reading all output amplitudes back out takes exponential resources.",
          "QFT is less accurate than classical FFT.",
          "QFT only works on 2 qubits."
        ],
        "explain": "QFT shines when both input and output stay inside a quantum circuit, as in QPE and Shor's algorithm."
      },
      {
        "q": "Applying QFT to a 6-qubit (N = 64) periodic state with period r = 4 concentrates measurement peaks at:",
        "options": [
          "y = 0, 16, 32, 48 (multiples of N/r)",
          "Only y = 4",
          "Uniformly across all 64 outcomes"
        ],
        "explain": "QFT maps period r in computational basis to sharp frequency peaks spaced by N/r = 16."
      },
      {
        "q": "Why does Qiskit's QFT circuit look vertically mirrored compared to Nielsen & Chuang?",
        "options": [
          "Qiskit treats q0 as the least-significant bit (rightmost), whereas textbooks usually put the most-significant bit first.",
          "They compute different unitary transforms.",
          "Qiskit omits SWAP gates completely."
        ],
        "explain": "Both implement the same mathematical QFT; only the bit-ordering convention (little-endian vs. big-endian) differs."
      }
    ]
  },
  "qpe": {
    "tr": [
      {
        "q": "Faz kestiriminde (QPE) j. sayma kübiti, hedef yazmaca neden U yerine U^(2^j) uygular?",
        "options": [
          "Fazı φ'nin ikili (binary) basamaklarına ayırıp ters QFT ile okunabilir hâle getirmek için.",
          "Devredeki kapı sayısını azaltmak için.",
          "Hedef kübiti ölçmeden önce sıfırlamak için."
        ],
        "explain": "2^j kuvvetleri fazı 2^j·φ olarak kaydırır; bu da tam olarak ters QFT'nin çözdüğü Fourier faz örüntüsüdür."
      },
      {
        "q": "Shor algoritmasında t sayma kübiti ölçüldükten sonra elde edilen y/2^t kesrinden gizli periyot r nasıl çıkarılır?",
        "options": [
          "Sürekli kesirler (continued fractions) algoritmasıyla paydası N'den küçük en yakın s/r kesri bulunur.",
          "Doğrudan r = y olarak alınır.",
          "Tüm r değerleri 1'den N'ye kadar denenir."
        ],
        "explain": "Sürekli kesirler y/2^t ≈ s/r yaklaşımından r'yi (veya bir bölenini) polinom zamanda çıkarır."
      },
      {
        "q": "Shor algoritmasının gerçek bir 2048 bitlik sayıdaki en büyük devre maliyeti nereden gelir?",
        "options": [
          "Modüler üs alma (kontrollü modüler çarpma) aritmetik devrelerinden.",
          "Başlangıçtaki Hadamard kapılarından.",
          "Sondaki klasik ebob (GCD) hesabından."
        ],
        "explain": "QFT yalnızca O(t²) kapı isterken, modüler aritmetik devreleri ve hata düzeltme (Toffoli/T kapıları) toplam maliyetin neredeyse tamamını oluşturur."
      }
    ],
    "en": [
      {
        "q": "In Quantum Phase Estimation (QPE), why does counting qubit j apply U^(2^j) instead of U?",
        "options": [
          "To encode the binary digits of φ into phases that an inverse QFT can decode.",
          "To reduce total gate count.",
          "To reset the target register before measurement."
        ],
        "explain": "Powers of 2^j produce the exact Fourier phase pattern 2^j·φ that inverse QFT converts into a bitstring."
      },
      {
        "q": "After measuring y in Shor's algorithm, how is the hidden period r recovered from y/2^t?",
        "options": [
          "Using the continued fractions algorithm to find the closest fraction s/r with r < N.",
          "By setting r = y directly.",
          "By brute-forcing every integer up to N."
        ],
        "explain": "Continued fractions efficiently extract r (or a divisor of r) from y/2^t ≈ s/r in classical polynomial time."
      },
      {
        "q": "Where does most of the circuit cost come from when running Shor's algorithm on a 2048-bit integer?",
        "options": [
          "The controlled modular multiplication / modular exponentiation arithmetic circuits.",
          "The initial layer of Hadamard gates.",
          "The classical GCD step at the end."
        ],
        "explain": "While QFT takes only O(t²) gates, modular arithmetic and fault-tolerant Toffoli/T factories dominate the resource budget."
      }
    ]
  },
  "vqe": {
    "tr": [
      {
        "q": "VQE algoritmasının temelindeki varyasyonel ilke neyi garanti eder?",
        "options": [
          "Herhangi bir deneme durumunun enerji beklenen değeri ⟨ψ(θ)|H|ψ(θ)⟩, gerçek taban enerjisi E₀'dan her zaman büyük veya eşittir.",
          "Klasik optimize edici her zaman tek adımda küresel minimumu bulur.",
          "VQE gürültülü cihazlarda kesin sıfır hata verir."
        ],
        "explain": "Rayleigh–Ritz varyasyonel ilkesi gereği E(θ) ≥ E₀ olduğundan, enerjiyi en aza indirmek taban durumuna yaklaştırır."
      },
      {
        "q": "Büyük ve derin parametrik kuantum devrelerinde eğitimi zorlaştıran 'çorak plato' (barren plateau) olgusu nedir?",
        "options": [
          "Maliyet fonksiyonunun gradyanlarının kübit sayısıyla üstel olarak sıfıra yaklaşması.",
          "Enerji değerinin sonsuza gitmesi.",
          "Devrenin ölçüm vermemesi."
        ],
        "explain": "Gradyanlar üstel olarak küçüldüğünde, sonlu atış (shot) gürültüsü altında optimizasyon yönü belirlenemez hâle gelir."
      },
      {
        "q": "QAOA'da katman sayısı p artırıldığında (örneğin p = 1'den p = 2'ye) ne beklenir?",
        "options": [
          "Daha fazla parametreyle daha iyi kesim/enerji değerlerine yaklaşılabilir, ancak devre derinliği ve optimizasyon zorluğu artar.",
          "Çözüm kalitesi teoride kötüleşir.",
          "Kübit sayısı iki katına çıkar."
        ],
        "explain": "p arttıkça ifade gücü artar (p → ∞ sınırında adyabatik evrime yaklaşır), fakat gürültü ve parametre ayarı zorlaşır."
      }
    ],
    "en": [
      {
        "q": "What does the variational principle guarantee for VQE?",
        "options": [
          "For any trial state, the energy expectation ⟨ψ(θ)|H|ψ(θ)⟩ is always greater than or equal to the true ground-state energy E₀.",
          "The classical optimizer always finds the global minimum in one step.",
          "VQE is immune to hardware noise."
        ],
        "explain": "Because E(θ) ≥ E₀ always holds, minimizing the measured energy drives the ansatz toward the ground state."
      },
      {
        "q": "What is the 'barren plateau' problem in variational quantum algorithms?",
        "options": [
          "Cost-function gradients vanishing exponentially with qubit count, making optimization flat.",
          "Energies diverging to infinity.",
          "Circuits producing no measurement counts."
        ],
        "explain": "When gradients shrink exponentially, finite shot noise overwhelms the signal needed to update parameters."
      },
      {
        "q": "What trade-off arises when increasing QAOA depth from p = 1 to higher p?",
        "options": [
          "Higher p allows better approximation ratios, at the cost of deeper circuits and harder parameter optimization.",
          "Solution quality theoretically worsens.",
          "It doubles the number of qubits."
        ],
        "explain": "More layers increase expressivity (approaching adiabatic evolution as p → ∞) but also increase gate error and tuning cost."
      }
    ]
  },
  "donanim": {
    "tr": [
      {
        "q": "Tuzaklı iyon bilgisayarlarda birbirine dokunmayan iki iyon arasında dolanıklık (Mølmer–Sørensen kapısı) nasıl kurulur?",
        "options": [
          "Lazerler, Coulomb itmesiyle bağlı iyon zincirinin ortak titreşim (fonon) modunu geçici olarak uyararak iç durumları bağlar.",
          "İyonlar fiziksel olarak çarpıştırılır.",
          "İki iyon arasına süperiletken tel bağlanır."
        ],
        "explain": "Ortak titreşim bir veri yolu gibi çalışır; kapı bittiğinde titreşim ayrışır ve geride yalnızca iç durum dolanıklığı kalır."
      },
      {
        "q": "Nötr atom platformlarında iki kübit kapılarının temelindeki 'Rydberg blokajı' ne demektir?",
        "options": [
          "Bir atom yüksek Rydberg seviyesine uyarıldığında güçlü etkileşim yüzünden yakın komşusunun aynı seviyeye çıkmasını engellemesidir.",
          "Atomların optik cımbızdan kaçmasını engelleyen manyetik duvardır.",
          "Lazer ışığının vakum camından geçememesidir."
        ],
        "explain": "Bu koşullu engelleme, doğal bir CZ (ve tek kübit dönüşleriyle CNOT) kapısı oluşturmanın temel mekanizmasıdır."
      },
      {
        "q": "20 kübitlik bal peteği senaryosunda kaybolan atomun yerine yedek atom konduğunda bilgi neden korunabilmiştir?",
        "options": [
          "Çünkü o senaryoda kaybolan atom henüz hesaba katılmamıştı; dolanık bir atom kaybolsaydı bilgiyi korumak için kuantum hata düzeltme gerekirdi.",
          "Çünkü yedek atom kaybolan atomun dolanık durumunu uzaktan kopyalamıştır.",
          "Çünkü nötr atomlarda bilgi hiçbir zaman kaybolmaz."
        ],
        "explain": "Hesaba katılmış dolanık bir atomun kaybı (erasure error) bilgiyi bozar; gerçek cihazlarda bunu hata düzeltme kodları telafi eder."
      }
    ],
    "en": [
      {
        "q": "How do trapped-ion processors entangle two ions that never touch (e.g., via a Mølmer–Sørensen gate)?",
        "options": [
          "Lasers temporarily excite a shared vibrational (phonon) mode of the Coulomb-coupled ion chain to couple their internal states.",
          "By physically colliding the two ions.",
          "By connecting them with a superconducting wire."
        ],
        "explain": "Shared motional modes act as a quantum bus; at the end of the gate the motion disentangles, leaving internal-state entanglement."
      },
      {
        "q": "What is 'Rydberg blockade' in neutral-atom quantum computers?",
        "options": [
          "Exciting one atom to a high-lying Rydberg state shifts the energy of nearby atoms, preventing a neighbor from exciting simultaneously.",
          "A magnetic wall preventing atoms from escaping optical tweezers.",
          "Laser light being blocked by the vacuum chamber glass."
        ],
        "explain": "This conditional suppression naturally implements a controlled-Z (CZ) entangling gate."
      },
      {
        "q": "In the 20-qubit honeycomb scenario, why did replacing a lost atom with a reservoir atom preserve the computation?",
        "options": [
          "That specific lost atom had not yet entered the computation; losing an entangled atom requires quantum error correction to recover.",
          "The reservoir atom remotely cloned the lost qubit's entangled state.",
          "Neutral atoms never lose quantum information."
        ],
        "explain": "Losing an already-entangled qubit causes an erasure error that only fault-tolerant quantum error correction can repair."
      }
    ]
  },
  "kripto": {
    "tr": [
      {
        "q": "Bitcoin ve Ethereum güvenliğinde kuantum bilgisayarların asıl tehdit ettiği bileşen hangisidir?",
        "options": [
          "Eliptik eğri dijital imzaları (secp256k1); çünkü Shor açık anahtardan özel anahtarı polinom zamanda bulabilir.",
          "SHA-256 madenciliği; çünkü Grover üstel hızlanma sağlar.",
          "Blokzincirdeki internet bağlantı hızı."
        ],
        "explain": "Grover hash aramasına yalnızca karekök hızlanma verirken, Shor ayrık logaritma problemini üstel olarak hızlandırır."
      },
      {
        "q": "'Şimdi Topla, Sonra Çöz' (HNDL) tehdidi neden kriptografik kuantum bilgisayar bugün olmasa bile kurumları ilgilendirir?",
        "options": [
          "Bugün kaydedilen şifreli veriler, gizlilik süresi (x) + göç süresi (y) kuantum ufkunu (z) aşıyorsa ileride çözülebilir.",
          "Çünkü mevcut kuantum bilgisayarlar bugün TLS 1.3'ü kırmaktadır.",
          "Çünkü HNDL yalnızca kripto paraları etkiler."
        ],
        "explain": "Mosca eşitsizliği (x + y > z) uzun ömürlü gizli veriler için PQC göçünün neden bugünden planlanması gerektiğini gösterir."
      },
      {
        "q": "NIST'in 2024'te standartlaştırdığı kuantum sonrası kriptografi (PQC) algoritmaları nerede çalışır?",
        "options": [
          "Mevcut klasik bilgisayarlarda ve standart internet altyapısında.",
          "Yalnızca kuantum bilgisayarlarda.",
          "Yalnızca özel karanlık fiber hatlarda."
        ],
        "explain": "ML-KEM (FIPS 203), ML-DSA (FIPS 204) ve SLH-DSA (FIPS 205) klasik donanımda çalışan, kuantum saldırılarına dayanıklı matematiksel algoritmalardır."
      }
    ],
    "en": [
      {
        "q": "Which component of Bitcoin and Ethereum security faces the primary threat from a future fault-tolerant quantum computer?",
        "options": [
          "Elliptic-curve digital signatures (secp256k1), because Shor solves discrete logarithms in polynomial time.",
          "SHA-256 mining, because Grover gives an exponential speedup.",
          "Peer-to-peer network bandwidth."
        ],
        "explain": "Grover only yields a quadratic speedup on hashing, whereas Shor breaks elliptic-curve public-key cryptography exponentially faster."
      },
      {
        "q": "Why does 'Harvest Now, Decrypt Later' (HNDL) matter to enterprises even though cryptographically relevant quantum computers do not exist today?",
        "options": [
          "Encrypted traffic recorded today can be decrypted later if data secrecy lifetime (x) + migration time (y) exceeds the quantum horizon (z).",
          "Current quantum computers already break TLS 1.3.",
          "HNDL only affects cryptocurrency wallets."
        ],
        "explain": "Mosca's inequality (x + y > z) explains why long-lived confidential data requires PQC migration planning well in advance."
      },
      {
        "q": "Where do NIST's 2024 Post-Quantum Cryptography (PQC) standards run?",
        "options": [
          "On ordinary classical computers over existing internet infrastructure.",
          "Only on quantum computers.",
          "Only on dedicated dark-fiber quantum links."
        ],
        "explain": "ML-KEM (FIPS 203), ML-DSA (FIPS 204), and SLH-DSA (FIPS 205) are classical algorithms designed to resist quantum attacks."
      }
    ]
  },
  "noise": {
    "tr": [
      {
        "q": "Saf faz bozulması (pure dephasing, T_φ) |+⟩ durumundaki bir kübite etki ettiğinde aşağıdakilerden hangisi olur?",
        "options": [
          "Z tabanındaki |0⟩ ve |1⟩ olasılıkları %50/%50 kalır, ancak X tabanındaki girişim ve köşegen dışı terimler sıfırlanır.",
          "Kübit hızla |0⟩ durumuna düşer ve P(|0⟩) %100'e çıkar.",
          "Saflık Tr(ρ²) değişmeden 1 kalır."
        ],
        "explain": "Saf faz bozulması enerji kaybettirmez (köşegen sabit), ancak süperpozisyonun faz bilgisini silerek Bloch vektörünü merkeze çeker."
      },
      {
        "q": "Fiziksel bir kübitte eşevrelilik süresi T₂ ile enerji gevşemesi süresi T₁ arasındaki temel sınır nedir?",
        "options": [
          "T₂ ≤ 2·T₁ (çünkü enerji gevşemesi tek başına fazı da bozar).",
          "T₂ her zaman T₁'den büyük olmak zorundadır.",
          "T₁ ve T₂ arasında matematiksel bir ilişki yoktur."
        ],
        "explain": "1/T₂ = 1/(2T₁) + 1/T_φ bağıntısı gereği saf faz bozulması sıfır olsa bile T₂ en fazla 2·T₁ olabilir."
      },
      {
        "q": "Depolarizasyon gürültüsü altında Bell durumu |Φ+⟩'nin saflığı Tr(ρ²) 1'den 0,25'e doğru düşerken ne gerçekleşmektedir?",
        "options": [
          "Sistem saf bir dolanık durumdan 2 kübitlik tamamen karışık (I/4) gürültü durumuna evrilmektedir.",
          "Dolanıklık artmaktadır.",
          "Ölçüm olasılıkları yalnızca |00⟩'da toplanmaktadır."
        ],
        "explain": "2 kübitlik (d = 4) bir sistemde tamamen karışık durumun saflığı 1/d = 0,25'tir."
      }
    ],
    "en": [
      {
        "q": "When pure dephasing (T_φ) acts on a qubit in |+⟩, what happens?",
        "options": [
          "Z-basis probabilities stay 50/50, while off-diagonal coherences and X-basis interference decay to zero.",
          "The qubit rapidly relaxes to |0⟩ with P(|0⟩) → 100%.",
          "Purity Tr(ρ²) stays equal to 1."
        ],
        "explain": "Pure dephasing causes no energy loss, but erases relative phase and pulls the Bloch vector toward the center."
      },
      {
        "q": "What is the fundamental physical bound relating coherence time T₂ and energy relaxation time T₁?",
        "options": [
          "T₂ ≤ 2·T₁ (because energy relaxation itself destroys phase coherence).",
          "T₂ must always exceed T₁.",
          "There is no mathematical relation between T₁ and T₂."
        ],
        "explain": "From 1/T₂ = 1/(2T₁) + 1/T_φ, even with zero pure dephasing, T₂ cannot exceed 2·T₁."
      },
      {
        "q": "As a 2-qubit Bell state |Φ+⟩ undergoes strong depolarizing noise and its purity Tr(ρ²) drops toward 0.25, what is happening?",
        "options": [
          "The state is decaying from a pure entangled state toward the maximally mixed 2-qubit state I/4.",
          "Entanglement is increasing.",
          "Probability concentrates solely on |00⟩."
        ],
        "explain": "For a d = 4 two-qubit system, the maximally mixed state has minimum purity 1/d = 0.25."
      }
    ]
  },
  "qec": {
    "tr": [
      {
        "q": "Kuantum hata düzeltmede neden fiziksel kübitleri tek tek Z tabanında ölçerek hatayı kontrol etmiyoruz?",
        "options": [
          "Çünkü tekil ölçüm mantıksal süperpozisyonu (α|0⟩ + β|1⟩) çökertir; bunun yerine çok kübitli parite (sendrom) ölçümleri yapılır.",
          "Çünkü tekil Z ölçümü donanımda yapılamaz.",
          "Çünkü parite ölçümü daha az kübit kullanır."
        ],
        "explain": "Sendrom ölçümleri yalnızca hatanın yerini söyler, kodlanmış α ve β genlikleri hakkında bilgi vermez."
      },
      {
        "q": "Mesafesi d = 3 olan bir yüzey kodu en fazla kaç adet keyfi tek-kübit hatasını kesin olarak düzeltebilir?",
        "options": [
          "t = ⌊(d − 1)/2⌋ = 1 hata",
          "3 hata",
          "9 hata"
        ],
        "explain": "d = 3 kod 1 hatayı kesin düzeltir; aynı eksendeki 2 hata dekoderi yanıltıp mantıksal hataya yol açabilir."
      },
      {
        "q": "Fiziksel hata oranı p, yüzey kodunun hata eşiğinin (p_th ≈ %1) üzerinde olduğunda kod mesafesini d = 3'ten d = 7'ye çıkarmak ne yapar?",
        "options": [
          "Daha fazla fiziksel kübit daha fazla hata ürettiği için mantıksal hatayı artırır.",
          "Mantıksal hatayı azaltır.",
          "Hiçbir değişiklik yapmaz."
        ],
        "explain": "Hata düzeltme yalnızca p < p_th bölgesinde üstel kazanç sağlar."
      }
    ],
    "en": [
      {
        "q": "Why doesn't quantum error correction check for errors by measuring individual data qubits in the Z basis?",
        "options": [
          "Direct single-qubit measurement collapses the encoded superposition α|0⟩ + β|1⟩; multi-qubit parity (syndrome) measurements detect errors without revealing the state.",
          "Single-qubit Z measurements are impossible on hardware.",
          "Parity measurements require fewer qubits."
        ],
        "explain": "Syndrome measurements extract only error locations while preserving the logical amplitudes α and β."
      },
      {
        "q": "How many arbitrary single-qubit errors is a distance d = 3 surface code guaranteed to correct?",
        "options": [
          "t = ⌊(d − 1)/2⌋ = 1 error",
          "3 errors",
          "9 errors"
        ],
        "explain": "A distance-3 code fixes any 1 error; two errors along the same logical direction can fool the decoder into a logical flip."
      },
      {
        "q": "If the physical error rate p is ABOVE the surface code threshold (p_th ≈ 1%), what happens when you increase distance from d = 3 to d = 7?",
        "options": [
          "Logical error gets worse because the extra qubits introduce more errors than the code can fix.",
          "Logical error drops.",
          "Nothing changes."
        ],
        "explain": "Exponential error suppression only works below threshold (p < p_th)."
      }
    ]
  },
  "laser": {
    "tr": [
      {
        "q": "Rezonanstaki (Δ = 0) bir Rabi salınımında kübiti |0⟩ durumundan tam |1⟩ durumuna geçiren darbe hangisidir?",
        "options": [
          "π darbesi (Ω·t = π)",
          "π/2 darbesi (Ω·t = π/2)",
          "2π darbesi (Ω·t = 2π)"
        ],
        "explain": "P(|1⟩) = sin²(Ω·t/2) olduğundan Ω·t = π anında P(|1⟩) = 1 olur; 2π darbesi kübiti tekrar |0⟩'a döndürür."
      },
      {
        "q": "Lazer frekansı atomun geçiş frekansından saptığında (Δ ≠ 0) Rabi salınımına ne olur?",
        "options": [
          "Salınım frekansı Ω_eff = √(Ω² + Δ²) ile artar, ancak maksimum uyarılma olasılığı (Ω/Ω_eff)² oranında düşer.",
          "Salınım tamamen durur.",
          "Maksimum uyarılma olasılığı hâlâ %100 kalır, yalnızca daha yavaş salınır."
        ],
        "explain": "Rezonans dışı sürmede Bloch vektörü eğik bir eksen etrafında döner, bu yüzden güney kutbuna (|1⟩) tam ulaşamaz."
      },
      {
        "q": "Ramsey deneyinde iki π/2 darbesi arasındaki bekleme süresi τ artırıldıkça saçakların genliği neden azalır?",
        "options": [
          "Kübitin faz eşevreliliği zamanla e^(−τ/T₂*) ile bozulduğu için.",
          "İkinci lazer darbesi enerji kaybettiği için.",
          "Atom vakumdan çıktığı için."
        ],
        "explain": "Ramsey saçak zarfının sönümleme süresi doğrudan kübitin T₂* eşevrelilik süresini ölçer."
      }
    ],
    "en": [
      {
        "q": "In a resonant Rabi oscillation (Δ = 0), which pulse inverts a qubit completely from |0⟩ to |1⟩?",
        "options": [
          "A π pulse (Ω·t = π)",
          "A π/2 pulse (Ω·t = π/2)",
          "A 2π pulse (Ω·t = 2π)"
        ],
        "explain": "Since P(|1⟩) = sin²(Ω·t/2), Ω·t = π gives P(|1⟩) = 1, while 2π brings the qubit back to |0⟩."
      },
      {
        "q": "What happens to a Rabi oscillation when the laser is detuned off resonance (Δ ≠ 0)?",
        "options": [
          "The oscillation speeds up to Ω_eff = √(Ω² + Δ²), while the peak excitation drops to (Ω/Ω_eff)².",
          "Oscillations stop completely.",
          "Peak excitation stays 100%, just slower."
        ],
        "explain": "Detuning tilts the rotation axis on the Bloch sphere away from the equator, preventing full inversion to |1⟩."
      },
      {
        "q": "Why does fringe contrast decay as the wait time τ increases in a Ramsey experiment?",
        "options": [
          "Because phase coherence decays over time as e^(−τ/T₂*).",
          "Because the second laser pulse loses power.",
          "Because the atom leaves the vacuum chamber."
        ],
        "explain": "The decay envelope of Ramsey fringes directly measures the qubit's T₂* coherence time."
      }
    ]
  },
  "qkd": {
    "tr": [
      {
        "q": "BB84'ün eleme (sifting) aşamasında Alice ve Bob açık kanaldan hangi bilgiyi paylaşır?",
        "options": [
          "Yalnızca hangi fotonda hangi bazı (+ ya da ×) kullandıklarını; bu aşamada bit değerlerini paylaşmazlar.",
          "Tüm gizli anahtar bitlerini açıkça paylaşırlar.",
          "Hiçbir klasik haberleşme yapmazlar."
        ],
        "explain": "Bazları karşılaştırarak aynı bazı seçtikleri bitleri saklarlar; dinleme kontrolü için yalnızca küçük bir alt kümenin bitleri açıklanıp atılır."
      },
      {
        "q": "Dinleyici Eve gönderilen her fotonu ölçüp yeniden yollarsa (intercept-resend), Alice ve Bob'un aynı bazda ölçtüğü bitlerde beklenen hata oranı (QBER) kaçtır?",
        "options": [
          "%25",
          "%0",
          "%100"
        ],
        "explain": "Eve %50 olasılıkla yanlış bazı seçer; yanlış bazda durumu bozduğunda Bob %50 olasılıkla yanlış bit okur: 0,5 × 0,5 = %25."
      },
      {
        "q": "BB84 tek başına neden kurumsal internetin tamamında PQC'nin yerini alamaz?",
        "options": [
          "Özel optik donanım/fiber hattı gerektirir ve tek başına kimlik doğrulama sağlamaz (klasik/PQC imzaya hâlâ ihtiyaç duyar).",
          "Çünkü BB84 kuantum bilgisayarlarla kırılabilir.",
          "Çünkü BB84 yalnızca kripto paralar için çalışır."
        ],
        "explain": "PQC mevcut internet protokollerine yazılımla entegre olur; QKD ise yüksek güvenlikli özel nokta-nokta hatlar için tamamlayıcıdır."
      }
    ],
    "en": [
      {
        "q": "What information do Alice and Bob share over the public classical channel during BB84 sifting?",
        "options": [
          "Only which basis (+ or ×) they used for each photon — never the secret bit values themselves.",
          "All secret key bits in plaintext.",
          "They perform no classical communication at all."
        ],
        "explain": "Comparing bases identifies matching positions; only a small random sample of bits is revealed and discarded to estimate QBER."
      },
      {
        "q": "If Eve performs an intercept-resend attack on 100% of photons in BB84, what is the expected QBER on sifted bits?",
        "options": [
          "25%",
          "0%",
          "100%"
        ],
        "explain": "Eve guesses the wrong basis 50% of the time, randomizing the state so Bob gets the wrong bit 50% of those times: 0.5 × 0.5 = 25%."
      },
      {
        "q": "Why cannot QKD alone replace PQC across the general internet?",
        "options": [
          "It requires dedicated optical hardware/fiber links and does not authenticate endpoints on its own (still needing classical or PQC signatures).",
          "Because BB84 is broken by Shor's algorithm.",
          "Because BB84 only works for cryptocurrencies."
        ],
        "explain": "Software-based PQC upgrades existing internet infrastructure, while QKD serves as a niche complementary layer for specialized point-to-point links."
      }
    ]
  }
};
