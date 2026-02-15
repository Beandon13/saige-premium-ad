import React from 'react';
import {
	AbsoluteFill,
	spring,
	useCurrentFrame,
	useVideoConfig,
	interpolate,
} from 'remotion';

const THEME = {
	emerald: '#10b981',
	emeraldLight: '#34d399',
	emeraldDark: '#059669',
	text: '#f4f4f5',
	textMuted: '#9ca3af',
};

// Background - matching Scene 4 style with floating blobs and static grid
const BackgroundLayer: React.FC<{ frame: number }> = ({ frame }) => {
	const float1X = Math.sin(frame * 0.01) * 50;
	const float1Y = Math.cos(frame * 0.015) * 30;
	const float2X = Math.cos(frame * 0.012) * 40;
	const float2Y = Math.sin(frame * 0.018) * 35;

	const pulse1 = 0.2 + Math.sin(frame * 0.02) * 0.05;
	const pulse2 = 0.15 + Math.cos(frame * 0.025) * 0.05;

	return (
		<>
			<div
				style={{
					position: 'absolute',
					top: `calc(20% + ${float1Y}px)`,
					left: `calc(20% + ${float1X}px)`,
					width: '800px',
					height: '800px',
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(16, 185, 129, ${pulse1}) 0%, transparent 70%)`,
					filter: 'blur(80px)',
					willChange: 'transform',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: `calc(60% + ${float2Y}px)`,
					left: `calc(65% + ${float2X}px)`,
					width: '750px',
					height: '750px',
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(52, 211, 153, ${pulse2}) 0%, transparent 70%)`,
					filter: 'blur(80px)',
					willChange: 'transform',
				}}
			/>
			<svg
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					width: '100%',
					height: '100%',
					opacity: 0.4,
				}}
			>
				<defs>
					<pattern
						id="grid-scene5"
						x="0"
						y="0"
						width="100"
						height="100"
						patternUnits="userSpaceOnUse"
					>
						<line
							x1="0"
							y1="0"
							x2="0"
							y2="100"
							stroke="#10b981"
							strokeWidth="0.5"
							opacity="0.25"
						/>
						<line
							x1="0"
							y1="0"
							x2="100"
							y2="0"
							stroke="#10b981"
							strokeWidth="0.5"
							opacity="0.25"
						/>
					</pattern>
				</defs>
				<rect width="100%" height="100%" fill="url(#grid-scene5)" />
			</svg>
		</>
	);
};

export const Scene5CTA: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	// ─── TIMINGS ─────────────────────────────────────────────
	const ORB_SHRINK_END = 25; // 0-0.42s: Orb shrinks from Scene 4 size
	const LETTERS_START = 25; // 0.42s: Start typing letters
	const ORB_TO_PILL_START = 100; // 1.67s: Orb starts morphing to pill
	const ORB_TO_PILL_END = 150; // 2.5s: Pill fully formed
	const TEXT_FADE_START = 145; // 2.42s: CTA text starts appearing
	const TEXT_FADE_END = 170; // 2.83s: CTA text fully visible
	const URL_FADE_START = 165; // 2.75s: URL fades in
	const URL_FADE_END = 185; // 3.08s: URL visible
	const CURSOR_START = 195; // 3.25s: Cursor flies in
	const CLICK_FRAME = 225; // 3.75s: Click
	const FLASH_END = 240; // 4s: Flash
	const FADE_OUT_START = 330; // 5.5s: Fade to black
	const FADE_OUT_END = 360; // 6s: Black

	// ─── 1. UNIFIED ORB/PILL (single element that morphs) ─────
	// Morph progress: 0 = orb, 1 = pill
	const morphProgress = spring({
		frame: frame - ORB_TO_PILL_START,
		fps,
		config: { damping: 200 },
	});

	// Size: orb shrinks first, then morphs to pill dimensions
	const orbShrinkSize = interpolate(frame, [0, ORB_SHRINK_END], [120, 70], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const baseSize = frame < ORB_TO_PILL_START ? orbShrinkSize : 70;

	// Width/height morph from circle to pill
	const shapeWidth = interpolate(morphProgress, [0, 1], [baseSize, 560]);
	const shapeHeight = interpolate(morphProgress, [0, 1], [baseSize, 80]);
	const shapeBorderRadius = interpolate(morphProgress, [0, 1], [baseSize / 2, 40]);

	// Position: center (540) → pill position (700)
	const shapeY = interpolate(morphProgress, [0, 1], [540, 700]);

	// Background transitions from solid emerald orb to glassmorphism pill
	const solidOpacity = interpolate(morphProgress, [0, 0.6], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});
	const glassOpacity = interpolate(morphProgress, [0.3, 0.8], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	// Border transitions
	const borderOpacity = interpolate(morphProgress, [0, 1], [0.6, 0.5]);

	// CTA text opacity inside pill
	const ctaTextOpacity = interpolate(
		frame,
		[TEXT_FADE_START, TEXT_FADE_END],
		[0, 1],
		{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
	);

	// URL fade in
	const urlOpacity = interpolate(
		frame,
		[URL_FADE_START, URL_FADE_END],
		[0, 1],
		{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
	);

	// ─── 2. STAGGERED LETTER TYPING ─────────────────────────────
	const allLetters = 'SAIGE';
	const letterAppearFrames = [
		LETTERS_START + 0,  // S
		LETTERS_START + 3,  // A
		LETTERS_START + 12, // I
		LETTERS_START + 28, // G
		LETTERS_START + 31, // E
	];

	// ─── 3. CURSOR + CLICK ─────────────────────────────────────
	const cursorEntrance = spring({
		frame: frame - CURSOR_START,
		fps,
		config: { damping: 200 },
	});
	const cursorX = interpolate(cursorEntrance, [0, 1], [1600, 1000]);
	const cursorY = interpolate(cursorEntrance, [0, 1], [200, 670]);

	// Click animation
	const isClicking = frame >= CLICK_FRAME && frame < CLICK_FRAME + 10;
	const clickScale = isClicking
		? interpolate(
				frame,
				[CLICK_FRAME, CLICK_FRAME + 5, CLICK_FRAME + 10],
				[1, 0.92, 1.02],
				{ extrapolateRight: 'clamp' }
			)
		: 1;

	// Emerald flash on click
	const flashOpacity =
		frame >= CLICK_FRAME
			? interpolate(frame, [CLICK_FRAME, FLASH_END], [0.4, 0], {
					extrapolateLeft: 'clamp',
					extrapolateRight: 'clamp',
				})
			: 0;

	// Fade to black
	const fadeToBlack = interpolate(
		frame,
		[FADE_OUT_START, FADE_OUT_END],
		[0, 1],
		{ extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
	);

	return (
		<AbsoluteFill
			style={{
				background:
					'linear-gradient(135deg, #0a0f0d 0%, #0f172a 100%)',
			}}
		>
			{/* Background */}
			<BackgroundLayer frame={frame} />

			{/* Big staggered "SAIGE" letters - positioned right above pill */}
			<div
				style={{
					position: 'absolute',
					top: '28%',
					left: 0,
					width: '100%',
					height: '30%',
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					gap: 8,
				}}
			>
				{allLetters.split('').map((char, i) => {
					const appearFrame = letterAppearFrames[i];
					const letterSpring = spring({
						frame: frame - appearFrame,
						fps,
						config: { damping: 15, stiffness: 120, mass: 0.8 },
					});

					const opacity = interpolate(letterSpring, [0, 0.3], [0, 1], {
						extrapolateRight: 'clamp',
					});
					const scale = interpolate(letterSpring, [0, 1], [0.5, 1]);
					const translateY = interpolate(letterSpring, [0, 1], [40, 0]);

					return (
						<span
							key={i}
							style={{
								fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
								fontSize: 180,
								fontWeight: 800,
								color: THEME.text,
								letterSpacing: '-0.02em',
								opacity,
								transform: `translateY(${translateY}px) scale(${scale})`,
								textShadow: `0 0 40px rgba(16, 185, 129, ${opacity * 0.3})`,
								display: 'inline-block',
								willChange: 'transform, opacity',
							}}
						>
							{char}
						</span>
					);
				})}
			</div>

			{/* Unified orb/pill - one element that morphs smoothly */}
			<div
				style={{
					position: 'absolute',
					left: '50%',
					top: shapeY,
					transform: `translate(-50%, -50%) scale(${clickScale})`,
					willChange: 'transform',
				}}
			>
				<div
					style={{
						position: 'relative',
						width: shapeWidth,
						height: shapeHeight,
						borderRadius: shapeBorderRadius,
						overflow: 'hidden',
						border: `2px solid rgba(16, 185, 129, ${borderOpacity})`,
						boxShadow: `0 0 40px rgba(16, 185, 129, ${0.3 + solidOpacity * 0.2}), 0 8px 32px rgba(0, 0, 0, 0.4)`,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						gap: 16,
					}}
				>
					{/* Solid emerald background (orb state) */}
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background: `linear-gradient(135deg, ${THEME.emeraldLight} 0%, ${THEME.emerald} 50%, ${THEME.emeraldDark} 100%)`,
							opacity: solidOpacity,
						}}
					/>
					{/* Glass background (pill state) */}
					<div
						style={{
							position: 'absolute',
							inset: 0,
							background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.2) 0%, rgba(5, 150, 105, 0.3) 100%)',
							opacity: glassOpacity,
						}}
					/>

					{/* CTA text inside pill */}
					{ctaTextOpacity > 0 && (
						<>
							<span
								style={{
									fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
									fontSize: 36,
									fontWeight: 700,
									color: THEME.text,
									letterSpacing: '-0.02em',
									opacity: ctaTextOpacity,
									whiteSpace: 'nowrap',
									position: 'relative',
									zIndex: 1,
								}}
							>
								Get Started for Free
							</span>
							<svg
								width="28"
								height="28"
								viewBox="0 0 24 24"
								fill="none"
								style={{ opacity: ctaTextOpacity, position: 'relative', zIndex: 1 }}
							>
								<path
									d="M5 12H19M19 12L13 6M19 12L13 18"
									stroke="white"
									strokeWidth="2.5"
									strokeLinecap="round"
									strokeLinejoin="round"
								/>
							</svg>
						</>
					)}
				</div>

				{/* URL below pill */}
				{urlOpacity > 0 && (
					<div
						style={{
							textAlign: 'center',
							marginTop: 24,
							fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
							fontSize: 28,
							fontWeight: 400,
							color: THEME.textMuted,
							letterSpacing: '0.05em',
							opacity: urlOpacity,
						}}
					>
						saigestudy.com
					</div>
				)}
			</div>

			{/* Cursor */}
			{frame >= CURSOR_START && (
				<svg
					style={{
						position: 'absolute',
						left: cursorX,
						top: cursorY,
						width: 40,
						height: 48,
						filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))',
						zIndex: 100,
						willChange: 'transform',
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

			{/* Emerald flash on click */}
			{flashOpacity > 0 && (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: `radial-gradient(circle at 50% 65%, rgba(16, 185, 129, ${flashOpacity}) 0%, transparent 60%)`,
						pointerEvents: 'none',
					}}
				/>
			)}

			{/* Fade to black */}
			{fadeToBlack > 0 && (
				<div
					style={{
						position: 'absolute',
						inset: 0,
						background: '#000',
						opacity: fadeToBlack,
						pointerEvents: 'none',
					}}
				/>
			)}
		</AbsoluteFill>
	);
};
