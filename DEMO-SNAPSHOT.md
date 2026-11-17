# Teacher demo — 2026-11-17

Saved after the classroom experience, before further Master Slider exploration.

Run locally on macOS with `python3 serve.py --slider`, then open http://127.0.0.1:8000/.
Connect the Metro ESP32-S3 via USB and choose Controls → ··· → Connect USB.
Close Arduino Serial Monitor while using the bridge. Firmware source is in `firmware/slider_test/`.
The USB bridge is local; GitHub Pages alone cannot read the physical slider.

Master range: 70–300. Lookback has five levels (20 points each); Intervention and Filtering have four (25 points each). Filtering at maximum retains no alternatives.
Dragging keeps the current song playing; a changed Lookback is committed after one second without accepted movement.
Try Another prefers three changed controls, requires at least two, and changes any control that stayed fixed on the preceding attempt. It prefers ±5 points, widening to the closest feasible total when needed. Endpoints remain fixed.
Spotify playback explicitly selects the track URI and waits for player confirmation.

Validation: JavaScript syntax, playback request ordering and URI matching; 6,870 randomized Try Another transitions; delayed playback commit; Safari local playback checks.
