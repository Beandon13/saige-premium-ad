import React from 'react';
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig, interpolate, Img, staticFile } from 'remotion';

// Theme colors
const THEME = {
	emerald: '#10b981',
	emeraldLight: '#34d399',
	emeraldDark: '#059669',
	text: '#f4f4f5',
	textMuted: '#a1a1aa',
	background: '#0a0a0a',
};

// Grid background component with dynamic green
const BackgroundLayer: React.FC<{ frame: number }> = ({ frame }) => {
	// Slow floating animation for blobs
	const float1X = Math.sin(frame * 0.01) * 50;
	const float1Y = Math.cos(frame * 0.015) * 30;
	const float2X = Math.cos(frame * 0.012) * 40;
	const float2Y = Math.sin(frame * 0.018) * 35;
	const float3X = Math.sin(frame * 0.014) * 45;
	const float3Y = Math.cos(frame * 0.011) * 25;

	// Pulsing opacity
	const pulse1 = 0.2 + Math.sin(frame * 0.02) * 0.05;
	const pulse2 = 0.15 + Math.cos(frame * 0.025) * 0.05;
	const pulse3 = 0.18 + Math.sin(frame * 0.03) * 0.05;

	return (
		<>
			{/* Dynamic gradient blobs */}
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
					willChange: 'transform, opacity',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: `calc(70% + ${float2Y}px)`,
					left: `calc(70% + ${float2X}px)`,
					width: '750px',
					height: '750px',
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(52, 211, 153, ${pulse2}) 0%, transparent 70%)`,
					filter: 'blur(80px)',
					willChange: 'transform, opacity',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: `calc(40% + ${float3Y}px)`,
					right: `calc(15% - ${float3X}px)`,
					width: '700px',
					height: '700px',
					borderRadius: '50%',
					background: `radial-gradient(circle, rgba(16, 185, 129, ${pulse3}) 0%, transparent 70%)`,
					filter: 'blur(80px)',
					willChange: 'transform, opacity',
				}}
			/>

			{/* Animated grid */}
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
						id="grid-scene4"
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
				<rect width="100%" height="100%" fill="url(#grid-scene4)" />
			</svg>
		</>
	);
};

export const Scene4Benefits: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	// Timings (480 frames / 8s total - more breathing room between sentences)
	const ORB_TO_PILL_END = 30; // 0-0.5s: Orb morphs to pill
	const BENEFIT_1_EMERGE_END = 55; // 0.5-0.92s: Benefit 1 types
	const BENEFIT_1_HOLD_END = 140; // 0.92-2.33s: Hold (~1.4s)
	const BENEFIT_1_RETRACT_END = 160; // 2.33-2.67s: Deletes
	const PILL_MORPH_1_END = 170; // 2.67-2.83s: Brief pause
	const BENEFIT_2_EMERGE_END = 195; // 2.83-3.25s: Benefit 2 types
	const BENEFIT_2_HOLD_END = 290; // 3.25-4.83s: Hold (~1.6s)
	const BENEFIT_2_RETRACT_END = 310; // 4.83-5.17s: Deletes
	const PILL_MORPH_2_END = 320; // 5.17-5.33s: Brief pause
	const BENEFIT_3_EMERGE_END = 345; // 5.33-5.75s: Benefit 3 types
	const BENEFIT_3_HOLD_END = 410; // 5.75-6.83s: Hold
	const COMPACT_START = 410; // 6.83s: Start compacting
	const COMPACT_END = 460; // 7.67s: Everything compacted to orb
	const SCENE_END = 480; // 8s: Scene ends with orb at center

	// Orb to pill morph (smooth expansion)
	const orbToPillProgress = spring({
		frame,
		fps,
		config: { damping: 200 },
	});

	// Pill height and radius - fixed
	const pillHeight = interpolate(orbToPillProgress, [0, 1], [120, 120]);
	const pillBorderRadius = interpolate(orbToPillProgress, [0, 1], [60, 60]);

	// Pill moves from center to top during morph
	const pillY = interpolate(orbToPillProgress, [0, 1], [50, 12]); // % from top

	// Benefits data with screenshots
	const benefits = [
		{
			text: 'Never re-explain your classes',
			screenshot: 'saige/dashboard.png', // Shows chat with proactive help
			emergeStart: ORB_TO_PILL_END,
			emergeEnd: BENEFIT_1_EMERGE_END,
			holdEnd: BENEFIT_1_HOLD_END,
			retractEnd: BENEFIT_1_RETRACT_END,
		},
		{
			text: 'Answers based on all your notes',
			screenshot: 'saige/knowledge-graph.png', // Shows knowledge graph
			emergeStart: PILL_MORPH_1_END,
			emergeEnd: BENEFIT_2_EMERGE_END,
			holdEnd: BENEFIT_2_HOLD_END,
			retractEnd: BENEFIT_2_RETRACT_END,
		},
		{
			text: 'Turns your semester into study sessions',
			screenshot: 'saige/dashboard.png', // Shows dashboard with calendar streak
			emergeStart: PILL_MORPH_2_END,
			emergeEnd: BENEFIT_3_EMERGE_END,
			holdEnd: BENEFIT_3_HOLD_END,
			retractEnd: SCENE_END, // Keep active through compact for smooth morph
		},
	];

	// Compact progress - pill shrinks to orb, screenshot fades
	const compactProgress = interpolate(frame, [COMPACT_START, COMPACT_END], [0, 1], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	// Calculate which benefit is currently active
	const activeBenefitIndex = benefits.findIndex((b, i) =>
		frame >= b.emergeStart && frame < b.retractEnd
	);
	const activeBenefit = activeBenefitIndex >= 0 ? benefits[activeBenefitIndex] : null;

	// Typing animation - similar to Scene 1
	let displayedText = '';
	let showCursor = false;

	if (activeBenefit && frame >= ORB_TO_PILL_END) {
		const benefitStartFrame = activeBenefit.emergeStart;
		const typeStartFrame = benefitStartFrame + 5; // Small delay after pill morph
		const typeEndFrame = benefitStartFrame + 25; // Fast typing (20 frames)
		const deleteStartFrame = activeBenefitIndex < benefits.length - 1 ? activeBenefit.holdEnd : 999999;
		const deleteEndFrame = deleteStartFrame + 15; // Fast delete (15 frames)

		if (frame >= typeStartFrame && frame < typeEndFrame) {
			// Typing
			const typeProgress = interpolate(frame, [typeStartFrame, typeEndFrame], [0, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			});
			const charsShown = Math.round(typeProgress * activeBenefit.text.length);
			displayedText = activeBenefit.text.slice(0, charsShown);
			showCursor = true; // Always show cursor during typing
		} else if (frame >= typeEndFrame && frame < deleteStartFrame) {
			// Hold (fully typed)
			displayedText = activeBenefit.text;
			showCursor = false;
		} else if (frame >= deleteStartFrame && frame < deleteEndFrame) {
			// Deleting
			const deleteProgress = interpolate(frame, [deleteStartFrame, deleteEndFrame], [0, 1], {
				extrapolateLeft: 'clamp',
				extrapolateRight: 'clamp',
			});
			const charsRemaining = Math.round((1 - deleteProgress) * activeBenefit.text.length);
			displayedText = activeBenefit.text.slice(0, charsRemaining);
			showCursor = true; // Always show cursor during deleting
		}
	}

	// Dynamic pill width based on text length
	const minPillWidth = 120; // Orb size
	const charWidth = 26; // Tighter width per character at fontSize 48, fontWeight 600
	const pillPadding = 40; // Left + right padding (tight)
	const cursorWidth = 24; // Extra space for cursor
	const textBasedWidth = Math.max(minPillWidth, displayedText.length * charWidth + pillPadding + cursorWidth);

	// Pill width morphs from orb (120px) to text-based width, then compacts back
	let pillWidth = frame < ORB_TO_PILL_END
		? interpolate(orbToPillProgress, [0, 1], [120, textBasedWidth])
		: textBasedWidth;

	// During compact: pill shrinks back to orb, moves to center
	const compactPillWidth = interpolate(compactProgress, [0, 1], [pillWidth, 120]);
	const compactPillHeight = interpolate(compactProgress, [0, 1], [120, 120]);
	const compactPillRadius = interpolate(compactProgress, [0, 1], [60, 60]);
	const compactPillY = interpolate(compactProgress, [0, 1], [12, 50]); // Move back to center
	const compactTextOpacity = interpolate(compactProgress, [0, 0.3], [1, 0], {
		extrapolateLeft: 'clamp',
		extrapolateRight: 'clamp',
	});

	// Use compact values when compacting
	const finalPillWidth = frame >= COMPACT_START ? compactPillWidth : pillWidth;
	const finalPillY = frame >= COMPACT_START ? compactPillY : pillY;

	return (
		<AbsoluteFill style={{ background: 'linear-gradient(135deg, #0a0f0d 0%, #0f172a 100%)' }}>
			{/* Grid background */}
			<BackgroundLayer frame={frame} />

			{/* Glassmorphism Pill at top with text INSIDE */}
			<div
				style={{
					position: 'absolute',
					top: `${finalPillY}%`,
					left: '50%',
					transform: 'translate(-50%, -50%)',
					width: finalPillWidth,
					height: pillHeight,
					borderRadius: pillBorderRadius,
					background: frame >= COMPACT_START
						? `linear-gradient(135deg, rgba(52, 211, 153, ${interpolate(compactProgress, [0, 1], [0.25, 1])}) 0%, rgba(16, 185, 129, ${interpolate(compactProgress, [0, 1], [0.25, 1])}) 50%, rgba(5, 150, 105, ${interpolate(compactProgress, [0, 1], [0.25, 1])}) 100%)`
						: 'rgba(16, 185, 129, 0.25)',
					// backdropFilter removed for performance
					border: `2px solid rgba(16, 185, 129, ${interpolate(compactProgress, [0, 1], [0.3, 0.6])})`,
					boxShadow: `0 0 ${interpolate(compactProgress, [0, 1], [60, 40])}px ${THEME.emerald}40, 0 8px 32px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)`,
					display: 'flex',
					alignItems: 'center',
					justifyContent: 'center',
					padding: '0 30px',
					zIndex: 10,
				}}
			>
				{/* Text inside pill - types and deletes */}
				{displayedText && compactTextOpacity > 0 && (
					<span
						style={{
							fontFamily: 'Inter, -apple-system, system-ui, sans-serif',
							fontSize: 48,
							fontWeight: 600,
							color: THEME.text,
							letterSpacing: '-0.02em',
							textAlign: 'center',
							textShadow: `0 2px 12px ${THEME.emerald}60`,
							whiteSpace: 'nowrap',
							opacity: compactTextOpacity,
						}}
					>
						{displayedText}
						{showCursor && <span style={{ color: THEME.emerald }}>|</span>}
					</span>
				)}
			</div>

			{/* Large App Screenshots - quick crossfade only */}
			{benefits.map((benefit, i) => {
				// Quick transitions - 10 frames in, 10 frames out
				const fadeInStart = benefit.emergeStart;
				const fadeInEnd = benefit.emergeStart + 10;
				const fadeOutStart = i < benefits.length - 1 ? benefit.holdEnd : COMPACT_START;
				const fadeOutEnd = i < benefits.length - 1 ? fadeOutStart + 10 : COMPACT_END;

				const isActive = frame >= fadeInStart && frame < fadeOutEnd;
				if (!isActive) return null;

				// Simple fast opacity crossfade - no sliding or scaling
				let screenshotOpacity = 1;
				if (frame >= fadeInStart && frame < fadeInEnd) {
					screenshotOpacity = interpolate(frame, [fadeInStart, fadeInEnd], [0, 1], {
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
					});
				} else if (frame >= fadeOutStart && frame < fadeOutEnd) {
					screenshotOpacity = interpolate(frame, [fadeOutStart, fadeOutEnd], [1, 0], {
						extrapolateLeft: 'clamp',
						extrapolateRight: 'clamp',
					});
				}

				// During compact, also scale down the screenshot
				const compactScale = frame >= COMPACT_START
					? interpolate(compactProgress, [0, 1], [1, 0.6])
					: 1;

				return (
					<div
						key={i}
						style={{
							position: 'absolute',
							top: '22%',
							left: '50%',
							transform: `translateX(-50%) scale(${compactScale})`,
							width: '75%',
							maxWidth: '1400px',
							height: '72%',
							opacity: screenshotOpacity,
							borderRadius: 20,
							overflow: 'hidden',
							border: `3px solid rgba(16, 185, 129, 0.3)`,
							boxShadow: `0 0 60px ${THEME.emerald}40, 0 20px 60px rgba(0,0,0,0.6)`,
						}}
					>
						<Img
							src={staticFile(benefit.screenshot)}
							style={{
								width: '100%',
								height: 'auto',
								objectPosition: 'top center',
							}}
						/>
					</div>
				);
			})}
		</AbsoluteFill>
	);
};
