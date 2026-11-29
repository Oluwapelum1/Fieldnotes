// lib/preference-script.ts — Tiny inline script that runs before first paint.
// It applies the visitor's saved theme + motion choice (or OS preferences on a first visit)
// and sets <html lang/dir> from the URL locale, so there is no flash of the wrong theme.
import { LOCALE_METADATA, SUPPORTED_LOCALES } from './i18n';

export const THEME_STORAGE_KEY = 'fieldnotes:theme';
export const MOTION_STORAGE_KEY = 'fieldnotes:motion';

export function buildPreferenceScript({
  defaultTheme,
  defaultMotion,
}: {
  defaultTheme: 'paper' | 'night';
  defaultMotion: 'full' | 'calm' | 'off';
}): string {
  const locales = Object.fromEntries(
    SUPPORTED_LOCALES.map((l) => [l, [LOCALE_METADATA[l].langTag, LOCALE_METADATA[l].dir]])
  );
  return `(function(){try{var d=document.documentElement;d.classList.add('js');var L=${JSON.stringify(
    locales
  )},seg=location.pathname.split('/')[1],m=L[seg]||L.en;d.lang=m[0];d.dir=m[1];var mm=function(q){return window.matchMedia&&window.matchMedia(q).matches};var t=null,mo=null;try{t=localStorage.getItem(${JSON.stringify(
    THEME_STORAGE_KEY
  )});mo=localStorage.getItem(${JSON.stringify(
    MOTION_STORAGE_KEY
  )});}catch(e){}if(t!=='paper'&&t!=='night'){t=mm('(prefers-color-scheme: dark)')?'night':${JSON.stringify(
    defaultTheme
  )};}if(mo==='full'||mo==='calm'||mo==='off'){d.setAttribute('data-motion-override','true');}else{mo=mm('(prefers-reduced-motion: reduce)')?'off':${JSON.stringify(
    defaultMotion
  )};}d.setAttribute('data-theme',t);d.setAttribute('data-motion',mo);d.style.colorScheme=t==='night'?'dark':'light';}catch(e){}})();`;
}
