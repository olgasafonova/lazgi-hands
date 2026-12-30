# Lazgi Hands

Interactive visualization of Khorezm Lazgi dance hand movements with real-time tracking, visual effects, and generative music.

## The Concept

An algorithm teaches dance from the land where algorithms were born.

Muhammad ibn Musa al-Khwarizmi (c. 780-850 CE) was born in Khorezm, an ancient civilization in what is now Uzbekistan. His Latinized name gave us the word "algorithm." This project uses algorithms to visualize and teach Lazgi, the traditional dance of his homeland.

## Features

- **Watch mode** - A Lazgi performance to learn from
- **Perform mode** - Your camera drives an ikat canvas: motifs fall from your fingertips
- **Hand and arm tracking** via MediaPipe, running in your browser, in a background thread
- **Music** - Gulsanam Mamazoitova's Lazgi over a low drone
- **Phones, tablets and desktops** - The camera starts only when you press Perform. Phones also wait until then to download the tracking models

Live: https://olgasafonova.github.io/lazgi-hands/

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173/lazgi-hands/. Perform mode needs a camera.

| Command | What it does |
|---------|--------------|
| `npm test` | Unit tests |
| `npm run build` | Production build in `dist/` |
| `npm run preview` | Serve the production build |

## Controls

| Key | Action |
|-----|--------|
| `1` or `L` | Watch |
| `2` or `P` | Perform |
| `Space` | Switch between the two |
| `S` | Toggle sound (heard in Perform) |

Add `?record` to the address to show the camera over the splash screen while screen recording.

## Tech Stack

- **MediaPipe Tasks Vision** - Hand and pose landmarks, in a web worker
- **p5.js** - The ikat visuals
- **Web Audio** - Drone
- **Vite** - Development server and build

## Project Structure

```
lazgi-hands/
├── index.html
├── src/
│   ├── main.js         # Wires the modules together
│   ├── modes.js        # Watch and Perform: what starts and stops
│   ├── tracking/       # Camera, MediaPipe, results
│   ├── visuals/        # Canvas stage, ikat motifs, hand skeleton
│   ├── audio/          # Music and drone
│   ├── ui/             # Splash, dialog, shortcuts, page state
│   ├── styles/
│   └── assets/         # Al-Khwarizmi portrait
├── tests/
├── public/assets/      # Published with the site: videos and the hand and arm models
├── media/              # Source video and audio, not published
├── design/             # Ikat studies, portraits, pose frames, not published
└── docs/
```

### Preparing video

The published files are made from `media/video/`:

```bash
IN=media/video OUT=public/assets/video
ffmpeg -i $IN/lazgi-learn.mp4 -c:v libx264 -crf 27 -pix_fmt yuv420p -c:a copy -movflags +faststart $OUT/lazgi-learn-720p.mp4
ffmpeg -i $IN/lazgi-learn.mp4 -vf scale=854:480 -c:v libx264 -profile:v main -crf 28 -pix_fmt yuv420p -c:a copy -movflags +faststart $OUT/lazgi-learn-480p.mp4
ffmpeg -i $IN/gulsanam-perform.mp4 -vn -c:a copy -movflags +faststart $OUT/gulsanam-music.mp4
```

## Lazgi Movement Vocabulary

The dance follows a sequential awakening:

1. Static pose - arm raised toward the Sun
2. Fingers - first to tremble
3. Wrists - rapid vibration (the word "lazgi" means "tremble")
4. Arms, shoulders, neck, torso, legs

Key characteristics:
- Wrist trembling like flames or sunshine rays
- "Broken" angular poses (characteristic of Khorezm)
- Finger flutter and snapping

## Visual Style

Colors from Uzbek Ikat textiles (Atlas/Adras):
- Indigo, crimson, gold, turquoise, purple, green
- Blurred edges mimicking the resist-dye technique

## Roadmap

- [ ] Extract real hand positions from reference videos
- [ ] Add more templates for complete movement vocabulary
- [ ] Compare the dancer's hands with template positions
- [ ] Let hand movement shape the music
- [ ] Add tutorial flow with progression

## References

- [Voices on Central Asia - Lazgi](https://voicesoncentralasia.org/khorezm-lazgi-the-sunniest-dance-on-earth/)
- [UNESCO - Khorezm Dance Lazgi](http://ich.uz/en/ich-of-uzbekistan/elements-under-consideration/507-khoresm-dances-consideration)
- [Alesouk - Uzbek Ikat Textiles](https://alesouk.com/the-most-beautiful-textiles-in-the-world-are-uzbek-ikat-and-suzani-glossary-of-uzbek-fabrics/)

## License

MIT
