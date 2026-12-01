# Music demo — 2026-11-30

Run `python3 serve.py --slider`, then open http://127.0.0.1:8000/.

- Compact bottom-right control panel (82% scale), opened on click.
- Three vertical sliders with parallel visual explanations; Year above and Day below Lookback.
- Intervention level 2 shows persistent play indicators on upcoming selectable tracks; level 3 is read-only.
- Master mode is the default: individual sliders display results but cannot be adjusted directly.
- Master and Try Another return to Master mode.
- Connect USB and Manual demo use fixed labels and selected colors. No USB status text.
- Selecting USB disables and deselects Manual demo. Disconnecting restores its availability.
- Manual demo explicitly enables individual slider input while USB is off.
- USB remains local-only; Wi-Fi is not implemented.
- Includes previously saved playback and delayed control-change behavior.

Validation: browser checks of layout, intervention indicators, manual unlock, USB lock, and Try Another while locked. Hardware was not connected during the latest UI checks.
