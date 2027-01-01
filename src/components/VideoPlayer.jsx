import { ArrowLeft, ArrowRight, Clock, ExternalLink, Maximize, RotateCw, UserRound } from 'lucide-react';
import NoteActions from './NoteActions';
import LandscapeFrame from './LandscapeFrame';
import React, { useEffect, useRef, useState } from 'react';
import {
  normalizeVideoSource,
  BUNNY_STREAM_LIBRARY_ID
} from '../utils/videoSourceNormalization';
import {
  isAppleTouchDevice,
  getAppleLectureLaunchUrl,
  getCompatibleBunnyEmbedUrl,
} from '../utils/appleVideoCompatibility';
import { readBunnyPlayerEvent, canOpenVideoInBrowser } from '../utils/embeddedVideoHealth';

/**
 * Apple touch devices open a no-referrer browser link; other devices stay embedded.
 */
export default function VideoPlayer({
  src = '',
  secureEmbedUrl = '',
  directPlayUrl = '',
  bunnyId = '',
  title = 'Ayurveda Lecture',
  lessonId = 'demo_lesson',
  notesUrl = '',
  noteId = '',
  noteTitle = 'Lecture notes',
  durationStr = '',
  faculty = '',
  onPlayback,
  onNext,
  onPrev,
  hasNext = false,
  hasPrev = false,
  nextTitle = '',
  prevTitle = '',
  position = ''
}) {
  const [reloadCount, setReloadCount] = useState(0);
  const iframeRef = useRef(null);
  const frameRef = useRef(null);
  const playbackRef = useRef(onPlayback);
  playbackRef.current = onPlayback;
  const lastActivityRef = useRef(0);
  const [playerStatus, setPlayerStatus] = useState('loading');
  const normalized = normalizeVideoSource({
    secureEmbedUrl,
    directPlayUrl,
    src,
    bunnyId,
    libraryId: BUNNY_STREAM_LIBRARY_ID
  });
  const embeddedUrl = normalized.type === 'embed'
    ? getCompatibleBunnyEmbedUrl(normalized.url)
    : '';
  const directPlayerUrl = getAppleLectureLaunchUrl({secureEmbedUrl, src,
    directPlayUrl, bunnyId: normalized.bunnyId || bunnyId, libraryId: BUNNY_STREAM_LIBRARY_ID});
  const canOpenBrowser = canOpenVideoInBrowser(directPlayerUrl);
  const externalPlaybackUrl = typeof navigator !== 'undefined' && isAppleTouchDevice(navigator) && normalized.type === 'embed'
    ? directPlayerUrl : '';

  useEffect(() => {
    setReloadCount(0);
    lastActivityRef.current = 0;
  }, [lessonId, embeddedUrl]);

  // Cross-origin iframe.onload does not indicate successful playback. Bunny's
  // player.js messaging provides ready/play/error events. A missing response
  // after the watchdog is an *unconfirmed load*, not a proven HTTP 403.
  useEffect(() => {
    setPlayerStatus('loading');
    if (normalized.type !== 'embed' || !embeddedUrl || !iframeRef.current ||
        typeof window === 'undefined') return undefined;

    const frame = iframeRef.current;
    let expectedOrigin;
    try { expectedOrigin = new URL(embeddedUrl).origin; }
    catch { setPlayerStatus('failed'); return undefined; }

    let active = true;
    function subscribe() {
      for (const eventName of ['play', 'timeupdate', 'error']) {
        frame.contentWindow?.postMessage(JSON.stringify({
          context: 'player.js', version: '0.0.11', method: 'addEventListener',
          value: eventName, listener: `lecture-${eventName}`
        }), expectedOrigin);
      }
    }
    subscribe();
    const watchdog = window.setTimeout(() => {
      if (active) setPlayerStatus(prev => prev === 'loading' ? 'timeout' : prev);
    }, 18000);

    function handleMessage(event) {
      const message = readBunnyPlayerEvent(event, frame.contentWindow, expectedOrigin);
      if (!message || !active) return;
      if (message.event === 'ready') subscribe();
      if (message.event === 'play' || message.event === 'timeupdate') {
        const now = Date.now();
        if (message.event === 'play' || now - lastActivityRef.current > 15000) {
          lastActivityRef.current = now;
          playbackRef.current?.(message.value?.seconds);
        }
      }
      if (['ready', 'getPaused', 'play', 'timeupdate', 'progress'].includes(message.event)) {
        window.clearTimeout(watchdog);
        setPlayerStatus('ready');
      } else if (message.event === 'error' && message.value?.code !== 2) {
        window.clearTimeout(watchdog);
        setPlayerStatus('failed');
      }
    }
    window.addEventListener('message', handleMessage);
    return () => {
      active = false;
      window.clearTimeout(watchdog);
      window.removeEventListener('message', handleMessage);
    };
  }, [lessonId, embeddedUrl, reloadCount, normalized.type]);

  function registerPlayerEvents(event) {
    // Request only documented diagnostics; never attempt remote playback or
    // alter Bunny authorization. Ignore failures on legacy unsupported players.
    const frame = event.currentTarget;
    let targetOrigin;
    try { targetOrigin = new URL(embeddedUrl).origin; }
    catch { return; }
    const frameWindow = frame.contentWindow;
    if (!frameWindow) return;
    for (const eventName of ['play', 'timeupdate', 'error']) {
      frameWindow.postMessage(JSON.stringify({
        context: 'player.js', version: '0.0.11', method: 'addEventListener', value: eventName,
        listener: `lecture-${eventName}`
      }), targetOrigin);
    }
    frameWindow.postMessage(JSON.stringify({
      context: 'player.js', version: '0.0.11', method: 'getPaused'
    }), targetOrigin);
  }

  function reloadPlayer() {
    setPlayerStatus('loading');
    setReloadCount(count => count + 1);
  }

  return (
    <div className="w-100">
      <div className="lp-stage">
      <LandscapeFrame ref={frameRef} style={{ minHeight: externalPlaybackUrl ? 210 : 0 }}>
        {externalPlaybackUrl ? (
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3 text-center" style={{color:'#f5f3ef',gap:12}}>
            <a href={externalPlaybackUrl} target="_self" rel="noopener noreferrer" referrerPolicy="no-referrer"
              className="editorial-btn editorial-btn-primary" aria-label={'Play lecture in browser: '+title}>Play lecture in browser</a>
            <p style={{color:'#d0cac2',fontSize:14,margin:0,maxWidth:420}}>Opens this lecture in the current browser tab. Use Back to return to your notes and next lesson.</p>
          </div>
        ) : normalized.type === 'embed' && embeddedUrl ? (
          <iframe
            ref={iframeRef}
            key={lessonId + '-' + embeddedUrl + '-' + reloadCount}
            src={embeddedUrl}
            className="w-100 h-100 border-0 position-absolute top-0 start-0 active-lecture-iframe"
            title={title}
            loading="eager"
            onLoad={registerPlayerEvents}
            onError={() => setPlayerStatus('failed')}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen; accelerometer; gyroscope"
            allowFullScreen
            referrerPolicy="no-referrer"
          />
        ) : normalized.type === 'native' && normalized.url ? (
          <video
            key={lessonId + '-' + normalized.url + '-' + reloadCount}
            src={normalized.url}
            controls
            playsInline
            onPlay={event => playbackRef.current?.(event.currentTarget.currentTime)}
            onTimeUpdate={event => {
              if (Date.now() - lastActivityRef.current > 15000) {
                lastActivityRef.current = Date.now();
                playbackRef.current?.(event.currentTarget.currentTime);
              }
            }}
            preload="metadata"
            className="w-100 h-100"
            style={{ width: '100%', height: '100%', display: 'block', objectFit: 'contain' }}
            onEnded={() => { if (onNext) onNext(); }}
          >
            Your browser does not support this lecture format.
          </video>
        ) : (
          <div className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center p-4 text-center"
            role="status" style={{ backgroundColor: '#17191b', color: '#f5f3ef' }}>
            <i className="fa-solid fa-video-slash fa-2x mb-2" aria-hidden="true" />
            <h3 className="h6 mb-2" style={{ color: '#f5f3ef' }}>No video available for this lecture</h3>
            <p className="small mb-0" style={{ color: '#d0cac2' }}>Please select another lecture or contact support.</p>
          </div>
        )}
      </LandscapeFrame>
      </div>

      {!externalPlaybackUrl && (normalized.type === 'embed' || normalized.type === 'native') && (
        <div className="lp-tools">
          {(playerStatus === 'failed' || playerStatus === 'timeout') && normalized.type === 'embed' && (
            <p className="lp-status" role="status">
              {playerStatus === 'failed' ? 'The video reported a playback problem. Reload it to try again.'
                : 'The video is taking long to load. Check your internet, then reload it.'}
            </p>
          )}
          <button type="button" className="lp-tool is-main" onClick={() => frameRef.current?.enter()}>
            <Maximize size={17} aria-hidden="true" />Full screen
          </button>
          <button type="button" className="lp-tool" aria-label={'Reload embedded video: ' + title} title="Reload video" onClick={reloadPlayer}>
            <RotateCw size={17} aria-hidden="true" /><span>Reload video</span>
          </button>
          {canOpenBrowser && (
            <a className="lp-tool" href={directPlayerUrl} title="Open Video in Browser"
              target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer"
              aria-label={'Open lecture in browser: ' + title}>
              <ExternalLink size={17} aria-hidden="true" /><span>Open Video in Browser</span>
            </a>
          )}
        </div>
      )}

      <section className="plx-card" aria-label="About this lecture">
        {position && <p className="cc-eyebrow">{position}</p>}
        <h2 className="plx-title">{title}</h2>
        {(faculty || durationStr) && <div className="plx-chips">
          {faculty && <span><UserRound size={13} aria-hidden="true" />{faculty}</span>}
          {durationStr && <span><Clock size={13} aria-hidden="true" />{durationStr}</span>}
        </div>}
        {noteId && <NoteActions noteId={noteId} title={noteTitle} />}
        {(hasPrev || hasNext) && <div className="plx-nav">
          {hasPrev && <button type="button" onClick={onPrev} className="plx-step is-prev">
            <ArrowLeft size={17} aria-hidden="true" /><span><small>Previous</small><strong>{prevTitle || 'Previous lecture'}</strong></span>
          </button>}
          {hasNext && <button type="button" onClick={onNext} className="plx-step is-next">
            <span><small>Up next</small><strong>{nextTitle || 'Next lecture'}</strong></span><ArrowRight size={17} aria-hidden="true" />
          </button>}
        </div>}
      </section>
    </div>
  );
}
