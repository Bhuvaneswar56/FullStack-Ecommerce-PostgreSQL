import { useState, useEffect } from 'react'
import api from '../services/api'
import ProductCard from '../components/ProductCard'

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState(null)

  // Runs once when component mounts — like componentDidMount
  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const response = await api.get('/api/products')
      // response.data is the JSON from your Express backend
      // response.data.data is the array of products
      setProducts(response.data.data)
    } catch (err) {
      setError('Failed to load products. Is your backend running?')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>
      Loading products...
    </div>
  )

  if (error) return (
    <div style={{ textAlign: 'center', padding: '60px', color: '#c0392b' }}>
      {error}
    </div>
  )

  return (
    <div className="container">
      <h2 style={{ marginBottom: '8px' }}>Our Products</h2>
      <p style={{ color: '#888', marginBottom: '24px' }}>
        {products.length} product{products.length !== 1 ? 's' : ''} available
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
        gap: '24px'
      }}>
        {products.map(product => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  )
}

export default Products