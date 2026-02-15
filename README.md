# Saige Premium Ad

A high-quality 27-second promotional video for Saige AI Student Companion, built with [Remotion](https://www.remotion.dev/).

## Features

- 🎬 Cinematic camera movements with Apple-style bezier easing
- ✨ Glassmorphism UI elements and smooth animations
- 📱 5-scene narrative structure
- 🎨 Premium emerald green theme
- ⚡ 60fps at 1920x1080 resolution

## Scenes

1. **Hook** (3s) - Interactive question with typing animation
2. **Conversation** (5s) - Pill-bubble conversation flow
3. **Gap/Solution** (5s) - Node graph visualization revealing Saige's connectivity
4. **Benefits** (8s) - Three rotating benefits with app screenshots
5. **CTA** (6s) - Call-to-action with brand reveal

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/saige-premium-ad.git
cd saige-premium-ad

# Install dependencies
npm install

# Start the Remotion Studio
npm run dev
```

The Remotion Studio will open in your browser at `http://localhost:3000`.

### Build

```bash
# Render the video
npx remotion render PremiumSaigeAd out/video.mp4
```

## Project Structure

```
saige-premium-ad/
├── src/
│   ├── PremiumSaigeAd.tsx    # Main composition with Scenes 1-3
│   ├── Scene4-Benefits.tsx   # Benefits scene with screenshots
│   ├── Scene5-CTA.tsx        # Call-to-action scene
│   ├── Root.tsx              # Remotion root component
│   ├── index.ts              # Entry point
│   └── index.css             # Global styles
├── public/
│   └── saige/
│       ├── dashboard.png      # App screenshot
│       └── knowledge-graph.png # Graph visualization
└── package.json
```

## Customization

### Video Configuration

Edit the `VIDEO_CONFIG` in `src/PremiumSaigeAd.tsx`:

```typescript
export const VIDEO_CONFIG = {
  fps: 60,
  width: 1920,
  height: 1080,
  durationInFrames: 1620, // 27 seconds @ 60fps
};
```

### Theme Colors

Update the `THEME` constant in each scene file:

```typescript
const THEME = {
  emerald: '#10b981',
  emeraldLight: '#34d399',
  emeraldDark: '#059669',
  text: '#f4f4f5',
  textMuted: '#9ca3af',
  bg: '#0a0f0d',
};
```

## Technologies

- [Remotion](https://www.remotion.dev/) - Video framework
- [React](https://react.dev/) - UI framework
- [TypeScript](https://www.typescriptlang.org/) - Type safety
- [Lucide React](https://lucide.dev/) - Icon library

## License

MIT

## Credits

Built with Remotion best practices for optimal performance and maintainability.
