// What a drawn cover shows for a title: its picture, colour, Sanskrit name, book and chapter number.
import { Activity, Baby, Bone, Brain, ChartColumnIncreasing, ClipboardCheck, Compass, Droplets, Eye, Flower2, FlaskConical, HeartPulse, Leaf, MessagesSquare, Microscope, PersonStanding, Pill, Scale, Scissors, ScrollText, ShieldAlert, Soup, Sparkles, Sprout, Stethoscope, Sunrise } from 'lucide-react';

// The first matching line wins, so longer names stand above the words they contain.
const TOPICS = [
  [/demo|guest|orientation/i, Sparkles, 'gold'],
  [/maitri|mentor|preparation|preperation|strategy|guidance/i, Compass, 'indigo'],
  [/q\s*n?\s*&?\s*a\b|question|discussion|session/i, MessagesSquare, 'teal'],
  [/\bpvs\b|vitarka|mock|test|quiz|paper/i, ClipboardCheck, 'plum'],
  [/statistic|research/i, ChartColumnIncreasing, 'indigo'],
  [/anatomy|rachana/i, Bone, 'umber'],
  [/physiology|kriya sh/i, Activity, 'plum'],
  [/pathology/i, Microscope, 'indigo'],
  [/pharma|bhaishajya/i, Pill, 'teal'],
  [/paediatric|pediatric|kaumar|bal\s*rog/i, Baby, 'gold', 'कौमारभृत्य'],
  [/prasuti|stri\s*rog|gyna|obstet/i, HeartPulse, 'plum', 'प्रसूति तन्त्र एवं स्त्री रोग'],
  [/pan?nchakarma|panchkarma/i, Droplets, 'teal', 'पञ्चकर्म'],
  [/shalakya|ophthal/i, Eye, 'indigo', 'शालाक्य तन्त्र'],
  [/shalya|surgery/i, Scissors, 'bronze', 'शल्य तन्त्र'],
  [/kaya\s*chikitsa|medicine/i, Stethoscope, 'forest', 'काय चिकित्सा'],
  [/agad|toxic|forensic/i, ShieldAlert, 'umber', 'अगद तन्त्र'],
  [/swastha|\bpsm\b/i, PersonStanding, 'forest', 'स्वस्थवृत्त'],
  [/dravya\s*guna|medicinal plant/i, Sprout, 'forest', 'द्रव्यगुण विज्ञान'],
  [/rasa\s*sh?astra/i, FlaskConical, 'gold', 'रस शास्त्र'],
  [/\byoga\b/i, Flower2, 'plum', 'योग'],
  [/bhava\s*prakash/i, Leaf, 'forest', 'भावप्रकाश'],
  [/sh?aran?gadhara/i, Soup, 'umber', 'शार्ङ्गधर संहिता'],
  [/sutra/i, ScrollText, 'bronze', 'सूत्र स्थान'],
  [/nidana/i, Microscope, 'indigo', 'निदान स्थान'],
  [/viman/i, Scale, 'teal', 'विमान स्थान'],
  [/sh?are+ra|sh?arira/i, PersonStanding, 'umber', 'शारीर स्थान'],
  [/indriya/i, Brain, 'plum', 'इन्द्रिय स्थान'],
  [/chikitsa/i, Soup, 'forest', 'चिकित्सा स्थान'],
  [/kalpa/i, Leaf, 'teal', 'कल्प स्थान'],
  [/siddhi/i, Sunrise, 'gold', 'सिद्धि स्थान'],
  [/uttara\b/i, Stethoscope, 'indigo', 'उत्तर तन्त्र']
];
const TONES = ['bronze', 'forest', 'indigo', 'plum', 'teal', 'umber', 'gold'];
const BOOKS = [[/charak/i, 'Charaka Samhita'], [/sushrut/i, 'Sushruta Samhita'], [/ashtang/i, 'Ashtanga Hridaya'], [/next\b/i, 'NExT']];

const DATE = /\d{1,2}\s*(?:jan|feb|mar|apr|may|june?|july?|aug|sep|oct|nov|dec)[a-z]*\.?(?:\s*\d{4})?/i;
// Some names carry invisible characters, which would upset the line breaks.
const visible = text => String(text || '').replace(/[\u200b-\u200d\u2060\ufeff]/g, '').trim();

// "Charaka Sutra 4" → 4, "Chikitsa 1.2" → 1.2, "Kalpa 2 - 6" → 2–6. Dates, years and versions such as 3.0 do not count.
function chapterNumber(title) {
  const text = title.replace(DATE, ''), range = text.match(/\b(\d{1,2})\s*(?:-|–|to)\s*(\d{1,2})\b/);
  if (range) return `${range[1]}–${range[2]}`;
  return [...text.matchAll(/(?:^|[^\d.])(\d{1,3}(?:\.[1-9])?)(?![\d.]|\s*(?:st|nd|rd|th)\b)/g)].map(match => match[1]).filter(value => Number(value) > 0 && Number(value) <= 150).pop() || '';
}

export function coverFor(rawTitle, rawNote) {
  const title = visible(rawTitle), note = visible(rawNote), hindi = text => /[\u0900-\u097f]/.test(text);
  const dated = DATE.test(title) && note !== title, about = dated ? `${title} ${note}` : title;
  const [, icon = Flower2, topicTone, sanskrit = ''] = TOPICS.find(([words]) => words.test(about)) || [];
  const number = chapterNumber(title);
  let tone = topicTone;
  // Neighbouring chapters get different colours; an unknown title keeps one colour of its own.
  if (number || !tone) tone = TONES[(Math.max(0, TONES.indexOf(topicTone)) + (number ? parseInt(number, 10) : [...title].reduce((sum, letter) => sum + letter.codePointAt(0), 0))) % TONES.length];
  const line = note !== title && (dated || hindi(note)) ? note : hindi(title) ? '' : sanskrit;
  return { title, icon, tone, number, line, book: dated ? '' : BOOKS.find(([words]) => words.test(title))?.[1] || '' };
}
