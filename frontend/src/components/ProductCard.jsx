import { useState } from 'react'

function ProductCard({ product }) {
  // Track which variant the user selected — starts with first variant
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0])

  return (
    <div style={{
      background: 'white',
      borderRadius: '12px',
      padding: '20px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
    }}>

      {/* Product image placeholder */}
      <div style={{
        background: '#fdecea',
        borderRadius: '8px',
        height: '180px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: '16px',
        fontSize: '60px'
      }}>
        🍗
      </div>

      {/* Product name and category */}
      <span style={{
        background: '#fdecea',
        color: '#c0392b',
        fontSize: '11px',
        fontWeight: '600',
        padding: '3px 8px',
        borderRadius: '20px'
      }}>
        {product.category}
      </span>

      <h2 style={{ fontSize: '18px', margin: '8px 0 4px' }}>
        {product.name}
      </h2>

      <p style={{ color: '#888', fontSize: '13px', marginBottom: '16px' }}>
        {product.description}
      </p>

      {/* Weight variant selector — like your app's weight buttons */}
      <p style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
        Select Weight:
      </p>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
        {product.variants.map(variant => (
          <button
            key={variant.id}
            onClick={() => setSelectedVariant(variant)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: '2px solid',
              borderColor: selectedVariant.id === variant.id ? '#c0392b' : '#ddd',
              background: selectedVariant.id === variant.id ? '#fdecea' : 'white',
              color: selectedVariant.id === variant.id ? '#c0392b' : '#555',
              cursor: 'pointer',
              fontWeight: '600',
              fontSize: '13px'
            }}
          >
            {variant.weight}
          </button>
        ))}
      </div>

      {/* Price for selected variant */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <span style={{ fontSize: '22px', fontWeight: '700', color: '#c0392b' }}>
            ₹{selectedVariant.price}
          </span>
          {selectedVariant.compare_price && (
            <span style={{
              fontSize: '14px',
              color: '#aaa',
              textDecoration: 'line-through',
              marginLeft: '8px'
            }}>
              ₹{selectedVariant.compare_price}
            </span>
          )}
        </div>

        <button style={{
          background: '#c0392b',
          color: 'white',
          border: 'none',
          padding: '10px 20px',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '14px'
        }}>
          Add to Cart
        </button>
      </div>
    </div>
  )
}

export default ProductCard