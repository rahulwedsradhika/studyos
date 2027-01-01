// Shared building blocks of the student pages: headings, picture cards, rows, search and filters.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight, Search, X } from 'lucide-react';
import { bannerSources } from '../../services/banners';
import '../../styles/studyKit.css';

export const Dot = () => <span className="page-heading-dot" aria-hidden="true" />;

export function BackLink({ to, onClick, children }) {
  const inner = <><ArrowLeft size={15} aria-hidden="true" /> {children}</>;
  return to ? <Link to={to} className="ap-back">{inner}</Link> : <button type="button" className="ap-back" onClick={onClick}>{inner}</button>;
}

export function PageHead({ title, note, children }) {
  return <header className="pm-page-head"><div><h1>{title}<Dot /></h1>{note && <p>{note}</p>}</div>{children}</header>;
}

export function SectionHead({ id, title, link, action }) {
  return <div className="pm-head">
    <h2 id={id}>{title}</h2>
    {link && <Link to={link.to}>{link.label} <ChevronRight size={15} aria-hidden="true" /></Link>}
    {action}
  </div>;
}

/** The banner has writing on it, so the frame takes the picture's own shape and nothing is cut. Very tall or very
 *  wide pictures are shown whole on a blurred copy of themselves. When `img` is missing or broken
 *  `fallback` is used (the chapter's or series' own banner), then a plain cover with the title. */
export function Banner({ img, fallback, title, first = false }) {
  const [failed, setFailed] = useState([]);
  const [shape, setShape] = useState(null);
  const choices = [img, fallback].map(bannerSources).flatMap(({ urls, shape }) => urls.map(url => ({ url, ratio: shape })));
  const choice = choices.find(({ url }) => !failed.includes(url)), source = choice?.url;
  if (source) {
    const loaded = shape?.source === source, ratio = choice.ratio || (loaded ? shape.ratio : 0);
    const odd = ratio > 0 && (ratio < 1.2 || ratio > 2);
    return <div className={`cb${loaded ? '' : ' is-waiting'}`} style={ratio ? { aspectRatio: Math.min(2, Math.max(1.2, ratio)) } : undefined}>
      {odd && <img className="cb-blur" src={source} alt="" aria-hidden="true" />}
      <img className={odd ? 'is-whole' : undefined} src={source} alt="" loading={first ? 'eager' : 'lazy'} fetchPriority={first ? 'high' : undefined} decoding="async"
        onLoad={event => { const { naturalWidth: w, naturalHeight: h } = event.currentTarget; if (h) setShape({ source, ratio: w / h }); }}
        onError={() => setFailed(list => [...list, source])} />
    </div>;
  }
  return <div className="cb cb-house" aria-hidden="true">
    <svg className="cb-leaf" viewBox="0 0 120 120"><path d="M20 104C20 52 52 18 106 14c-2 54-36 88-86 90Zm0 0 58-58" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
    <span className="cb-title">{title}</span>
  </div>;
}

/** The whole card is one link. */
export function PictureCard({ to, onClick, img, fallback, eyebrow, title, note, meta, action = 'Open', current = false, index = 0 }) {
  return <article className={`cc ap-rise${current ? ' is-current' : ''}`} aria-current={current ? 'true' : undefined} style={{ '--i': Math.min(index, 8) }}>
    <Banner img={img} fallback={fallback} title={title} first={index < 2} />
    <div className="cc-body">
      {eyebrow && <p className="cc-eyebrow">{eyebrow}</p>}
      <h3 className="cc-title">{to ? <Link to={to} className="cc-link">{title}</Link> : <button type="button" className="cc-link" onClick={onClick}>{title}</button>}</h3>
      {note && <p className="cc-note">{note}</p>}
      <div className="cc-foot"><span className="cc-meta">{meta}</span><span className="cc-go">{action} <ChevronRight size={15} aria-hidden="true" /></span></div>
    </div>
  </article>;
}

/** A list row with a small picture, number or icon in front. */
export function Row({ to, onClick, icon: Icon, number, tone = 'lec', title, note, end, current = false, index = 0 }) {
  const inner = <>
    <span className={`fd-icon is-auto is-${tone}`} aria-hidden="true">{Icon ? <Icon size={20} /> : number}</span>
    <span className="fd-text"><span className="fd-title">{title}</span>{note && <span className="fd-sub">{note}</span>}</span>
    <span className="fd-end" aria-hidden="true">{end || <ChevronRight size={18} />}</span>
  </>;
  const shared = { className: 'fd ap-rise', style: { '--i': Math.min(index, 8) }, 'aria-current': current ? 'true' : undefined };
  return to ? <Link to={to} {...shared}>{inner}</Link> : <button type="button" onClick={onClick} {...shared}>{inner}</button>;
}

export function SearchBox({ value, onChange, placeholder }) {
  return <div className="pm-search">
    <Search size={18} aria-hidden="true" />
    <input type="search" value={value} onChange={event => onChange(event.target.value)} placeholder={placeholder} aria-label={placeholder} />
    {value && <button type="button" onClick={() => onChange('')} aria-label="Clear search"><X size={16} /></button>}
  </div>;
}

export function Empty({ icon: Icon, title, note, children }) {
  return <div className="plx-empty">{Icon && <span aria-hidden="true"><Icon size={22} /></span>}<strong>{title}</strong>{note && <small>{note}</small>}{children}</div>;
}
