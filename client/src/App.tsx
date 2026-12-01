import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Route, Routes, useLocation } from 'react-router-dom'
import { CurtainIntro } from './components/layout/CurtainIntro'
import { Footer } from './components/layout/Footer'
import { GlassNavbar } from './components/layout/GlassNavbar'
import { AdminPage } from './pages/AdminPage'
import { BookSeatsPage } from './pages/BookSeatsPage'
import { HomePage } from './pages/HomePage'

export default function App() {
  const location = useLocation()

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-plum-deep">
        <CurtainIntro />
        <GlassNavbar />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            <Routes location={location}>
              <Route path="/" element={<HomePage />} />
              <Route path="/book" element={<BookSeatsPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
            <Footer />
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  )
}
