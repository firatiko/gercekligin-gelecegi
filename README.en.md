# The Future of Reality: Quantum

**Step inside a quantum computer: from lasers to algorithms.**

[![Test and deploy](https://github.com/firatiko/gercekligin-gelecegi/actions/workflows/deploy.yml/badge.svg)](https://github.com/firatiko/gercekligin-gelecegi/actions/workflows/deploy.yml)
[![Site](https://img.shields.io/badge/site-live-35e8ff)](https://firatiko.github.io/gercekligin-gelecegi/en/)
[![Qiskit](https://img.shields.io/badge/Qiskit%202.x-reference%20tested-6929C4)](tests/fixtures)
[![Code: MIT](https://img.shields.io/badge/code-MIT-blue)](LICENSE)
[![Content: CC BY 4.0](https://img.shields.io/badge/content-CC%20BY%204.0-lightgrey)](LICENSE-CONTENT.md)

🇹🇷 **[Türkçe README](README.md)**

An open-source, **bilingual (Turkish/English)** platform with references for learning what happens inside quantum computers, by reading and by simulation. It brings together lessons, interactive labs, a 3D simulation of trapped-ion and neutral-atom hardware, and Qiskit notebooks. The simulation engines are compared automatically with Qiskit and Qiskit Aer reference results on every change. The site also works fully offline.

**Live site:** https://firatiko.github.io/gercekligin-gelecegi/en/

<p align="center">
  <img src="docs/img/notr-atom-3d.gif" alt="3D simulation of a neutral-atom quantum computer: 20 atoms in optical tweezers, Rydberg gates, atom loss and refilling from a reservoir" width="720">
  <br><sub>Neutral-atom processor: 20 qubits in optical tweezers, parallel Rydberg gates, atom loss and refilling from a reservoir.</sub>
</p>

> Status: **Phase 3 · preview.** The content has not yet been reviewed by a scientific advisor. See [REVIEW.md](REVIEW.md) (in Turkish) for the list of claims and sources; review by a physicist is the contribution we need most.

## What is inside?

| Section | Content |
|---|---|
| **Fundamentals** (4 lessons) | The qubit and the Bloch sphere, measurement, interference, entanglement |
| **Algorithms** (6 lessons) | Deutsch–Jozsa, Grover, QFT, phase estimation and Shor, VQE and QAOA, quantum error correction (repetition code, d=3 surface code, threshold curve) |
| **Lab** | Build 1–5 qubit circuits, watch the state live, export Qiskit code, run it on the 3D hardware |
| **Noise lab** | Density matrices; T₁, T₂, depolarizing and readout errors; Bloch vector, purity, fidelity |
| **Hardware and 3D simulation** | Trapped-ion and neutral-atom platforms, a referenced comparison of five platforms, a 3D simulation with 6 scenarios |
| **Laser control** | Rabi oscillation, detuning, Ramsey interference |
| **Quantum and crypto** | Shor demo, the risk to Bitcoin signatures, post-quantum cryptography, a Mosca calculator for organisations, a BB84 quantum key distribution simulator |
| **Explore · From brain to tryptophan** | A 3D journey through scale from 15 cm to 1 nm (brain, cortex, neuron, axon, microtubule, tubulin dimer) and a superradiance lab for the tryptophan networks of microtubules (Lehmberg–Dicke model). It tests popular "quantum brain" claims with real calculations; a single HTML file that works offline |
| **Qiskit notebooks** (14 × 2 languages) | Colab-ready notebooks for every lesson except the hardware introduction, published with their outputs |

Every lesson ends with a 3-question concept check, a list of sources and a box that states what the simulation simplifies.

<table>
  <tr>
    <td width="50%"><img src="docs/img/iyon-3d.jpg" alt="Trapped-ion 3D simulation: a laser applies a Hadamard gate to ion q0"></td>
    <td width="50%"><img src="docs/img/gurultu-lab.jpg" alt="Noise lab: Bell state, Bloch vectors, measurement probabilities and the density matrix"></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/img/yuzey-kodu.jpg" alt="d=3 rotated surface code: an X error on d4 triggers two Z syndromes"></td>
  </tr>
</table>

## How is accuracy ensured?

1. **One engine:** all labs and the 3D simulation use the same state-vector engine (`src/lib/quantum.ts`).
2. **Qiskit comparison:** `tests/fixtures/make_fixtures.py` runs named circuits, 30 random circuits, every lab gate, and the Deutsch–Jozsa, Grover, QFT, phase estimation, VQE, QAOA and Shor period-finding circuits in Qiskit 2.6.
3. **Phase 3 labs:** `tests/fixtures/make_stage3_fixtures.py` computes the noise lab's 12 test circuits with Qiskit `DensityMatrix` and Aer's `thermal_relaxation_error` / `depolarizing_error` channels, the surface code's stabilizers and the minimum-weight corrections for all 16 syndromes with Qiskit `Pauli` algebra (the code distance, 3, is found by brute force over 4⁹ Paulis), and the Rabi and Ramsey formulas with numerical time evolution.
4. `npm test` checks that the site's TypeScript code matches these references to 10⁻⁹. Numerical claims in the lessons, the bilingual page structure and the lesson chain are tested too: more than 180 automated tests in total.
5. **Notebooks:** `npm run notebooks` runs every notebook end to end; GitHub Actions repeats this on every push.
6. **Sources** are listed at the end of every lesson; **simplifications** are stated in a separate box on every page.
7. **Human review:** [REVIEW.md](REVIEW.md) lists the claims a physicist should confirm.

The tests show that the simulation code computes correctly; the scientific accuracy of the lesson texts rests on human review.

## How was it made?

The project was developed by Fırat Koçyiğit together with Claude, Anthropic's AI model. The idea, the scope, the audience and the decisions about what to keep at every stage are Fırat's; Claude wrote most of the code, the lesson texts and the Qiskit notebooks. Content prepared with AI can contain mistakes too. That is why the simulations are checked against Qiskit by automated tests, and the lesson texts are awaiting review by a physicist ([REVIEW.md](REVIEW.md)). The project maintainer is responsible for corrections and maintenance.

## Quick start

Requirements: Node.js 22+; Python 3.10+ to regenerate the Qiskit references and the notebooks.

```bash
npm ci
npm run dev            # http://localhost:4321
npm test               # all tests
npm run build          # static site in dist/
npm run build:offline  # offline version in offline/ (open BASLAT.html)
npm run kesif          # rebuild the Explore module from labs/ into public/kesif/
```

```bash
pip install "qiskit>=2.0" qiskit-aer numpy scipy matplotlib nbformat nbconvert ipykernel
npm run fixtures     # Qiskit and Qiskit Aer references
npm run notebooks    # build, run and publish the notebooks
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for error reports, scientific review, translation, accessibility and code. Issues labelled `good first issue` are a good place to start. Everyone is expected to follow the [Code of Conduct](CODE_OF_CONDUCT.md).

## Citation

Use **Cite this repository** on GitHub or [CITATION.cff](CITATION.cff).

## Licence

Code (including the notebooks' code cells): [MIT](LICENSE). Lesson texts, notebook explanations and images: [CC BY 4.0](LICENSE-CONTENT.md).
