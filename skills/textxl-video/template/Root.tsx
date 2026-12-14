import React from 'react';
import { Composition } from 'remotion';
import { Video } from './Video';
import timeline from '../public/narration.timeline.json';
const fps = 30;
export const Root: React.FC = () => (
  <Composition id="Narration" component={Video} fps={fps} width={1920} height={1080}
    durationInFrames={Math.ceil(timeline.duration * fps)} />
);
