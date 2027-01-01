// One list of student sections, shared by the bottom bar, the ☰ menu and the desktop sidebar.
import { House, BookOpenText, GraduationCap, Radio, Bookmark, ChartNoAxesColumnIncreasing, ListTodo, CreditCard, UserRound, Settings } from 'lucide-react';

export const MAIN_LINKS = [
  { label: 'Home', to: '/app', icon: House },
  { label: 'Courses', to: '/courses', icon: BookOpenText },
  { label: 'Tests', to: '/tests', icon: GraduationCap },
  { label: 'Live', to: '/learn-live', icon: Radio }
];
export const STUDY_LINKS = [
  { label: 'Saved questions', to: '/bookmarks', icon: Bookmark },
  { label: 'Performance', to: '/performance', icon: ChartNoAxesColumnIncreasing },
  { label: 'My tasks', to: '/tasks', icon: ListTodo }
];
export const ACCOUNT_LINKS = [
  { label: 'Membership', to: '/membership', icon: CreditCard },
  { label: 'Profile', to: '/profile', icon: UserRound },
  { label: 'Settings', to: '/settings', icon: Settings }
];

/** Is this page part of the section behind `to`? Follows deep links: course → subject → chapter → lecture. */
export function isSectionActive(pathname, to) {
  if (to === '/app') return ['/', '/app', '/dashboard', '/student', '/student/dashboard'].includes(pathname);
  if (to === '/courses') return /^\/(courses|course|learn|subjects|chapters|lesson|course-category)(\/|$)/.test(pathname) ||
    /^\/student\/(chapter-details|mycourse|mysubject|mychapter)(\/|$)/.test(pathname);
  if (to === '/tests') return /^\/(tests|practice|exam)(\/|$)/.test(pathname);
  if (to === '/learn-live') return /^\/(learn-live|student\/learn-live)(\/|$)/.test(pathname);
  return pathname === to || pathname.startsWith(to + '/');
}
