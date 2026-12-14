import React from 'react';
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Caption, createTikTokStyleCaptions } from '@remotion/captions';
import timeline from '../public/narration.timeline.json';

type Timeline = typeof timeline;
export function toCaptions(t: Timeline): Caption[] {
  return (t.words ?? []).map((w, i) => ({
    text: (i === 0 ? '' : ' ') + w.text,
    startMs: Math.round(w.start * 1000),
    endMs: Math.round(w.end * 1000),
    timestampMs: Math.round(((w.start + w.end) / 2) * 1000),
    confidence: w.confidence,
  }));
}

const Page: React.FC<{ page: ReturnType<typeof createTikTokStyleCaptions>['pages'][number] }> = ({ page }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ms = page.startMs + (frame / fps) * 1000;
  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 120 }}>
      <div style={{ fontSize: 72, fontWeight: 800, color: 'white', fontFamily: 'sans-serif', whiteSpace: 'pre' }}>
        {page.tokens.map((t) => (
          <span key={t.fromMs} style={{ color: ms >= t.fromMs && ms < t.toMs ? '#facc15' : 'white' }}>{t.text}</span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const Video: React.FC = () => {
  const { fps } = useVideoConfig();
  const { pages } = createTikTokStyleCaptions({ captions: toCaptions(timeline), combineTokensWithinMilliseconds: 1200 });
  return (
    <AbsoluteFill style={{ backgroundColor: '#111827' }}>
      <Audio src={staticFile('narration.wav')} />
      {pages.map((p, i) => {
        const from = Math.round((p.startMs / 1000) * fps);
        const next = pages[i + 1];
        const to = next ? Math.round((next.startMs / 1000) * fps) : Math.round(((p.startMs + p.durationMs) / 1000) * fps);
        return <Sequence key={p.startMs} from={from} durationInFrames={Math.max(1, to - from)}><Page page={p} /></Sequence>;
      })}
    </AbsoluteFill>
  );
};
