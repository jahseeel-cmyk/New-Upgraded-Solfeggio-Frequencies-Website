# Arbor Lucis — Gates XII–XIV public companion

December 6, 2026. These are summaries of the documented private research records, not releases of all original data or code. All results are calculated or simulated; no measured hardware validation.

<a id="gate-12"></a>
## 12. π–Intelligentia Lucis

**Reference-aware inference — Calculated / simulated**

Unknown echo association and shared timing bias. Across 800 synthetic environments, independent reference calibration achieved 438 correct accepts and withheld 362; without correction, 76 incorrect drift reconstructions were accepted. Diagnostics are heuristic, not calibrated probabilities.

Model: zᵢⱼ=||qⱼ−rᵢ||+b+εᵢⱼ.

Provenance: `docs/PI_INTELLIGENTIA_LUCIS_2026-12-06.md` (original research repository may require access).

<a id="gate-13"></a>
## 13. π–Concordia Lucis

**Collective reliability — Calculated / simulated**

Five references, majority consensus and an independent anchor. Across 1500 designed synthetic environments, guarded consensus gave 583 correct accepts, 144 false accepts and 773 withheld. Shared systematic errors defeated every reference; agreement alone is not proof.

Model: bᵢ=b+εᵢ+δᵢ; consensus span ≤12 mm; anchor agreement ≤9 mm.

Provenance: `docs/PI_CONCORDIA_LUCIS_2026-12-06.md` (original research repository may require access).

<a id="gate-14"></a>
## 14. π–Veritas Lucis

**Heterogeneous verification — Calculated / simulated**

Combines simulated ranges and bearings. A fresh 100-case common-reference-fault design test at 45 cm radius improved from 13 to 99 correct accepts when angular noise SD changed from 0.3° to 0.03°. Three false accepts across the design sweep; angular calibration faults and physical validation remain open.

Model: L=||q−r||+b+ε; θ=atan2(qᵧ−rᵧ,qₓ−rₓ)+η.

Provenance: `docs/PI_VERITAS_LUCIS_2026-12-06.md` (original research repository may require access).
