import { ArrowUp, ArrowUpRight, Mail, MapPin, Ticket } from 'lucide-react'
import { Link } from 'react-router-dom'

const explore = [
  { label: 'Home', to: '/' },
  { label: 'Book seats', to: '/book' },
  { label: 'The experience', to: '/#experience' },
  { label: 'Admin desk', to: '/admin' },
]

export function Footer() {
  return (
    <footer id="contact" className="border-t border-white/10 bg-[#0c0a0b]">
      <div className="section-shell py-16 sm:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.45fr_0.55fr_0.55fr]">
          <div>
            <p className="eyebrow">Visit the theatre</p>
            <h2 className="mt-5 max-w-md font-display text-4xl leading-[1.06] tracking-[-0.02em] text-ivory sm:text-5xl">
              The house is open for the evening
            </h2>
            <p className="mt-5 max-w-md text-sm leading-relaxed text-oatmeal/60">
              Avichi College of Arts and Science opens the AC Theatre for an evening of performance, with free
              entry and a seat reserved in your name.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/book" className="btn-primary group">
                Reserve a seat
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
              <a href="mailto:theatre@avichi.example" className="btn-secondary">
                <Mail className="h-4 w-4" aria-hidden="true" />
                theatre@avichi.example
              </a>
            </div>
          </div>

          <div>
            <p className="text-[12px] font-medium text-oatmeal/50">Explore</p>
            <ul className="mt-5 space-y-3 text-sm">
              {explore.map((item) => (
                <li key={item.label}>
                  <Link to={item.to} className="text-oatmeal/65 transition-colors hover:text-ivory">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[12px] font-medium text-oatmeal/50">The night</p>
            <ul className="mt-5 space-y-4 text-sm text-oatmeal/65">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne/70" aria-hidden="true" />
                <span>Avichi College campus, Chennai, Tamil Nadu</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Ticket className="mt-0.5 h-4 w-4 shrink-0 text-champagne/70" aria-hidden="true" />
                <span>Free entry · 140 seats · Rows A–J</span>
              </li>
            </ul>
            <div className="mt-6 inline-flex items-center gap-2 text-[12px] text-champagne/80">
              <span className="h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden="true" />
              Booking open
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-4 border-t border-white/10 pt-6 text-[11px] text-oatmeal/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Avichi College of Arts and Science · AC Theatre</p>
          <p className="max-w-md sm:text-right">Stage and auditorium photography via Unsplash</p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-2 text-oatmeal/50 transition-colors hover:text-ivory"
          >
            Back to top
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-white/10 transition-colors hover:border-white/25">
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  )
}
