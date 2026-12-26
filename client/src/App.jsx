
import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [restaurants, setRestaurants] = useState([])
  const [search, setSearch] = useState('')
  const [selectedRestaurant, setSelectedRestaurant] = useState(null)
  const [dishes, setDishes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')


  const [profile, setProfile] = useState({
  diet: 'vegetarian',
  allergens: []
})

const [token, setToken] = useState('')
const [safeDishes, setSafeDishes] = useState([])
const [safeMenuMode, setSafeMenuMode] = useState(false)
const [profileLoading, setProfileLoading] = useState(false)

const [cartItems, setCartItems] = useState([])
const [cartMessage, setCartMessage] = useState('')

    

  
  useEffect(() => {
    fetch('/api/restaurants')
      .then(response => {
        if (!response.ok) throw new Error('Failed to load')
        return response.json()
      })
      .then(data => setRestaurants(data))
      .catch(() => setError('Unable to load restaurants'))
      .finally(() => setLoading(false))
  }, [])

  const filteredRestaurants = restaurants.filter(r =>
    `${r.name} ${r.city} ${r.cuisine}`
      .toLowerCase()
      .includes(search.toLowerCase())
  )

  const displayedDishes = safeMenuMode ? safeDishes : dishes

  
async function openMenu(restaurant) {
  
  setSelectedRestaurant(restaurant)
  setDishes([])
  setError('')

  try {
    const response = await fetch(
      `/api/restaurants/${restaurant.id}/menu`
    )

    const data = await response.json()

    console.log('Menu API response:', data)

    if (!response.ok) {
      throw new Error('Menu unavailable')
    }

    setDishes(data)
  } catch (error) {
    console.error('Menu error:', error)
    setError(error.message)
  }
}

async function loadSafeMenu(restaurant) {
  if (!token) {
    setError('Please save your food preferences first.')
    return
  }

  setSafeMenuMode(true)
  setDishes([])
  setError('')

  try {
    const response = await fetch(
      `/api/restaurants/${restaurant.id}/safe-menu`,
      {
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load safe menu')
    }

    setSafeDishes(data.dishes)
  } catch (error) {
    setError(error.message)
  }
}

async function saveProfile() {
  setProfileLoading(true)
  setError('')

  try {
    const response = await fetch('/api/eval/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ profile })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to save profile')
    }

    setToken(data.token)
    alert('Your food preferences have been saved!')
  } catch (error) {
    setError(error.message)
  } finally {
    setProfileLoading(false)
  }
}

async function addToCart(dish) {
  if (!token) {
    setError('Please save your food preferences first.')
    return
  }

  setError('')
  setCartMessage('')

  try {
    const response = await fetch('/api/cart/items', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({
        dish_id: dish.id,
        quantity: 1
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to add dish to cart')
    }

    setCartMessage(`${dish.name} added to cart successfully!`)
  } catch (error) {
    setError(error.message)
  }
}

async function loadCart() {
  if (!token) {
    setError('Please save your food preferences first.')
    return
  }

  setError('')

  try {
    const response = await fetch('/api/cart', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to load cart')
    }

    setCartItems(data.items || [])
    setCartMessage(
      `Cart loaded: ${data.total_items} item(s), subtotal ₹${data.subtotal}`
    )
  } catch (error) {
    setError(error.message)
  }
}

async function previewOrder() {
  if (!token) {
    setError('Please save your food preferences first.')
    return
  }

  try {
    const response = await fetch('/api/cart/preview', {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'Unable to preview order')
    }

    console.log('Order Preview:', data)
    alert('Order preview generated! Check the browser console.')
  } catch (error) {
    setError(error.message)
  }
}

async function placeOrder() {
  if (!token) {
    setError('Please save your food preferences first.')
    return
  }

  if (cartItems.length === 0) {
    setError('Your cart is empty. Please add a dish first.')
    return
  }

  const confirmed = window.confirm(
    'Are you sure you want to place this order?'
  )

  if (!confirmed) return

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ confirm: true })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to place order')
    }

    setCartItems([])
    setCartMessage(
      `Order placed successfully! Order ID: ${data.order.order_id}`
    )

    alert(`Order placed successfully!\nOrder ID: ${data.order.order_id}`)
  } catch (error) {
    setError(error.message)
  }
}

async function trackOrder(orderId) {
  if (!token) {
    setError('Please save your food preferences first.')
    return
  }

  if (!orderId.trim()) {
    setError('Please enter an Order ID.')
    return
  }

  try {
    const response = await fetch(`/api/orders/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to track order')
    }

    alert(
      `Order ID: ${data.order.order_id}\nStatus: ${data.order.status}\nTotal: ₹${data.order.total}`
    )
  } catch (error) {
    setError(error.message)
  }
}

async function cancelOrder(orderId) {
  const cleanOrderId = orderId.trim()

  if (!cleanOrderId) {
    setError('Please enter an Order ID.')
    return
  }

  const confirmed = window.confirm(
    'Are you sure you want to cancel this order?'
  )

  if (!confirmed) return

  try {
    const response = await fetch(
      `/api/orders/${encodeURIComponent(cleanOrderId)}/cancel`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || 'Unable to cancel order')
    }

    alert(`Order cancelled successfully!\nOrder ID: ${data.order.order_id}`)
  } catch (error) {
    setError(error.message)
  }
}

  return (
    <div className="app">
      <header className="navbar">
        <h1>🌿 Twiggy Genie</h1>
        <span>Eat smart. Eat safe.</span>
      </header>

      <main className="container">
        <section className="hero">
          <p>YOUR FOOD, YOUR WAY</p>
          <h2>Discover food that fits you.</h2>

          <div className="profile-section">
  <h3>Your Food Preferences</h3>

  <label>Choose your diet:</label>
  <select
    value={profile.diet}
    onChange={e =>
      setProfile({ ...profile, diet: e.target.value })
    }
  >
    <option value="vegetarian">Vegetarian</option>
    <option value="vegan">Vegan</option>
    <option value="jain">Jain</option>
    <option value="non-vegetarian">Non-vegetarian</option>
  </select>

  <p>Select allergens to avoid:</p>

  {['peanuts', 'milk', 'gluten', 'soy', 'tree_nut', 'egg'].map(allergen => (
    <label key={allergen}>
      <input
        type="checkbox"
        checked={profile.allergens.includes(allergen)}
        onChange={e => {
          const allergens = e.target.checked
            ? [...profile.allergens, allergen]
            : profile.allergens.filter(a => a !== allergen)

          setProfile({ ...profile, allergens })
        }}
      />
      {allergen.replace('_', ' ')}
    </label>
  ))}
  <button
  onClick={saveProfile}
  disabled={profileLoading}
>
  {profileLoading ? 'Saving...' : 'Save Preferences'}
</button>

{token && <p>Preferences saved successfully!</p>}
  </div>
          <p>Explore restaurants and discover delicious dishes.</p>
          <input
            placeholder="Search by restaurant, city or cuisine..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </section>

        {!selectedRestaurant && (
          <section>
            <h2>Explore Restaurants</h2>

          {loading && <p>Loading restaurants...</p>}
          {error && <p>{error}</p>}

          <div className="restaurant-grid">
            {filteredRestaurants.map(restaurant => (
              <article className="restaurant-card" key={restaurant.id}>
                <div className="restaurant-icon">🍽️</div>
                <h3>{restaurant.name}</h3>
                <p>{restaurant.cuisine} · {restaurant.city}</p>
                <p>⭐ {restaurant.rating}</p>
                <p>{restaurant.open_hours}</p>
                <p>{restaurant.is_open ? '🟢 Open' : '🔴 Closed'}</p>
               <button onClick={() => openMenu(restaurant)}>
                View Menu
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

        {selectedRestaurant && (
          <section>
            <h2>{selectedRestaurant.name} Menu</h2>
            <button onClick={() => setSelectedRestaurant(null)}>
              Back to restaurants
            </button>
            <button onClick={() => loadSafeMenu(selectedRestaurant)}>
              Show My Safe Menu
              </button>

              {safeMenuMode && (<button onClick={() => setSafeMenuMode(false)}>
                Show All Dishes
                </button>
              )}

              {cartMessage && <p>{cartMessage}</p>}
              <button onClick={loadCart}>
                View Cart
                </button>
                <button onClick={previewOrder}>
                  Preview order 
                  </button>


  {cartItems.length > 0 && (
  <section className="cart-section">
    <h2>Your Cart</h2>

    {cartItems.map((item, index) => (
      <div key={item.dish_id || index}>
        <p>
          {item.name} — ₹{item.price} × {item.quantity}
        </p>
      </div>
    ))}

    <h3>
      Subtotal: ₹
      {cartItems.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      )}
    </h3>

    <button onClick={placeOrder}>
      Place Order
    </button>
  </section>
)}

<section className="tracking-section">
  <h2>Track Your Order</h2>

  <input
    type="text"
    id="orderIdInput"
    placeholder="Enter your Order ID (ORD-...)"
  />

  <button
    onClick={() => {
      const orderId = document.getElementById('orderIdInput').value
      trackOrder(orderId)
    }}
  >
    Track Order
  </button>

  <button
  onClick={() => {
    const orderId = document.getElementById('orderIdInput').value
    cancelOrder(orderId)
  }}
>
  Cancel Order
</button>
</section>

            {displayedDishes.length === 0 ? (
              <p>Loading menu or no dishes available...</p>
            ) : (
              <div className="dish-grid">
                {displayedDishes.map(dish => (
                  <article className="dish-card" key={dish.id}>
                    <h3>{dish.name}</h3>
                    <p>₹{dish.price}</p>
                    <p>{dish.veg_type === 'veg' ? '🟢 Vegetarian' : '🔴 Non-vegetarian'}</p>
                    <p>Jain friendly: {dish.jain_friendly ? 'Yes' : 'No'}</p>
                    <p>Spice level: {dish.spice_level}/5</p>
                    <p>Preparation: {dish.prep_minutes} minutes</p>
                    <p>Allergens: {dish.allergens?.join(', ') || 'None listed'}</p>

                    <button onClick={() => addToCart(dish)}>
                      Add to Cart
                      </button>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer>© 2026 Twiggy Genie · Smart food discovery</footer>
    </div>
  )
}

export default App
