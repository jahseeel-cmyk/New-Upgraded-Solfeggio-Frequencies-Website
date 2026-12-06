# π–22 — Geometric Resonance Laboratory

Experimental research branch of Project π, December 3, 2026. Dedicated Xmind research map (private archive link omitted).

## Background and v1
The Shin-shaped resemblance of multilayer mirror rays motivated a study of Hebrew geometry and optical interference, not a demonstrated historical encoding. The first prototype rendered 22 glyphs and six words (רפואה, שלום, אור, חיים, אהבה, אמת) as optical apertures. Fraunhofer diffraction is modeled as U=FFT(A), I=|U|². Coherent word diffraction includes pairwise cross terms; incoherent control sums individual intensities. The original shared 24-tone grid f_j=318.310*2^(j/12), j=0..23, used radial and directional intensity to control amplitudes. It therefore produced similar pitches across words. Earlier generated audio and scripts remain in the conversation's downloadable ZIP archives; this directory contains the new reproducible implementation and a record of the earlier methodology.

## v2: shape-specific pitches
Render a fixed 88-pixel em Hebrew font and threshold at 0.5 for a virtual membrane. Four-neighbor discrete negative Laplacian, fixed zero outside the glyph: solve eight smallest eigenvalues. Disconnected components contribute their own modes. Scale f_n = 318.310*sqrt(lambda_n / lambda_Aleph,1). This is a common chosen calibration, not a measured material frequency. Raw bases span approximately 292.679–334.453 Hz across 27 forms; Gimel and Vav have nearly degenerate fundamentals, but their overtone sets differ. Do not force numerical uniqueness. FFT angular sectors and radial annuli modulate the eight oscillators. For audibility, optional contrast mode uses f_base_contrast=318.310*(f_base/318.310)^8 and scales every mode by the same ratio to preserve within-letter modal intervals. Contrast is an artistic data mapping, not a physical eigenfrequency.
Word sonification uses full-word coherent diffraction to modulate successive 2.5-second letter events, including the correct five final glyph forms. It is not Hebrew speech or direct optical-to-acoustic transduction.

## Reproduction
Install numpy, scipy, Pillow with RAQM, and ffmpeg; supply Noto Serif Hebrew Regular externally. Font SHA-256 in reference run: 789b7e7e3ff4d95a5e105872a385db12c50c08b60ad5b773d25a3bec86621abf.
```sh
python research/pi22_photonic_sonification/resonance.py generated/pi22 /path/to/NotoSerifHebrew-Regular.ttf
```
Generates raw and contrast MP3s for 27 forms and six words, alphabet and mother-letter sequences, and JSON registry with all eigenvalues, frequencies, component counts and provenance. No binary audio or fonts are committed. The script was run in the conversation environment; cross-platform CI, convergence, physical validation and listening tests remain pending.

## Next validation
Test multiple grid resolutions and fonts, translational invariance, eigenpair residuals, Parseval conservation, matched ordinary shapes and other alphabets, blind loudness-matched discrimination and raw-vs-contrast audio. Investigate physical masks and measured diffraction separately. Accessibility, scientific education and exploratory relaxation soundscapes are plausible research directions. No evidence supports unique intrinsic Hebrew frequencies or healing efficacy; not a treatment. Genesis Triad remains unchanged. Publication and licensing follow the parent project's release gates.
