// Inside Telegram only: its Back button, its bar colours, a question before closing a running test, and a lecture that
// fills the screen when the phone is turned sideways.
import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { onTelegram, tell } from '../services/telegram';

const FIRST_PAGES = ['/', '/login', '/app', '/dashboard', '/student', '/student/dashboard'];

export default function TelegramBridge() {
  const { pathname } = useLocation();
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const color = resolvedTheme === 'dark' ? '#151617' : '#f8f7f4';
    tell('web_app_set_header_color', { color }, '6.9');
    tell('web_app_set_background_color', { color }, '6.1');
    tell('web_app_set_bottom_bar_color', { color }, '7.10');
  }, [resolvedTheme]);

  useEffect(() => {
    tell('web_app_setup_back_button', { is_visible: !FIRST_PAGES.includes(pathname) }, '6.1');
    tell('web_app_setup_closing_behavior', { need_confirmation: /\/exam(-mode)?\/(?!result)/.test(pathname) }, '6.2');
  }, [pathname]);

  useEffect(() => onTelegram('back_button_pressed', () => {
    const state = window.history.state;
    if (state?.idx > 0 || state?.noteReader) window.history.back();
    else window.location.hash = '#/app';
  }), []);

  useEffect(() => {
    const sideways = window.matchMedia('(orientation:landscape) and (max-height:500px) and (pointer:coarse)');
    let filled = false;
    const turn = () => {
      const fill = sideways.matches && Boolean(document.querySelector('html:not(.nr-open) .lf-frame>iframe')) /* not while notes are open */;
      if (fill === filled) return;
      filled = fill;
      tell(fill ? 'web_app_request_fullscreen' : 'web_app_exit_fullscreen', '', '8.0');
    };
    sideways.addEventListener('change', turn);
    return () => { sideways.removeEventListener('change', turn); if (filled) tell('web_app_exit_fullscreen', '', '8.0'); };
  }, [pathname]);
  return null;
}
