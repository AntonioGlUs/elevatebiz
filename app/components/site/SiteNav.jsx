'use client'

import { useEffect, useState } from 'react'
import { NAV_DATA } from '@/lib/content'
import { BOOK_CALL_HREF, COMING_SOON_HREF } from '../constants'

const PHONE = '+1 650 690 8587'
const PHONE_SHOWN = '+1 (650) 690 8587' // how the number is written on the button
// The call button is one more contact channel: it shows the number, and on hover a robot says a virtual assistant answers 24/7
const CALL_TEXT = { en: 'Call us', es: 'Llámanos' } // only for screen readers
const CALL_HOVER = { en: 'Virtual assistant 24/7', es: 'Asistente virtual 24/7' } // shown in place of the number on hover
const BRAND_NAME = 'ElevateBiz'

// Hand-drawn neon note that points at the Demos menu when the page loads, then fades away
const DEMOS_INDEX = NAV_DATA.findIndex((menu) => menu.label.en === 'Demos')
const CALLOUT_DELAY = 1400 // ms after load, once the hero has finished its entrance
const CALLOUT_TIME = 7000 // ms it stays on screen
const CALLOUT_FADE = 600 // ms, matches the fade-out in the CSS
const CALLOUT_TEXT = {
  en: 'Check out our demos for hands-on examples of AI in your business',
  es: 'Revisa nuestros demos para ejemplos prácticos de la IA en tu negocio',
}

function DemosCallout({ lang, leaving }) {
  return (
    <span className={`nb-callout${leaving ? ' nb-callout-leaving' : ''}`} aria-hidden="true">
      <svg className="nb-callout-ring" width="130" height="64" viewBox="0 0 130 64" fill="none">
        <path pathLength="1" d="M30 12C60 2 112 6 122 28C130 50 90 60 58 59C26 58 4 48 8 30C11 14 44 6 84 9" />
      </svg>
      <svg className="nb-callout-arrow" width="60" height="56" viewBox="0 0 90 84" fill="none">
        <path pathLength="1" d="M72 78C68 48 48 23 14 12" />
        <path pathLength="1" className="nb-callout-head" d="M23.7 23.4L14 12L28.5 8.3" />
      </svg>
      <span className="nb-callout-text">{CALLOUT_TEXT[lang] ?? CALLOUT_TEXT.en}</span>
    </span>
  )
}

function Chevron({ open }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5e6d64" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={open ? 'nb-chevron nb-chevron-open' : 'nb-chevron'}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

function PhoneIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#007a73" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.68 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.32 1.85.55 2.81.68A2 2 0 0 1 22 16.92Z" />
    </svg>
  )
}

function CallLabel({ lang }) {
  return (
    // Both versions share one grid cell, so the button keeps its size; hovering swaps which one is visible
    <span className="nb-call-swap">
      <span className="nb-call-a">
        <PhoneIcon />
        <span className="nb-phone-text">{PHONE_SHOWN}</span>
      </span>
      <span className="nb-call-b" aria-hidden="true">
        <PhoneIcon />
        {CALL_HOVER[lang] ?? CALL_HOVER.en}
      </span>
    </span>
  )
}

// Saves the visitor's language choice before the link opens the other version (read by the script in app/layout.tsx)
function rememberLang(code) {
  try {
    localStorage.setItem('eb-lang', code)
  } catch {
    /* private mode: the choice just won't be remembered */
  }
}

// Floating nav: a transparent bar over the photo at the top; a full-width white bar once the page scrolls
export default function NavBar({ t, lang, annVisible, annHeight }) {
  const [scrolled, setScrolled] = useState(false)
  const [openMenu, setOpenMenu] = useState(null)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [callout, setCallout] = useState('off') // 'off' | 'on' | 'leaving'

  useEffect(() => {
    const timers = [
      setTimeout(() => setCallout('on'), CALLOUT_DELAY),
      setTimeout(() => setCallout('leaving'), CALLOUT_DELAY + CALLOUT_TIME),
      setTimeout(() => setCallout('off'), CALLOUT_DELAY + CALLOUT_TIME + CALLOUT_FADE),
    ]
    return () => timers.forEach(clearTimeout)
  }, [])

  // Gone at once if the visitor scrolls or opens a menu
  const showCallout = callout !== 'off' && !scrolled && openMenu === null

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // An open dropdown closes when the visitor clicks outside of it, or presses Escape
  useEffect(() => {
    if (openMenu === null) return
    const onPointerDown = (e) => {
      if (!e.target.closest('.nb-menu, .nb-mobile-menu')) setOpenMenu(null)
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setOpenMenu(null)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [openMenu])

  // The mobile (hamburger) panel also closes when the visitor taps outside of it (the burger button itself toggles it)
  useEffect(() => {
    if (!mobileNavOpen) return
    const onPointerDown = (e) => {
      if (!e.target.closest('.nb-mobile-panel, .nb-burger')) {
        setMobileNavOpen(false)
        setOpenMenu(null)
      }
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileNavOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [mobileNavOpen])

  const top = scrolled ? '0' :`${annVisible ? Math.max(42, annHeight + 3) : 42}px`

  // "More" shares openMenu with the other menus, so only one dropdown is open at a time
  const MORE = -1
  const moreOpen = openMenu === MORE

  const menus = NAV_DATA.map((menu, i) => ({
    label: menu.label[lang],
    open: openMenu === i,
    // Menus without `items` are direct links (no dropdown)
    href: menu.items ? null : (menu.href ?? COMING_SOON_HREF),
    items: (menu.items ?? []).map((it) => ({ text: it[lang], href: it.href ?? COMING_SOON_HREF })),
    toggle: () => setOpenMenu(openMenu === i ? null : i),
  }))

  const langClass = (code) => `nb-lang-button${lang === code ? ' nb-lang-button-active' : ''}`

  return (
    <div className={`eb-nav-wrap${scrolled ? '' : ' eb-nav-float'} nb-wrap${scrolled ? ' nb-wrap-scrolled' : ''}`} style={{ top }}>
      <div className={`eb-nav-bar${scrolled ? ' is-scrolled' : ''} nb-bar ${scrolled ? 'nb-bar-scrolled' : 'nb-bar-top'}`}>
        <a className="nb-brand" href="#top">
          <img src="/images/logo-icon-v2.webp" alt="" width="128" height="128" className="nb-logo" />
          <span className="nb-brand-name">{BRAND_NAME}</span>
        </a>

        <div className="eb-nav-menus nb-menus">
          {menus.map((menu, i) => (
            <div key={i} className={`eb-nav-m${i} nb-menu`}>
              {menu.href ? (
                <a href={menu.href} className="nb-menu-button" style={{ textDecoration: 'none' }}>
                  <span>{menu.label}</span>
                </a>
              ) : (
                <button type="button" onClick={menu.toggle} aria-expanded={menu.open} className="nb-menu-button">
                  <span>{menu.label}</span>
                  <Chevron open={menu.open} />
                </button>
              )}
              {i === DEMOS_INDEX && showCallout && <DemosCallout lang={lang} leaving={callout === 'leaving'} />}
              {menu.open && (
                <div className={`nb-dropdown${menu.items.length > 8 ? ' nb-dropdown-grid' : ''}`}>
                  {menu.items.map((item, j) => (
                    <a key={j} href={item.href} onClick={() => setOpenMenu(null)} className="nb-dropdown-link">
                      {item.text}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}

          {/* Menus that don't fit are collapsed here, in order */}
          <div className="eb-nav-more nb-menu">
            <button type="button" onClick={() => setOpenMenu(moreOpen ? null : MORE)} aria-expanded={moreOpen} className="nb-menu-button">
              <span>{lang === 'es' ? 'Más' : 'More'}</span>
              <Chevron open={moreOpen} />
            </button>
            {moreOpen && (
              <div className="nb-dropdown nb-more-dropdown">
                {menus.map((menu, i) => (
                  <div key={i} className={`eb-more-g${i}`}>
                    {menu.href ? (
                      <a href={menu.href} onClick={() => setOpenMenu(null)} className="nb-dropdown-link">
                        {menu.label}
                      </a>
                    ) : (
                      <p className="nb-more-label">{menu.label}</p>
                    )}
                    {menu.items.map((item, j) => (
                      <a key={j} href={item.href} onClick={() => setOpenMenu(null)} className="nb-dropdown-link">
                        {item.text}
                      </a>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="nb-actions">
          {/* One toggle: a press anywhere on it switches to the other language. Each language has its own URL, so search engines can index both */}
          <a
            href={lang === 'en' ? '/es/' : '/'}
            hrefLang={lang === 'en' ? 'es' : 'en'}
            onClick={() => rememberLang(lang === 'en' ? 'es' : 'en')}
            className="nb-lang-toggle"
            aria-label={lang === 'en' ? 'Cambiar a español' : 'Switch to English'}
          >
            <span className={langClass('en')}>EN</span>
            <span className={langClass('es')}>ES</span>
          </a>
          <a href="tel:+16506908587" className="eb-nav-phone nb-phone" aria-label={`${CALL_TEXT[lang] ?? CALL_TEXT.en}: ${PHONE}`}>
            <CallLabel lang={lang} />
          </a>
          {/* The Onboarding link (to /onboarding/) is hidden until that area is ready to launch */}
          <a href={BOOK_CALL_HREF} data-book className="eb-nav-book nb-book">
            {t.navBookCall}
          </a>
          <button type="button" className="eb-nav-burger nb-burger" onClick={() => setMobileNavOpen((o) => !o)} aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileNavOpen}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              {mobileNavOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu panel (only shown on small screens) */}
      {mobileNavOpen && (
        <div className="eb-mobile-panel nb-mobile-panel">
          {menus.map((menu, i) => (
            <div key={i} className="nb-mobile-menu">
              {menu.href ? (
                <a href={menu.href} onClick={() => setMobileNavOpen(false)} className="nb-mobile-menu-button" style={{ textDecoration: 'none' }}>
                  <span>{menu.label}</span>
                </a>
              ) : (
                <button type="button" onClick={menu.toggle} aria-expanded={menu.open} className="nb-mobile-menu-button">
                  <span>{menu.label}</span>
                  <Chevron open={menu.open} />
                </button>
              )}
              {menu.open && (
                <div className="nb-mobile-items">
                  {menu.items.map((item, j) => (
                    <a key={j} href={item.href} onClick={() => setMobileNavOpen(false)} className="nb-mobile-link">
                      {item.text}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ))}
          <a href="tel:+16506908587" className="nb-mobile-phone" aria-label={`${CALL_TEXT[lang] ?? CALL_TEXT.en}: ${PHONE}`}>
            <CallLabel lang={lang} />
          </a>
          <a href={BOOK_CALL_HREF} data-book onClick={() => setMobileNavOpen(false)} className="nb-mobile-book">
            {t.navBookCall}
          </a>
        </div>
      )}
    </div>
  )
}
