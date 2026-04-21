import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Products from './pages/Products'

function Home() {
  return (
    <div className="container" style={{ textAlign: 'center', padding: '60px 20px' }}>
      <h1 style={{ fontSize: '36px', marginBottom: '16px' }}>🍗 Country Chicken Co</h1>
      <p style={{ color: '#666', marginBottom: '32px', fontSize: '18px' }}>
        Fresh farm chicken, delivered to your door
      </p>
      <a href="/products" style={{
        background: '#c0392b',
        color: 'white',
        padding: '14px 32px',
        borderRadius: '8px',
        textDecoration: 'none',
        fontWeight: '600',
        fontSize: '16px'
      }}>
        Order Now
      </a>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"         element={<Home />} />
        <Route path="/products" element={<Products />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App