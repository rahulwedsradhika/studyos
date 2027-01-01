import React, { useRef } from 'react';
import { Expand, FileText, Play, UserRound, X } from 'lucide-react';
import { bannerSources } from '../../services/banners';
import { coverFor } from '../../services/coverTopics';
import { Banner } from './StudyKit';
import { Emblem } from './Cover';

/** One short banner for the whole chapter: its name, teacher and counts, with the chapter's picture beside them. */
export default function ChapterHero({ chapter, lectures, notes }) {
  const title = chapter?.name || 'Chapter', note = chapter?.desc || chapter?.description || '';
  const { icon, tone, number, line: named } = coverFor(title, note);
  const view = useRef(null), own = bannerSources(chapter?.img), picture = own.urls.length > 0;
  const line = note && note.trim() !== title.trim() ? note : named, teacher = (chapter?.faculty || '').trim();
  return <header className={`hero cv cv-${tone}`}>
    <div className="hero-text">
      <h1>{title}</h1>
      {line && <p className="cv-sa">{line}</p>}
      <div className="hero-facts">
        {teacher.length > 1 && <span><UserRound size={13} aria-hidden="true" />{teacher}</span>}
        {lectures > 0 && <span><Play size={13} aria-hidden="true" />{lectures} {lectures === 1 ? 'lecture' : 'lectures'}</span>}
        {notes > 0 && <span><FileText size={13} aria-hidden="true" />{notes} {notes === 1 ? 'note' : 'notes'}</span>}
      </div>
    </div>
    {picture ? <>
      <button type="button" className="hero-art" aria-label="See the chapter banner in full size" data-sound="open" onClick={() => view.current?.showModal()}>
        <Banner img={chapter.img} title={title} note={note} first /><span className="hero-zoom" aria-hidden="true"><Expand size={13} /></span>
      </button>
      <dialog ref={view} className="hero-view" aria-label={`${title} banner`} onClick={() => view.current.close()}>
        <Banner img={chapter.img} title={title} note={note} first />
        <button type="button" aria-label="Close banner"><X size={20} /></button>
      </dialog>
    </> : <Emblem icon={icon} number={number} />}
  </header>;
}
