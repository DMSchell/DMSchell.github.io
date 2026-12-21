# Higgsfield prompts

The page already has slots for these. Each image stays hidden until a file with the exact name is in `img/`, so the page looks finished with or without them.

Palette to match: warm paper background `#f6f3ec`, near-black ink `#1d1a16`, one red-orange accent `#b8390f`. No text, logos or watermarks in any image.

## 1. `img/bench.jpg`: the band above the Research section

Size **2520 × 1080 (21:9)**, photographic. Use a still image model, then export as a JPG at about 80% quality, under 400 KB.

> Wide cinematic photograph of a tabletop optics bench in a quiet university lab at night. A matte black breadboard with a regular grid of threaded holes runs across the frame. A few anodized black lens mounts and kinematic mirror mounts on steel posts are spaced along it. A single thin red-orange laser beam (#c2410c), made visible by faint haze, enters from the left, reflects off a small mirror, and ends in a tiny dielectric sample held in a clamp at the right third of the frame. Soft warm overhead light, deep shadows, shallow depth of field, 35mm lens at bench height, slight film grain. The left half of the frame is calm and dark. No people, no text, no screens, no glowing sci-fi effects, no neon, no purple or blue light.

Avoid: holograms, circuit lines, floating particles, lens flares, colored smoke, anything that reads as a stock "technology" image.

## 2. `og.jpg`: the preview card when the link is shared

Size **1200 × 630**. Crop it from `bench.jpg` (the clamp and beam end), or generate it with the same prompt at 1.91:1. Put no text in the image; the link preview supplies the title.

## 3. Project shots: `icontrol.jpg`, `signify.jpg`, `foreground.jpg`

Size **1200 × 900 (4:3)**. **Use real screenshots or frames from your demo videos, not generated images.** These sit next to real projects, so a generated picture would show something you didn't build. Good frames to grab:

- **IControl:** the calibration screen, or the cursor following your gaze (from the Shorts demo)
- **Signify:** the camera feed with hand landmarks and the translated text
- **Foreground:** the 3D storefront model with the fixtures laid out
