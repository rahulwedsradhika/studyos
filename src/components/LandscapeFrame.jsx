// The lecture's 16:9 frame. Bunny's control bar needs about 420px: on a narrower phone the player is drawn at
// 420px and scaled down to the screen, so Play/Pause and the other buttons are never cut off at the edge.
// Full screen is Bunny's own button; importing fullscreenRotate turns phones sideways when it is used.
import React, { useEffect, useRef, useState } from 'react';
import '../services/fullscreenRotate';

const PLAYER_MIN_WIDTH = 420;

export default function LandscapeFrame({ children, style }) {
  const box = useRef(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const element = box.current;
    if (!element || typeof ResizeObserver !== 'function') return undefined;
    const measure = () => { if (element.clientWidth) setScale(Math.min(1, element.clientWidth / PLAYER_MIN_WIDTH)); };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return <div ref={box} className="lf-frame video-player-container" style={{ ...style, '--player-scale': scale }}>{children}</div>;
}
