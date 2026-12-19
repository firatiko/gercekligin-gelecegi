#!/usr/bin/env bash
# Depo GitHub'a yüklendikten sonra etiketleri ve "good first issue" görevlerini bir kez açar.
# Gereken: GitHub CLI (gh) ve `gh auth login`.
# Kullanım:  bash scripts/ilk-gorevleri-ac.sh
set -euo pipefail
REPO="firatiko/gercekligin-gelecegi"

label() { gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force; }
label "good first issue" 7057ff "Yeni katkıcılar için uygun · Good for newcomers"
label "help wanted"      008672 "Yardım aranıyor · Extra attention is needed"
label "içerik"           1d76db "Ders metni ya da bilimsel iddia · Lesson text or scientific claim"
label "hata"             d73a4a "Laboratuvar ya da site hatası · Lab or site bug"
label "öneri"            a2eeef "Yeni fikir · Suggestion"
label "erişilebilirlik"  5319e7 "Erişilebilirlik · Accessibility"
label "laboratuvar"      0e8a16 "Etkileşimli laboratuvarlar · Interactive labs"

issue() { gh issue create --repo "$REPO" --title "$1" --label "$2" --body-file -; }

issue "Laboratuvar: OpenQASM 3 dışa aktarımı · Lab: export circuits as OpenQASM 3" "good first issue,laboratuvar" <<'EOF'
**TR:** Laboratuvar, kurulan devreyi bugün Qiskit Python koduna çeviriyor (`toQiskit`). Aynı devreyi OpenQASM 3 olarak da dışa aktaralım.

**EN:** The circuit lab already converts the user's circuit to Qiskit Python code (`toQiskit` in `src/lib/circuit.ts`). Add an OpenQASM 3 export next to it.

**Task**
- Add `toQasm3(c: Circuit): string` to `src/lib/circuit.ts` (gates: H, X, Y, Z, S, T, RX, RY, RZ, CX, CZ, SWAP; include `stdgates.inc`).
- Add a "Copy OpenQASM 3" button in `src/components/labs/CircuitLab.astro`, with TR/EN labels in `src/lib/labtext.ts`.
- Keep Qiskit's qubit order note (q0 is the rightmost bit in results).

**Done when**
- Unit tests in `tests/circuit.test.ts` cover every gate type.
- (Bonus) A fixture in `tests/fixtures/make_fixtures.py` loads the exported text with `qiskit.qasm3.loads` and compares the state vector.
EOF

issue "Renk körlüğüne uygun faz renkleri · Colour-blind-friendly phase colours" "good first issue,erişilebilirlik" <<'EOF'
**TR:** Genliklerin fazı renk tonuyla gösteriliyor. Bu döngüsel renk çarkı, kırmızı-yeşil renk körlüğü olan kullanıcılar için ayırt edilmesi zor.

**EN:** Amplitude phases are shown as a hue (`phaseHue` in `src/lib/bloch-canvas.ts`). This rainbow colour wheel is hard to read with red-green colour blindness.

**Task**
- Replace the hue wheel with a perceptually uniform, colour-blind-friendly cyclic palette (or add a site-wide toggle).
- Users: `src/lib/charts.ts`, `QFTLab.astro`, `InterferenceLab.astro`, `EntanglementLab.astro`, `src/scripts/hardware-sim.js`.
- Phase 0 and phase π must stay clearly different.

**Done when**
- Before/after screenshots (normal vision + a deuteranopia simulation, e.g. Chrome DevTools → Rendering → Emulate vision deficiencies) are in the PR.
EOF

issue "QEC laboratuvarı: klavye ile kullanım · QEC lab: keyboard access" "good first issue,erişilebilirlik,laboratuvar" <<'EOF'
**TR:** Yüzey kodu ızgarasındaki veri kübitlerine yalnızca fareyle tıklanabiliyor.

**EN:** In the surface-code grid (`src/components/labs/QECLab.astro`), data qubits are SVG `<g data-sq>` elements that only respond to mouse clicks.

**Task**
- Make each data qubit focusable (`tabindex="0"`, `role="button"`, an `aria-label` such as "Data qubit 4, X error").
- Enter and Space apply the selected error, like a click.
- Show a visible focus ring; announce the syndrome message with `aria-live="polite"`.

**Done when**
- The whole lab can be used with the keyboard only; tested in Chrome and Firefox.
EOF

issue "Terimler sözlüğü sayfası (TR/EN) · Glossary page (TR/EN)" "good first issue,içerik" <<'EOF'
**TR:** Derslerde geçen terimler (kübit, süperpozisyon, eşevrelilik, sendrom, QBER...) için iki dilli bir sözlük sayfası.

**EN:** A bilingual glossary of the terms used in the lessons (qubit, superposition, coherence, syndrome, QBER, ...).

**Task**
- New pages `src/pages/sozluk.mdx` and `src/pages/en/glossary.mdx`; add the pair to `ROUTES` in `src/lib/i18n.ts`.
- About 30 terms, each with a one or two sentence definition and a link to the lesson where it is explained.
- Use exactly the same Turkish terms as the lessons.

**Done when**
- `npm test` passes (the tests check that both language versions exist).
EOF

issue "BB84 simülatörü: kanal gürültüsü · BB84 simulator: channel noise" "good first issue,laboratuvar" <<'EOF'
**TR:** Simülatör bugün yalnızca dinleyiciden (Eve) gelen hatayı gösteriyor. Gerçek fiber hatlarında dinleyici olmasa da bir taban hata oranı var.

**EN:** The BB84 simulator (`src/lib/qkd.ts`, `src/components/labs/BB84Lab.astro`) shows only the errors caused by Eve. Real links have a baseline error rate even without an eavesdropper.

**Task**
- Add a `channelError` parameter (probability that the channel flips a bit) to `simulateBB84` and a slider to the lab (TR/EN labels).
- Explain in the lesson's simplification box that Alice and Bob cannot tell channel noise from eavesdropping: every error counts towards the 11 % limit.

**Done when**
- A test in `tests/stage3.test.ts` checks that with Eve fraction f and channel error e the QBER approaches q + e − 2qe, where q = f/4.
EOF

issue "Dersler için yazdırma stili · Print stylesheet for lessons" "good first issue" <<'EOF'
**TR:** Öğretmenler dersleri çıktı alıp sınıfta kullanmak isteyebilir. Şu an sayfalar koyu temayla ve menülerle yazdırılıyor.

**EN:** Teachers may want to print lessons for class. Today pages print with the dark theme, the header and the footer.

**Task**
- Add `@media print` rules to `src/styles/global.css`: white background, dark text, no header/footer/navigation.
- Replace interactive labs with a short note and the page address ("Interactive lab: <URL>").
- Print the URLs of the links in the Sources list after the link text.

**Done when**
- The print preview of a lesson (e.g. `temeller/kubit/`) in Chrome is readable on A4; screenshot in the PR.
EOF

echo "Etiketler ve ilk görevler açıldı: https://github.com/$REPO/issues"
