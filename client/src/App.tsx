import { Route, Routes } from 'react-router-dom'
import { Footer } from './components/layout/Footer'
import { GlassNavbar } from './components/layout/GlassNavbar'
import { AdminPage } from './pages/AdminPage'
import { BookSeatsPage } from './pages/BookSeatsPage'
import { HomePage } from './pages/HomePage'

export default function App() {
  return (
    <div className="relative min-h-screen overflow-x-clip bg-plum-deep text-ivory">
      <GlassNavbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/book" element={<BookSeatsPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
      <Footer />
    </div>
  )
}
