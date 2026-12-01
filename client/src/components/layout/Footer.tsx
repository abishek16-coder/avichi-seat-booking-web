import { Heart, Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer id="contact" className="relative mt-24 border-t border-oatmeal/10 bg-plum-deep/80">
      <div className="section-shell grid gap-10 py-14 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 place-items-center rounded-full border border-gold/60 bg-plum font-display text-xl text-oatmeal">A</span>
            <div>
              <p className="font-display text-xl text-oat-light">Avichi College of Arts and Science</p>
              <p className="text-[10px] uppercase tracking-[0.25em] text-oatmeal/60">AC Theatre</p>
            </div>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-oatmeal/65">
            A stage for expression, creativity and the voices that shape tomorrow. Welcome to our auditorium.
          </p>
        </div>

        <div className="space-y-3 text-sm text-oatmeal/70">
          <p className="font-semibold uppercase tracking-[0.2em] text-oatmeal/50">Visit</p>
          <p className="flex items-start gap-2">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            Avichi College of Arts and Science Campus, Chennai, Tamil Nadu
          </p>
          <p className="flex items-center gap-2">
            <Phone className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            +91 44 0000 0000
          </p>
          <p className="flex items-center gap-2">
            <Mail className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
            theatre@avichi.edu.in
          </p>
        </div>

        <div className="space-y-3 text-sm text-oatmeal/70">
          <p className="font-semibold uppercase tracking-[0.2em] text-oatmeal/50">Explore</p>
          <Link to="/" className="block transition hover:text-oat-light">Home</Link>
          <Link to="/book" className="block transition hover:text-oat-light">Book Seats</Link>
          <Link to="/admin" className="block transition hover:text-oat-light">Admin Desk</Link>
        </div>
      </div>
      <div className="border-t border-oatmeal/10 py-5 text-center text-xs text-oatmeal/45">
        <p className="inline-flex items-center gap-1.5">
          Made with <Heart className="h-3.5 w-3.5 text-gold" aria-hidden="true" /> for the arts at Avichi.
        </p>
      </div>
    </footer>
  )
}
