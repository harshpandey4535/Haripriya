# Haripriya PEB film: review branch, NOT production-ready

Adds one independent hp-motion section immediately after the existing homepage hero. No original HTML sections, styles, navigation, CMS, Supabase configuration or dashboard code is altered.

Required rendered assets in hp-motion/media/:
- haripriya-peb-desktop.mp4 (1920x1080, 24fps, 6s, H.264 GOP4)
- haripriya-peb-mobile.mp4 (720x1280, 24fps, 6s, same sequence)
- haripriya-peb-desktop-poster.webp
- haripriya-peb-mobile-poster.webp
- haripriya-peb-desktop-matte.png
- haripriya-peb-mobile-matte.png

The build deliberately FAILS without these media files. Do not merge into main or publish before uploading and validating the review media. The rendering is currently an original clean engineering CGI concept, not fully photoreal final commercial footage.

Implementation: build.mjs calls hp-motion/inject.mjs after the original site is built. Scrubbing A=2.4, lettering B=1.0, track height 4.4 viewports. Native paused MP4 seek; opacity matte overlays lettering behind the building. Supports reduced motion, media failure static fallback, and ?rec=1 helper window.__recTime(video,seconds).

Before release: review 3D realism and precision, check desktop/mobile output and matte alignment, run all original site tests and live CMS smoke tests, then validate new deployment.
