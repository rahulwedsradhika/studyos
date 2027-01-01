// The lecture's 16:9 frame.
// 1. Bunny's control bar needs about 420px. On a narrower phone the player is drawn at 420px and
//    scaled down to the screen, so Play/Pause and the other buttons are never cut off at the edge.
// 2. Full screen is sideways on phones: real full screen plus rotation where the browser allows it,
//    otherwise the frame covers the page and is turned by 90 degrees. There is no exit button of our own:
//    Bunny's full screen icon, the phone's Back button and Escape all leave it.
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { enterFullscreen, exitFullscreen, fsElement } from '../services/fullscreenRotate';

const PLAYER_MIN_WIDTH = 420;

const LandscapeFrame = forwardRef(function LandscapeFrame({ children, className = '', style }, ref) {
  const box = useRef(null);
  const [mode, setMode] = useState(null); // null | 'native' | 'turned'
  const [scale, setScale] = useState(1);
  const current = useRef(null);
  const leaving = useRef(false);
  current.current = mode;

  useEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return undefined;
    const measure = () => { if (element.clientWidth) setScale(Math.min(1, element.clientWidth / PLAYER_MIN_WIDTH)); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const enter = useCallback(async () => setMode(await enterFullscreen(box.current) ? 'native' : 'turned'), []);
  const exit = useCallback(() => { leaving.current = Boolean(fsElement()); exitFullscreen(); setMode(null); }, []);
  useImperativeHandle(ref, () => ({ enter, exit }), [enter, exit]);

  useEffect(() => {
    const changed = () => {
      const element = fsElement();
      if (!element) {
        leaving.current = false;
        if (current.current === 'native') setMode(null);
      } else if (leaving.current) {
        exitFullscreen(); // the frame was full screen underneath the video: leave that as well
      } else if (element === box.current) {
        setMode('native');
      } else if (current.current && box.current?.contains(element)) {
        exit(); // Bunny's full screen icon was pressed while already full screen: the student wants out
      }
    };
    document.addEventListener('fullscreenchange', changed);
    document.addEventListener('webkitfullscreenchange', changed);
    return () => {
      document.removeEventListener('fullscreenchange', changed);
      document.removeEventListener('webkitfullscreenchange', changed);
    };
  }, [exit]);

  useEffect(() => {
    if (mode !== 'turned') return undefined;
    const key = event => { if (event.key === 'Escape') exit(); };
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Back leaves full screen instead of the lecture.
    let backUsed = false;
    const back = () => { backUsed = true; setMode(null); };
    window.history.pushState(window.history.state, '', window.location.href);
    window.addEventListener('popstate', back);
    document.addEventListener('keydown', key);
    return () => {
      document.body.style.overflow = overflow;
      window.removeEventListener('popstate', back);
      document.removeEventListener('keydown', key);
      if (!backUsed) window.history.back();
    };
  }, [mode, exit]);

  return (
    <div ref={box} className={`lf-frame video-player-container${mode ? ' is-full' : ''}${mode === 'turned' ? ' is-turned' : ''} ${className}`}
      style={{ ...style, '--player-scale': scale }}>
      {children}
      {mode === 'turned' && <span className="lf-hint" role="status">Press Back to leave full screen</span>}
    </div>
  );
});

export default LandscapeFrame;
