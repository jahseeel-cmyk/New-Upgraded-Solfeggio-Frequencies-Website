# Project π — Inverse Harmonic Design v0.1
2026-12-05 | Research prototype, not a validated physical or medical technology.

## Start
Open `index.html` after extracting the entire ZIP. It runs offline; use the ranking table to select a candidate and play its matched MP3s. `atlas.csv` and `atlas.json` contain theoretical features for all nine families. The `simulation_example.csv` file is fabricated for testing only; it is not experimental evidence. `measurement_template.csv` is blank for measured transfer data. The tool does not collect or transmit data.

## Mathematical model
R=34150/31831; f=(a,aR,a(1+R)); difference=a(R-1); recurrence=31831/a; wavelength=343/a meters; scaled cubit=.618728*318.31/a meters; YESH detuning=.011437*a/318.31. Treating rounded Genesis decimals as exact is intentional. Air speed 343 m/s is nominal. The cubit is a working length reference, not proof of a resonance.

Search minimizes average squared natural-log relative error for selected positive target values. In unrestricted geometry-only mode, the geometric mean of individually ideal anchors is the exact optimum. Optional measured-objective penalties: gain=-aggregate gain dB/20; phase=(wrapped closure phase error/180)^2; balance=(gain spread dB/20)^2. Weight defaults to 1; this is an adjustable design preference, not a physical law. Gain is relative response, not energy efficiency. Aggregate gain uses equal input tone power. Only complete three-tone response sets qualify for measured objectives. No extrapolation. Phase closure errors are for zero-closure-phase input, not bicoherence magnitude. Fixed phase offset still has deterministic phase coupling. One microphone point and one apparatus state per response CSV.

## Audio
Nine original 200 s mono 48 kHz Genesis MP3 tracks copied from the prior Solfeggio library, nine new matched 90-degree closure-phase-offset controls. Same per-tone amplitude (0.1*sqrt(2/3)), one-second cosine fades, 128 kbps MP3. For scientific phase measurements use generated WAV, not compressed audio. `python build_library.py --anchor 528 --wav-only --out wav` (requires NumPy). MP3 generation also needs ffmpeg. Custom anchor supported. Listen quietly; never increase level to force inaudible response.

## CLI
`python pi_inverse.py --difference 40`
`python pi_inverse.py --difference 40 --wavelength .65`
`python pi_inverse.py --response simulation_example.csv --objective gain`
`python pi_inverse.py --response measurement_template.csv --objective phase`
The blank template produces no measured candidates. Python uses standard library for ranking. HTML and Python implement the same objective formulas.

## Measurement procedure
1. Generate lossless WAV files. Use a measurement mic and synchronous reference/recorded channels; fixed mic position, gain, routing and room conditions. Measure the complex transfer response at each of the 27 exact frequencies (stepped tones or an appropriate sweep). Gain in dB must use the same reference and calibration; phase in degrees relative to input. An unsynchronized phone spectrum app is not sufficient for phase. Use calibrated SPL if comparing acoustic pressure. Disable auto gain/EQ where possible.
2. Fill one CSV for each condition: monitors only; monitors plus headphones; complete assembly; and matched inert-object control if possible. Shared stereo routing is one effective input; independent routing needs a future multi-input model. Repeat at least three times, randomize order and maintain fixed safe volume. Save raw captures and individual repeat CSVs; the current ranker expects one complete measurement per tone, not repeat statistics.
3. Use the measured objective to rank candidates. Hold out independent recordings to validate the ranking; use separate phase-offset controls. Look for distortion outside input tones and compare to baseline. Linear superposition does not create extra spectral lines. A detected effect is not proof of an exotic field or health benefit.

## References
Farina, Simultaneous Measurement of Impulse Response and Distortion with a Swept-Sine Technique, AES 2000: https://aes.org/publications/elibrary/elibrary-page/?id=10211
Solution Strategies for Linear Inverse Problems in Spatial Audio Signal Processing (2017): https://www.mdpi.com/2076-3417/7/6/582

## Limitations / next steps
Finite nine-anchor measured search; no real apparatus measurements yet, no uncertainty fitting, no health claims, no independent source separation, no inverse filter compensation. Proposed 81 configurations are not implemented. No external repository publishing or syncing performed.