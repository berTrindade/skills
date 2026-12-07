import React from 'react';
import {Composition, registerRoot} from 'remotion';
import take from 'lesson/voice/timing.json';
import Film from 'lesson/scenes';
import {FPS, HOLD} from './layout.mjs';

registerRoot(() => <Composition id="film" component={Film} durationInFrames={Math.ceil((take.scenes.at(-1)!.to + HOLD) * FPS)} fps={FPS} width={1920} height={1080} />);
