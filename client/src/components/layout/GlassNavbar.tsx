import { ArrowUpRight, Menu, ShieldCheck, Ticket, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'

const routeLinks = [
  { label: 'Home', to: '/' },
  { label: 'Book seats', to: '/book' },
]

export function GlassNavbar() {
  const location = useLocation()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const onHome = location.pathname === '/'

  useEffect(() => setOpen(false), [location.pathname, location.hash])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!open) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [open])

  const scrollToAnchor = (id: string) => {
    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return true
    }
    const target = document.getElementById(id)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return true
    }
    return false
  }

  const handleAnchor = (id: string) => {
    setOpen(false)
    if (scrollToAnchor(id)) return
    navigate(`/#${id}`)
    window.setTimeout(() => scrollToAnchor(id), 420)
  }

  const solid = scrolled || !onHome

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
          solid
            ? 'border-b border-white/10 bg-[#0f0d0e]/90 backdrop-blur-md'
            : 'border-b border-transparent bg-transparent'
        }`}
      >
        <nav className="section-shell flex h-[72px] items-center justify-between" aria-label="Main navigation">
          <button
            type="button"
            onClick={() => handleAnchor('top')}
            className="flex items-center gap-3 text-left"
            aria-label="Avichi College of Arts and Science AC Theatre home"
          >
            <span className="grid h-10 w-10 place-items-center rounded-lg border border-champagne/35 bg-white/[0.02] font-display text-xl text-champagne">
              A
            </span>
            <span className="leading-tight">
              <span className="block font-display text-[16px] tracking-[-0.01em] text-ivory">Avichi College</span>
              <span className="block text-[11px] text-oatmeal/55">AC Theatre</span>
            </span>
          </button>

          <div className="hidden shrink-0 items-center gap-7 md:flex">
            {routeLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className="relative whitespace-nowrap py-2 text-[13px] tracking-wide"
                end={link.to === '/'}
              >
                {({ isActive }) => (
                  <span className={isActive ? 'text-ivory' : 'text-oatmeal/65 transition-colors hover:text-ivory'}>
                    {link.label}
                    {isActive && <span className="absolute inset-x-0 -bottom-0.5 h-px bg-champagne" />}
                  </span>
                )}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={() => handleAnchor('experience')}
              className="whitespace-nowrap py-2 text-[13px] tracking-wide text-oatmeal/65 transition-colors hover:text-ivory"
            >
              The experience
            </button>
            <button
              type="button"
              onClick={() => handleAnchor('contact')}
              className="whitespace-nowrap py-2 text-[13px] tracking-wide text-oatmeal/65 transition-colors hover:text-ivory"
            >
              Contact
            </button>
          </div>

          <div className="hidden items-center gap-5 md:flex">
            <NavLink
              to="/admin"
              className="inline-flex items-center gap-2 text-[13px] text-oatmeal/60 transition-colors hover:text-ivory"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin
            </NavLink>
            <button
              type="button"
              onClick={() => navigate('/book')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#e8ddc8] px-4 py-2.5 text-[13px] font-semibold text-[#171314] transition-colors hover:bg-[#f4ebdd]"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              Reserve a seat
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            className="icon-button md:hidden"
            onClick={() => setOpen((current) => !current)}
            aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={open}
            aria-controls="mobile-navigation"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </nav>
      </header>

      {open && (
        <div
          id="mobile-navigation"
          className="fixed inset-0 z-40 flex flex-col bg-[#0f0d0e]/97 px-6 pb-10 pt-28 backdrop-blur-xl md:hidden"
        >
          <div className="flex flex-1 flex-col justify-center gap-1">
            {[
              ...routeLinks,
              { label: 'The experience', to: '#experience' },
              { label: 'Contact', to: '#contact' },
            ].map((link) => {
              if (link.to.startsWith('#')) {
                return (
                  <button
                    key={link.label}
                    type="button"
                    onClick={() => handleAnchor(link.to.slice(1))}
                    className="border-b border-white/10 py-5 text-left font-display text-3xl tracking-[-0.02em] text-ivory"
                  >
                    {link.label}
                  </button>
                )
              }
              return (
                <NavLink
                  key={link.label}
                  to={link.to}
                  end={link.to === '/'}
                  className="border-b border-white/10 py-5 font-display text-3xl tracking-[-0.02em] text-ivory"
                >
                  {link.label}
                </NavLink>
              )
            })}
          </div>
          <div className="grid gap-3">
            <NavLink
              to="/admin"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/15 py-3.5 text-sm text-oatmeal/75"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Admin
            </NavLink>
            <button type="button" onClick={() => navigate('/book')} className="btn-primary w-full">
              <Ticket className="h-4 w-4" aria-hidden="true" />
              Reserve a seat
            </button>
          </div>
        </div>
      )}
    </>
  )
}
