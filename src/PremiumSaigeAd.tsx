import React from 'react';
import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig, interpolate, Easing, random } from 'remotion';
import { Upload, BookOpen, Brain, X } from 'lucide-react';
import { NodeGraph } from './components/shared/NodeGraph';
import { NodeData } from './components/shared/types';
import { Scene4Benefits } from './Scene4-Benefits';
import { Scene5CTA } from './Scene5-CTA';

export const VIDEO_CONFIG = {
	fps: 60,
	width: 1920,
	height: 1080,
	durationInFrames: 1620, // 27 seconds @ 60fps (3s + 5s + 5s + 8s + 6s)
} as const;

const THEME = {
	emerald: '#10b981',
	emeraldLight: '#34d399',
	emeraldDark: '#059669',
	text: '#f4f4f5',
	textMuted: '#9ca3af',
	red: '#dc2626',
	bg: '#0a0f0d',
};

// Apple-style bezier for premium camera moves
const APPLE_BEZIER = Easing.bezier(0.25, 0.1, 0.25, 1.0);

// ─── SHARED BACKGROUND LAYER (OPTIMIZED) ────────────────────────────────────
const BackgroundLayer: React.FC = () => {
	const frame = useCurrentFrame();

	// Simplified - only 2 gradient blobs (static positions for performance)
	const blob1X = 20;
	const blob1Y = 20;
	const blob2X = 75;
	const blob2Y = 75;

	return (
		<>
			{/* Simplified gradient blobs - static */}
			<div
				style={{
					position: 'absolute',
					top: `${blob1Y}%`,
					left: `${blob1X}%`,
					width: '700px',
					height: '700px',
					borderRadius: '50%',
					background: 'radial-gradient(circle, rgba(16, 185, 129, 0.2) 0%, transparent 70%)',
					filter: 'blur(100px)',
					willChange: 'transform',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: `${blob2Y}%`,
					left: `${blob2X}%`,
					width: '700px',
					height: '700px',
					borderRadius: '50%',
					background: 'radial-gradient(circle, rgba(52, 211, 153, 0.15) 0%, transparent 70%)',
					filter: 'blur(100px)',
					willChange: 'transform',
				}}
			/>

			{/* Simplified static grid - no animation */}
			<svg
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					opacity: 0.3,
				}}
			>
				<defs>
					<pattern
						id="grid"
						x="0"
						y="0"
						width="100"
						height="100"
						patternUnits="userSpaceOnUse"
					>
						<line x1="0" y1="0" x2="0" y2="100" stroke="#10b981" strokeWidth="0.5" opacity="0.2" />
						<line x1="0" y1="0" x2="100" y2="0" stroke="#10b981" strokeWidth="0.5" opacity="0.2" />
					</pattern>
				</defs>
				<rect width="100%" height="100%" fill="url(#grid)" />
			</svg>
		</>
	);
};

// Scene timings (4 scenes total)
const HOOK_FRAMES = 180; // 3s - Question with orb typing
const PAIN_FRAMES = 300; // 5s - Bubble conversation
const GAP_FRAMES = 300; // 5s - Node graph reveal
const BENEFITS_FRAMES = 480; // 8s - 3 benefits (more time between sentences)
const CTA_FRAMES = 360; // 6s - CTA with SAIGE trace

// ─── SCENE 1: HOOK - Cinematic Pill Formation ────────────────
const Scene1Hook: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const HOOK_TEXT = 'Feeling lazy and unproductive?';

	// Stage timings (optimized to 3 seconds total)
	const STAGE1_END = 34; // Circle appears and zooms (0-0.57s)
	const STAGE2_END = 60; // Expands to pill (0.57-1s)
	const STAGE3_END = 120; // Text types (1-2s)
	const STAGE4_END = 180; // Orb flies in (2-3s)

	// ─── STAGE 1: Circle spawn (0-45f) - FASTER ─────
	const circleSpawn = spring({
		frame,
		fps,
		config: { damping: 200 }, // Smooth entrance
	});
	const circleScale = interpolate(circleSpawn, [0, 1], [0.3, 1]);
	const circleOpacity = interpolate(circleSpawn, [0, 1], [0, 1]);

	// ─── STAGE 2: Expand to pill (45-90f) - FASTER ─────
	const expandProgress = spring({
		frame: frame - STAGE1_END,
		fps,
		config: { damping: 200 },
	});

	// Pill dimensions - dynamic width based on text
	const textWidth = HOOK_TEXT.length * 20; // Approximate character width
	const pillPadding = 140; // Left padding + right padding for orb
	const targetPillWidth = textWidth + pillPadding;

	const pillWidth = interpolate(expandProgress, [0, 1], [120, targetPillWidth], { extrapolateRight: 'clamp' });
	const pillHeight = 80;
	const borderRadius = interpolate(expandProgress, [0, 1], [60, 40], { extrapolateRight: 'clamp' });

	// ─── STAGE 3: Text typing (90-210f) - SAME TYPING SPEED ─────
	const typeProgress = interpolate(frame, [STAGE2_END + 20, STAGE3_END - 20], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const charsShown = Math.round(typeProgress * HOOK_TEXT.length);
	const typedText = HOOK_TEXT.slice(0, charsShown);

	// Blinking cursor
	const cursorBlink = Math.floor(frame / 20) % 2 === 0 && frame >= STAGE2_END && frame < STAGE3_END;

	// ─── STAGE 4: Orb flies in (210-300f) - UNCHANGED ─────
	const orbEntrance = spring({
		frame: frame - STAGE3_END,
		fps,
		config: { damping: 18, stiffness: 120 }, // Snappy entrance
	});

	// Calculate target position: right edge of pill minus orb offset
	const orbTargetX = 960 + pillWidth / 2 - 70 + 28; // Center of orb aligned to right edge
	const orbX = interpolate(orbEntrance, [0, 1], [1400, orbTargetX], { extrapolateRight: 'clamp' });
	const orbScale = interpolate(orbEntrance, [0, 0.6, 1], [0.3, 1.1, 1], { extrapolateRight: 'clamp' });
	const orbOpacity = frame >= STAGE3_END ? 1 : 0;

	// ─── CAMERA SYSTEM ─────
	// Stage 1: VERY zoomed into circle at center
	const camera1Zoom = interpolate(frame, [0, STAGE1_END], [1.0, 2.8], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});

	// Stage 2: Pan left as pill expands, smoothly transition zoom
	const camera2PanX = interpolate(frame, [STAGE1_END, STAGE2_END], [960, 650], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});
	const camera2Zoom = interpolate(frame, [STAGE1_END, STAGE2_END], [2.8, 2.2], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});

	// Stage 3: Follow typing cursor dynamically - track the most recent character
	const pillStartX = 960 - pillWidth / 2;
	const textPaddingLeft = 32;
	// Calculate cursor position based on typed text
	const cursorXOffset = typedText.length * 20; // 20px per character approximately
	const cursorAbsoluteX = pillStartX + textPaddingLeft + cursorXOffset;

	// Stage 4: Zoom out slightly to show full pill and send button
	const camera4PanX = interpolate(frame, [STAGE3_END, STAGE4_END], [cursorAbsoluteX, 960], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});
	const camera4Zoom = interpolate(frame, [STAGE3_END, STAGE4_END], [2.2, 1.6], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});

	// Combine camera movements - smooth transitions throughout
	let cameraZoom = camera1Zoom;
	let cameraFocusX = 960;
	const cameraFocusY = 540; // Always centered vertically

	if (frame >= STAGE1_END && frame < STAGE2_END) {
		cameraFocusX = camera2PanX;
		cameraZoom = camera2Zoom;
	} else if (frame >= STAGE2_END && frame < STAGE3_END) {
		// During typing, follow the cursor position
		cameraFocusX = cursorAbsoluteX;
		cameraZoom = 2.2; // Stay very zoomed in - matches end of Stage 2
	} else if (frame >= STAGE3_END) {
		cameraFocusX = camera4PanX;
		cameraZoom = camera4Zoom;
	}

	const zoomTransX = -(cameraFocusX - 960) * (cameraZoom - 1);
	const zoomTransY = -(cameraFocusY - 540) * (cameraZoom - 1);

	return (
		<AbsoluteFill style={{ background: 'linear-gradient(135deg, #0a0f0d 0%, #0f172a 100%)' }}>
			{/* Shared background layer */}
			<BackgroundLayer />

			{/* Camera zoom wrapper */}
			<div
				style={{
					position: 'absolute',
					width: '100%',
					height: '100%',
					transform: `translate(${zoomTransX}px, ${zoomTransY}px) scale(${cameraZoom})`,
					transformOrigin: '960px 540px',
				}}
			>
				{/* Glassmorphism Pill - Centered vertically with 3D effects */}
				<div
					style={{
						position: 'absolute',
						left: 960 - pillWidth / 2,
						top: 540 - pillHeight / 2, // Center vertically (1080 / 2 = 540)
						width: pillWidth,
						height: pillHeight,
						borderRadius: borderRadius,
						background: 'rgba(40, 40, 40, 0.5)',
						backdropFilter: 'blur(30px)',
						border: '1.5px solid rgba(255, 255, 255, 0.2)',
						display: 'flex',
						alignItems: 'center',
						padding: '0 32px',
						paddingRight: 90, // Space for orb on the right
						opacity: circleOpacity,
						transform: `scale(${circleScale}) perspective(1000px) rotateX(2deg)`,
						transformStyle: 'preserve-3d',
						boxShadow: `
							0 20px 60px rgba(0, 0, 0, 0.6),
							0 8px 20px rgba(0, 0, 0, 0.4),
							0 2px 8px rgba(16, 185, 129, 0.2),
							inset 0 1px 0 rgba(255, 255, 255, 0.1),
							inset 0 -1px 0 rgba(0, 0, 0, 0.2)
						`,
					}}
				>
					{/* Typed text inside pill */}
					{frame >= STAGE2_END && (
						<div
							style={{
								fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
								fontSize: 28,
								fontWeight: 500,
								color: THEME.text,
								letterSpacing: '-0.01em',
							}}
						>
							{typedText}
							{cursorBlink && <span style={{ color: THEME.emerald }}>|</span>}
						</div>
					)}
				</div>

				{/* Flying Orb (Send Button) - Aligned to right edge of pill */}
				<div
					style={{
						position: 'absolute',
						left: orbX - 28, // Use animated orbX position
						top: 540 - 28, // Centered vertically with pill
						width: 56,
						height: 56,
						borderRadius: '50%',
						background: `linear-gradient(135deg, ${THEME.emeraldLight} 0%, ${THEME.emerald} 50%, ${THEME.emeraldDark} 100%)`,
						boxShadow: `0 0 24px rgba(16, 185, 129, 0.4), 0 4px 16px rgba(0, 0, 0, 0.3)`,
						transform: `scale(${orbScale})`,
						opacity: orbOpacity,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					{/* Diagonal arrow icon (send arrow) */}
					<svg width="20" height="20" viewBox="0 0 20 20" fill="none">
						<path
							d="M5 15L15 5M15 5H9M15 5V11"
							stroke="white"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>
			</div>

			{/* 3. VIGNETTE OVERLAY - Darkened corners with subtle pulse */}
			<div
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					background: 'radial-gradient(circle at center, transparent 30%, rgba(0, 0, 0, 0.4) 100%)',
					pointerEvents: 'none',
				}}
			/>
		</AbsoluteFill>
	);
};

// ─── SCENE 2: THE CONVERSATION - Pill Bubbles ──────────
const Scene2Conversation: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const HOOK_TEXT = 'Feeling lazy and unproductive?';

	// Timings - FAST scrolling (2s for all bubbles)
	const CURSOR_MOVE_END = 0; // Cursor already at orb (instant)
	const CLICK_END = 10; // 0-0.17s: Click animation
	const BUBBLE_1_END = 50; // 0.17-0.83s: First bubble appears
	const BUBBLE_2_END = 90; // 0.83-1.5s: Second bubble
	const BUBBLE_3_END = 130; // 1.5-2.17s: Third bubble appears
	const CLICK_3_END = 200; // 2.17-3.33s: Hover on "Until now" (EXTENDED)
	const COMPACT_END = 260; // 3.33-4.33s: Everything compacts to center
	const MORPH_END = 300; // 4.33-5s: Morph to green ball

	// Calculate pill dimensions (same as Scene 1)
	const textWidth = HOOK_TEXT.length * 20;
	const pillPadding = 140;
	const pillWidth = textWidth + pillPadding;
	const pillHeight = 80;
	const pillX = 960 - pillWidth / 2;
	const pillY = 540 - pillHeight / 2;

	// Orb position (right edge of pill)
	const orbTargetX = 960 + pillWidth / 2 - 70 + 28;
	const orbY = 540;

	// Camera: start focused on orb, zoom out to show bubbles, then zoom in during compact
	const cameraZoom = interpolate(frame, [0, BUBBLE_1_END, COMPACT_END], [1.6, 1.3, 1.3], {
		easing: APPLE_BEZIER,
		extrapolateRight: 'clamp',
	});
	const cameraFocusX = interpolate(frame, [0, COMPACT_END], [960, 960], {
		easing: APPLE_BEZIER,
		extrapolateRight: 'clamp',
	});
	const zoomTransX = -(cameraFocusX - 960) * (cameraZoom - 1);
	const zoomTransY = -(540 - 540) * (cameraZoom - 1);

	// Cursor starts at orb (no initial movement needed)
	const cursorX = orbTargetX;
	const cursorY = orbY;

	// Click animation
	const clickScale = frame >= CURSOR_MOVE_END && frame < CLICK_END
		? interpolate(frame, [CURSOR_MOVE_END, CURSOR_MOVE_END + 5, CLICK_END], [1, 0.85, 1])
		: 1;

	// Bubble suggestions - separate pills (all same size, larger and more grey)
	const BUBBLE_WIDTH = pillWidth; // Match the question box width
	const bubbles = [
		{ text: "You're not alone.", delay: CLICK_END, end: BUBBLE_1_END, y: 120 },
		{ text: "Every AI forgets context.", delay: BUBBLE_1_END, end: BUBBLE_2_END, y: 220 },
		{ text: "Until now.", delay: BUBBLE_2_END, end: BUBBLE_3_END, y: 320, highlight: true },
	];

	// Smooth cursor movement between all positions
	// Stage 1: Move to bubble 1 (BUBBLE_1_END to BUBBLE_2_END)
	const toBubble1Progress = spring({
		frame: frame - BUBBLE_1_END,
		fps,
		config: { damping: 200 },
	});
	const bubble1X = pillX + BUBBLE_WIDTH / 2;
	const bubble1Y = pillY + bubbles[0].y + 35;

	// Stage 2: Move to bubble 2 (BUBBLE_2_END)
	const toBubble2Progress = spring({
		frame: frame - BUBBLE_2_END,
		fps,
		config: { damping: 200 },
	});
	const bubble2X = pillX + BUBBLE_WIDTH / 2;
	const bubble2Y = pillY + bubbles[1].y + 35;

	// Stage 3: Move to bubble 3 (BUBBLE_3_END)
	const toBubble3Progress = spring({
		frame: frame - BUBBLE_3_END,
		fps,
		config: { damping: 200 },
	});
	const bubble3X = pillX + BUBBLE_WIDTH / 2;
	const bubble3Y = pillY + bubbles[2].y + 35;

	// Calculate final cursor position based on timeline
	let finalCursorX = cursorX;
	let finalCursorY = cursorY;

	if (frame >= BUBBLE_1_END && frame < BUBBLE_2_END) {
		// Moving from orb to bubble 1
		finalCursorX = interpolate(toBubble1Progress, [0, 1], [orbTargetX, bubble1X]);
		finalCursorY = interpolate(toBubble1Progress, [0, 1], [orbY, bubble1Y]);
	} else if (frame >= BUBBLE_2_END && frame < BUBBLE_3_END) {
		// Moving from bubble 1 to bubble 2
		finalCursorX = interpolate(toBubble2Progress, [0, 1], [bubble1X, bubble2X]);
		finalCursorY = interpolate(toBubble2Progress, [0, 1], [bubble1Y, bubble2Y]);
	} else if (frame >= BUBBLE_3_END) {
		// Moving from bubble 2 to bubble 3
		finalCursorX = interpolate(toBubble3Progress, [0, 1], [bubble2X, bubble3X]);
		finalCursorY = interpolate(toBubble3Progress, [0, 1], [bubble2Y, bubble3Y]);
	}

	// Compact animation - everything scales down to center
	const compactProgress = interpolate(frame, [CLICK_3_END, COMPACT_END], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});

	// Morph to ball
	const morphProgress = interpolate(frame, [COMPACT_END, MORPH_END], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
		easing: APPLE_BEZIER,
	});

	const isCompacting = compactProgress > 0;

	return (
		<AbsoluteFill style={{ background: 'linear-gradient(135deg, #0a0f0d 0%, #0f172a 100%)' }}>
			{/* Shared background layer */}
			<BackgroundLayer />

			{/* Camera wrapper */}
			<div
				style={{
					position: 'absolute',
					width: '100%',
					height: '100%',
					transform: `translate(${zoomTransX}px, ${zoomTransY}px) scale(${cameraZoom})`,
					transformOrigin: '960px 540px',
				}}
			>
				{/* Pill (from Scene 1) - fades out during compact */}
				<div
					style={{
						position: 'absolute',
						left: pillX,
						top: pillY,
						width: pillWidth,
						height: pillHeight,
						borderRadius: 40,
						background: 'rgba(30, 30, 30, 0.3)',
						backdropFilter: 'blur(40px)',
						border: '2px solid rgba(255, 255, 255, 0.15)',
						display: 'flex',
						alignItems: 'center',
						padding: '0 32px',
						paddingRight: 90,
						opacity: 1 - compactProgress,
						boxShadow: '0 6px 20px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
					}}
				>
					<div
						style={{
							fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
							fontSize: 28,
							fontWeight: 500,
							color: THEME.text,
							letterSpacing: '-0.01em',
						}}
					>
						{HOOK_TEXT}
					</div>
				</div>

				{/* Orb (send button from Scene 1) - grows during compact */}
				<div
					style={{
						position: 'absolute',
						left: interpolate(compactProgress, [0, 1], [orbTargetX - 28, 960 - 80]),
						top: interpolate(compactProgress, [0, 1], [orbY - 28, 540 - 80]),
						width: interpolate(compactProgress, [0, 1], [56, 160]),
						height: interpolate(compactProgress, [0, 1], [56, 160]),
						borderRadius: '50%',
						background: `linear-gradient(135deg, ${THEME.emeraldLight} 0%, ${THEME.emerald} 50%, ${THEME.emeraldDark} 100%)`,
						boxShadow: `0 0 ${24 + compactProgress * 36}px rgba(16, 185, 129, ${0.4 + compactProgress * 0.2}), 0 4px 16px rgba(0, 0, 0, 0.3)`,
						transform: `scale(${clickScale})`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
					}}
				>
					<svg
						width="20"
						height="20"
						viewBox="0 0 20 20"
						fill="none"
						style={{ opacity: 1 - compactProgress }}
					>
						<path
							d="M5 15L15 5M15 5H9M15 5V11"
							stroke="white"
							strokeWidth="2"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>

				{/* Bubble pills - separate glassmorphism pills (all same size, left-aligned text) */}
				{bubbles.map((bubble, i) => {
					const bubbleSpring = spring({
						frame: frame - bubble.delay,
						fps,
						config: { damping: 200 },
					});
					const bubbleOpacity = interpolate(bubbleSpring, [0, 1], [0, 1]);
					const bubbleScale = interpolate(bubbleSpring, [0, 1], [0.8, 1]);
					const bubbleY = interpolate(bubbleSpring, [0, 1], [-20, 0]);

					// Accurate hover detection based on cursor timeline
					let isHovered = false;
					if (i === 0) {
						// Bubble 1 is hovered from BUBBLE_1_END to BUBBLE_2_END
						isHovered = frame >= BUBBLE_1_END && frame < BUBBLE_2_END;
					} else if (i === 1) {
						// Bubble 2 is hovered from BUBBLE_2_END to BUBBLE_3_END
						isHovered = frame >= BUBBLE_2_END && frame < BUBBLE_3_END;
					} else if (i === 2) {
						// Bubble 3 is hovered from BUBBLE_3_END to CLICK_3_END
						isHovered = frame >= BUBBLE_3_END && frame < CLICK_3_END;
					}

					// Fade out bubbles during compact (before orb grows)
					const bubbleCompactOpacity = 1 - compactProgress;

					return (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: pillX,
								top: pillY + bubble.y + bubbleY,
								width: BUBBLE_WIDTH,
								height: 75,
								borderRadius: 38,
								background: 'rgba(70, 70, 70, 0.6)', // Darker grey background for response bubbles
								backdropFilter: 'blur(40px)',
								border: isHovered ? `2px solid ${THEME.emerald}` : '2px solid rgba(255, 255, 255, 0.1)',
								boxShadow: isHovered
									? `0 0 30px rgba(16, 185, 129, 0.4), 0 8px 24px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)`
									: '0 6px 20px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
								display: 'flex',
								alignItems: 'center',
								justifyContent: 'flex-start',
								padding: '0 24px',
								opacity: bubbleOpacity * bubbleCompactOpacity,
								transform: `scale(${bubbleScale})`,
							}}
						>
							<div
								style={{
									fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
									fontSize: 24,
									fontWeight: 500,
									color: bubble.highlight ? THEME.emerald : THEME.textMuted,
									letterSpacing: '-0.01em',
									textAlign: 'left',
									width: '100%',
								}}
							>
								{bubble.text}
							</div>
						</div>
					);
				})}

				{/* Cursor - standard pointer, fades out during compact */}
				{frame < COMPACT_END && (
					<svg
						style={{
							position: 'absolute',
							left: finalCursorX - 8,
							top: finalCursorY - 8,
							width: 40,
							height: 48,
							pointerEvents: 'none',
							filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
							zIndex: 100,
						}}
						viewBox="0 0 24 28"
					>
						<path
							d="M5 2L5 22L10 17L16 26L20 24L14 15L21 15L5 2Z"
							fill="white"
							stroke="black"
							strokeWidth="1"
						/>
					</svg>
				)}

			</div>
		</AbsoluteFill>
	);
};

// ─── SCENE 3: REVEAL - Three-Orb Node Graph ─────────────────────────
const Scene3Reveal: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	// Timings - Faster to keep attention
	const SPLIT_END = 45; // 0.75s: Big orb splits into 3
	const MEDIUM_NODES_START = 45; // Start right after split
	const MEDIUM_NODES_END = 95; // 1.58s: Medium nodes appear
	const SMALL_NODES_START = 80; // Start before medium finishes
	const SMALL_NODES_END = 140; // 2.33s: Small nodes appear
	const TEXT_START = 155; // 2.58s: Text appears
	const TEXT_HOLD_END = 220; // 3.67s: Text holds
	const RETRACT_START = 220; // 3.67s: Start retracting
	const RETRACT_END = 280; // 4.67s: Everything retracted to center orb
	const ORB_GROW_END = 300; // 5s: Center orb grows bigger

	// One big orb in center that splits into 3
	const splitProgress = spring({
		frame: frame - 10,
		fps,
		config: { damping: 200 },
	});

	// Center position
	const centerX = 960;
	const centerY = 540;

	// Orb starts large (matching Scene 2's ending orb) and shrinks before splitting
	const initialShrink = interpolate(frame, [0, 10], [160, 70], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const orbSize = frame < 10 ? initialShrink : 70;

	// 3 target positions: top, top-left, top-right
	const orbTargets = [
		{ x: 960, y: 220 }, // Top center
		{ x: 450, y: 280 }, // Top left
		{ x: 1470, y: 280 }, // Top right
	];

	// Current positions (interpolate from center to targets)
	const orbPositions = orbTargets.map((target) => ({
		x: interpolate(splitProgress, [0, 1], [centerX, target.x]),
		y: interpolate(splitProgress, [0, 1], [centerY, target.y]),
	}));

	// Stagger delays for each orb (frames)
	const orbStagger = [0, 10, 20]; // Orb 0 starts first, then 1, then 2

	// Medium nodes progress - staggered per orb
	const getMediumProgress = (orbIdx: number) => {
		return spring({
			frame: frame - MEDIUM_NODES_START - orbStagger[orbIdx],
			fps,
			config: { damping: 200 },
		});
	};

	// Small nodes progress - staggered per orb
	const getSmallProgress = (orbIdx: number) => {
		return spring({
			frame: frame - SMALL_NODES_START - orbStagger[orbIdx],
			fps,
			config: { damping: 200 },
		});
	};

	// Define medium nodes for each orb (random organic positioning)
	const mediumNodesData = [
		// Orb 0 (top center) - 6 medium nodes, varied distances
		[
			{ offsetX: -85, offsetY: 65 },
			{ offsetX: -120, offsetY: 110 },
			{ offsetX: -45, offsetY: 135 },
			{ offsetX: 70, offsetY: 95 },
			{ offsetX: 105, offsetY: 140 },
			{ offsetX: 20, offsetY: 155 },
		],
		// Orb 1 (top left) - 7 medium nodes, varied distances
		[
			{ offsetX: -95, offsetY: 75 },
			{ offsetX: -60, offsetY: 120 },
			{ offsetX: -110, offsetY: 145 },
			{ offsetX: 40, offsetY: 100 },
			{ offsetX: 75, offsetY: 135 },
			{ offsetX: 10, offsetY: 165 },
			{ offsetX: -30, offsetY: 180 },
		],
		// Orb 2 (top right) - 5 medium nodes, varied distances
		[
			{ offsetX: -100, offsetY: 80 },
			{ offsetX: -55, offsetY: 130 },
			{ offsetX: 65, offsetY: 110 },
			{ offsetX: 90, offsetY: 150 },
			{ offsetX: 0, offsetY: 170 },
		],
	];

	// Calculate medium node positions for each orb (with staggered progress)
	const mediumNodes = orbPositions.flatMap((orb, orbIdx) => {
		const progress = getMediumProgress(orbIdx);
		return mediumNodesData[orbIdx].map((offset, medIdx) => ({
			orbIdx,
			medIdx,
			x: orb.x + offset.offsetX * progress,
			y: orb.y + offset.offsetY * progress,
			progress,
		}));
	});

	// Each medium node gets varying amounts of small nodes (1-4), distributed 360° around it
	// Using angle (in degrees) and distance for more natural spread
	const smallNodesPerMedium = [
		// Orb 0 medium nodes
		[{ angle: 135, distance: 32 }, { angle: 300, distance: 38 }], // 2 nodes
		[{ angle: 45, distance: 35 }, { angle: 180, distance: 42 }, { angle: 280, distance: 40 }], // 3 nodes
		[{ angle: 90, distance: 28 }], // 1 node
		[{ angle: 60, distance: 38 }, { angle: 200, distance: 35 }, { angle: 330, distance: 40 }], // 3 nodes
		[{ angle: 150, distance: 30 }, { angle: 15, distance: 34 }], // 2 nodes
		[{ angle: 80, distance: 36 }, { angle: 160, distance: 40 }, { angle: 240, distance: 38 }, { angle: 320, distance: 45 }], // 4 nodes
		// Orb 1 medium nodes
		[{ angle: 120, distance: 32 }, { angle: 290, distance: 35 }], // 2 nodes
		[{ angle: 30, distance: 40 }, { angle: 150, distance: 38 }, { angle: 270, distance: 42 }], // 3 nodes
		[{ angle: 200, distance: 30 }], // 1 node
		[{ angle: 75, distance: 36 }, { angle: 255, distance: 34 }], // 2 nodes
		[{ angle: 40, distance: 38 }, { angle: 130, distance: 42 }, { angle: 220, distance: 36 }, { angle: 310, distance: 44 }], // 4 nodes
		[{ angle: 90, distance: 35 }, { angle: 210, distance: 38 }, { angle: 330, distance: 40 }], // 3 nodes
		[{ angle: 170, distance: 32 }], // 1 node
		// Orb 2 medium nodes
		[{ angle: 50, distance: 36 }, { angle: 180, distance: 40 }, { angle: 300, distance: 38 }], // 3 nodes
		[{ angle: 110, distance: 30 }], // 1 node
		[{ angle: 140, distance: 34 }, { angle: 320, distance: 36 }], // 2 nodes
		[{ angle: 20, distance: 40 }, { angle: 110, distance: 42 }, { angle: 200, distance: 38 }, { angle: 290, distance: 45 }], // 4 nodes
		[{ angle: 100, distance: 32 }, { angle: 260, distance: 34 }], // 2 nodes
	];

	// Text
	const textSpring = spring({
		frame: frame - TEXT_START,
		fps,
		config: { damping: 200 },
	});

	// Retraction animations
	const retractProgress = spring({
		frame: frame - RETRACT_START,
		fps,
		config: { damping: 200 },
	});

	// Text fade out during retraction
	const textFadeOut = frame >= RETRACT_START ? interpolate(retractProgress, [0, 1], [1, 0]) : 1;

	// Orbs move back to center during retraction
	const retractOrbPositions = orbPositions.map((orb, i) => ({
		x: frame >= RETRACT_START
			? interpolate(retractProgress, [0, 1], [orb.x, centerX])
			: orb.x,
		y: frame >= RETRACT_START
			? interpolate(retractProgress, [0, 1], [orb.y, centerY])
			: orb.y,
	}));

	// Side orbs fade out, center orb stays
	const getOrbOpacity = (orbIdx: number) => {
		if (orbIdx === 0) {
			// Center orb is always visible (carries over from Scene 2)
			if (frame >= RETRACT_START) return 1;
			return 1;
		}
		// Side orbs appear with split and fade during retract
		if (frame < RETRACT_START) return splitProgress;
		return interpolate(retractProgress, [0, 1], [1, 0]);
	};

	// Center orb grows bigger at the end
	const centerOrbGrow = spring({
		frame: frame - RETRACT_END,
		fps,
		config: { damping: 200 },
	});
	const centerOrbSize = frame >= RETRACT_END
		? interpolate(centerOrbGrow, [0, 1], [orbSize, 120])
		: orbSize;

	// Nodes fade out during retraction
	const nodesFadeOut = frame >= RETRACT_START ? interpolate(retractProgress, [0, 1], [1, 0]) : 1;

	return (
		<AbsoluteFill style={{ background: 'linear-gradient(135deg, #0a0f0d 0%, #0f172a 100%)' }}>
			{/* Shared background layer */}
			<BackgroundLayer />

			{/* SVG for connections */}
			<svg style={{ position: 'absolute', width: '100%', height: '100%' }}>
				{/* Connections from orbs to medium nodes */}
				{mediumNodes.map((medNode, i) => {
					if (medNode.progress <= 0) return null;
					const orb = retractOrbPositions[medNode.orbIdx];
					return (
						<line
							key={`med-${i}`}
							x1={orb.x}
							y1={orb.y}
							x2={medNode.x}
							y2={medNode.y}
							stroke={THEME.emerald}
							strokeWidth="2"
							opacity={medNode.progress * 0.5 * nodesFadeOut}
						/>
					);
				})}

				{/* Connections from medium nodes to small nodes */}
				{mediumNodes.flatMap((medNode, globalMedIdx) => {
					const smallProgress = getSmallProgress(medNode.orbIdx);
					if (smallProgress <= 0) return [];

					const smallOffsets = smallNodesPerMedium[globalMedIdx];
					if (!smallOffsets) return [];

					return smallOffsets.map((offset, smallIdx) => {
						// Convert angle to radians and calculate position
						const angleRad = (offset.angle * Math.PI) / 180;
						const smallX = medNode.x + Math.cos(angleRad) * offset.distance * smallProgress;
						const smallY = medNode.y + Math.sin(angleRad) * offset.distance * smallProgress;
						return (
							<line
								key={`small-${globalMedIdx}-${smallIdx}`}
								x1={medNode.x}
								y1={medNode.y}
								x2={smallX}
								y2={smallY}
								stroke={THEME.emeraldLight}
								strokeWidth="1.5"
								opacity={smallProgress * 0.4 * nodesFadeOut}
							/>
						);
					});
				})}
			</svg>

			{/* 3 big orbs */}
			{retractOrbPositions.map((orb, i) => {
				const size = i === 0 ? centerOrbSize : orbSize;
				return (
					<div
						key={`orb-${i}`}
						style={{
							position: 'absolute',
							left: orb.x - size / 2,
							top: orb.y - size / 2,
							width: size,
							height: size,
							borderRadius: '50%',
							background: `radial-gradient(circle at 30% 30%, ${THEME.emeraldLight}, ${THEME.emerald} 50%, ${THEME.emeraldDark})`,
							border: `2px solid ${THEME.emerald}`,
							boxShadow: `0 0 30px ${THEME.emerald}60, 0 6px 12px rgba(0,0,0,0.4)`,
							opacity: getOrbOpacity(i),
						}}
					/>
				);
			})}

			{/* Medium nodes */}
			{mediumNodes.map((medNode, i) => {
				if (medNode.progress <= 0) return null;
				return (
					<div
						key={`med-node-${i}`}
						style={{
							position: 'absolute',
							left: medNode.x - 12,
							top: medNode.y - 12,
							width: 24,
							height: 24,
							borderRadius: '50%',
							background: 'rgba(16, 185, 129, 0.6)',
							border: `1.5px solid ${THEME.emerald}`,
							boxShadow: `0 0 15px ${THEME.emerald}40, 0 4px 8px rgba(0,0,0,0.3)`,
							opacity: medNode.progress * nodesFadeOut,
						}}
					/>
				);
			})}

			{/* Small nodes */}
			{mediumNodes.flatMap((medNode, globalMedIdx) => {
				const smallProgress = getSmallProgress(medNode.orbIdx);
				if (smallProgress <= 0) return [];

				const smallOffsets = smallNodesPerMedium[globalMedIdx];
				if (!smallOffsets) return [];

				return smallOffsets.map((offset, smallIdx) => {
					// Convert angle to radians and calculate position
					const angleRad = (offset.angle * Math.PI) / 180;
					const smallX = medNode.x + Math.cos(angleRad) * offset.distance * smallProgress;
					const smallY = medNode.y + Math.sin(angleRad) * offset.distance * smallProgress;
					return (
						<div
							key={`small-node-${globalMedIdx}-${smallIdx}`}
							style={{
								position: 'absolute',
								left: smallX - 6,
								top: smallY - 6,
								width: 12,
								height: 12,
								borderRadius: '50%',
								background: 'rgba(255, 255, 255, 0.35)',
								border: '1px solid rgba(255, 255, 255, 0.5)',
								opacity: smallProgress * nodesFadeOut,
								boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
							}}
						/>
					);
				});
			})}

			{/* Text - positioned at bottom middle */}
			<div
				style={{
					position: 'absolute',
					bottom: 100,
					left: 0,
					right: 0,
					textAlign: 'center',
					opacity: textSpring * textFadeOut,
				}}
			>
				<h1
					style={{
						fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
						fontWeight: 700,
						fontSize: 90,
						color: THEME.text,
						letterSpacing: '-0.02em',
						WebkitTextStroke: '2px white',
						paintOrder: 'stroke fill',
						textShadow: `0 0 60px ${THEME.emerald}88, 0 4px 20px rgba(0,0,0,0.5)`,
						margin: 0,
					}}
				>
					Saige <span style={{ color: THEME.emerald, WebkitTextStroke: '2px white' }}>connects</span>
					<br />
					<span style={{ color: THEME.emerald, WebkitTextStroke: '2px white' }}>all your classes</span>
				</h1>
			</div>
		</AbsoluteFill>
	);
};

// ─── MAIN COMPOSITION ───────────────────────────────────────────
export const PremiumSaigeAd: React.FC = () => {
	return (
		<AbsoluteFill>
			{/* Scene 1: Hook - Question (0-180f / 3s) */}
			<Sequence from={0} durationInFrames={HOOK_FRAMES}>
				<Scene1Hook />
			</Sequence>

			{/* Scene 2: Conversation (180-480f / 5s) */}
			<Sequence from={HOOK_FRAMES} durationInFrames={PAIN_FRAMES}>
				<Scene2Conversation />
			</Sequence>

			{/* Scene 3: Node Graph Reveal (480-780f / 5s) */}
			<Sequence from={HOOK_FRAMES + PAIN_FRAMES} durationInFrames={GAP_FRAMES}>
				<Scene3Reveal />
			</Sequence>

			{/* Scene 4: Benefits (780-1140f / 6s) */}
			<Sequence from={HOOK_FRAMES + PAIN_FRAMES + GAP_FRAMES} durationInFrames={BENEFITS_FRAMES}>
				<Scene4Benefits />
			</Sequence>

			{/* Scene 5: CTA (1140-1500f / 6s) */}
			<Sequence from={HOOK_FRAMES + PAIN_FRAMES + GAP_FRAMES + BENEFITS_FRAMES} durationInFrames={CTA_FRAMES}>
				<Scene5CTA />
			</Sequence>
		</AbsoluteFill>
	);
};
