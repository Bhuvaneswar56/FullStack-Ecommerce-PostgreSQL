function Navbar() {
  return (
    <nav style={{
      background: '#c0392b',
      padding: '16px 0',
      marginBottom: '32px'
    }}>
      <div className="container" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <h1 style={{ color: 'white', fontSize: '20px' }}>
          🍗 Country Chicken Co
        </h1>
        <div style={{ display: 'flex', gap: '24px' }}>
          <a href="/" style={{ color: 'white', textDecoration: 'none' }}>Home</a>
          <a href="/products" style={{ color: 'white', textDecoration: 'none' }}>Products</a>
          <a href="/orders" style={{ color: 'white', textDecoration: 'none' }}>My Orders</a>
        </div>
      </div>
    </nav>
  )
}

export default Navbar