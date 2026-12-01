import { AnimatePresence, motion } from 'framer-motion'
import { Menu, ShieldCheck, Ticket, X } from 'lucide-react'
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

  useEffect(() => setOpen(false), [location.pathname, location.hash])

  const scrollToAnchor = (id: string) => {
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
    if (location.pathname === '/') {
      navigate(`/book#${id}`)
    } else {
      navigate(`/#${id}`)
    }
  }

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm transition-colors ${
      isActive ? 'text-plum' : 'text-[#5e554a] hover:text-[#1f1b16]'
    }`

  return (
    <header className="glass-nav sticky top-0 z-50 w-full">
      <nav className="section-shell flex h-16 items-center justify-between" aria-label="Main navigation">
        <button
          type="button"
          onClick={() => handleAnchor('top')}
          className="flex items-center gap-3 rounded-lg text-left"
          aria-label="Avichi College of Arts and Science AC Theatre home"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-plum font-display text-xl text-white">A</span>
          <span className="hidden leading-tight sm:block">
            <span className="block font-display text-lg text-[#1f1b16]">Avichi College</span>
            <span className="block text-[11px] text-[#7b7266]">of Arts and Science · AC Theatre</span>
          </span>
        </button>

        <div className="hidden items-center gap-1 md:flex">
          {routeLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass} end={link.to === '/'}>
              {({ isActive }) => (
                <span className="relative inline-flex flex-col items-center py-0.5">
                  <span>{link.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="nav-active-underline"
                      className="absolute -bottom-1.5 h-[2px] w-full rounded-full bg-plum"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    />
                  )}
                </span>
              )}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => handleAnchor('contact')}
            className="rounded-lg px-3 py-2 text-sm text-[#5e554a] transition-colors hover:text-[#1f1b16]"
          >
            Contact
          </button>
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <NavLink
            to="/admin"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-[#5e554a] transition-colors hover:text-[#1f1b16]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Admin
          </NavLink>
          <motion.button
            type="button"
            whileHover={{ scale: 1.02, y: -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 450, damping: 28 }}
            onClick={() => navigate('/book')}
            className="inline-flex items-center gap-2 rounded-lg bg-plum px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-plum-deep"
          >
            <Ticket className="h-4 w-4" aria-hidden="true" />
            Book seats
          </motion.button>
        </div>

        <button
          type="button"
          className="rounded-lg p-2 text-[#5e554a] transition-colors hover:bg-[#f4f0ea] md:hidden"
          onClick={() => setOpen((current) => !current)}
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="border-t border-[#1f1b16]/10 bg-white md:hidden"
          >
            <div className="section-shell flex flex-col gap-1 py-3">
              {routeLinks.map((link) => (
                <NavLink key={link.to} to={link.to} className={linkClass}>
                  {link.label}
                </NavLink>
              ))}
              <button
                type="button"
                onClick={() => handleAnchor('contact')}
                className="rounded-lg px-3 py-2 text-left text-sm text-[#5e554a] transition-colors hover:text-[#1f1b16]"
              >
                Contact
              </button>
              <NavLink to="/admin" className="rounded-lg px-3 py-2 text-sm text-[#5e554a] transition-colors hover:text-[#1f1b16]">
                Admin
              </NavLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
