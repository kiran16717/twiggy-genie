
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "../client/dist")));

const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || "twiggy-genie-dev-secret";

const restaurants = JSON.parse(
  fs.readFileSync(path.join(__dirname, "restaurants.json"), "utf8")
);

const dishes = JSON.parse(
  fs.readFileSync(path.join(__dirname, "dishes.json"), "utf8")
);

const usersFile = path.join("/tmp", "twiggy-genie-users.json");

if (!fs.existsSync(usersFile)) {
  fs.writeFileSync(usersFile, "[]");
}

function getUsers() {
  return JSON.parse(fs.readFileSync(usersFile, "utf8"));
}

function saveUsers(users) {
  fs.writeFileSync(usersFile, JSON.stringify(users, null, 2));
}

function createToken(user) {
  return jwt.sign(
    { userId: user.id, profile: user.profile },
    JWT_SECRET,
    { expiresIn: "7d" }
  );
}

// Home
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/dist/index.html"));
});

// Restaurant list
app.get("/api/restaurants", (req, res) => {
  res.json(restaurants);
});

// Search restaurants by city
app.get("/api/restaurants/search", (req, res) => {
  const city = req.query.city;

  const result = restaurants.filter(r =>
    !city || r.city.toLowerCase() === city.toLowerCase()
  );

  res.json(result);
});

// Restaurant menu
app.get("/api/restaurants/:id/menu", (req, res) => {
  const menu = dishes.filter(
    d => d.restaurant_id === req.params.id
  );

  res.json(menu);
});

// Register
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, profile } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters"
      });
    }

    const users = getUsers();

    if (users.some(u => u.email === email.toLowerCase())) {
      return res.status(409).json({
        error: "Email already registered"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = {
      id: "U" + Date.now(),
      email: email.toLowerCase(),
      password: hashedPassword,
      profile: profile || {}
    };

    users.push(user);
    saveUsers(users);

    res.status(201).json({
      message: "Registration successful",
      token: createToken(user),
      user: {
        id: user.id,
        email: user.email,
        profile: user.profile
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Registration failed" });
  }
});

// Login
app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const users = getUsers();
    const user = users.find(
      u => u.email === (email || "").toLowerCase()
    );

    if (!user || !await bcrypt.compare(password || "", user.password)) {
      return res.status(401).json({
        error: "Invalid email or password"
      });
    }

    res.json({
      message: "Login successful",
      token: createToken(user),
      user: {
        id: user.id,
        email: user.email,
        profile: user.profile
      }
    });
  } catch (error) {
    res.status(500).json({ error: "Login failed" });
  }
});

// Evaluation token endpoint
app.post("/api/eval/token", (req, res) => {
  try {
    const profile = req.body.profile || {};
    const users = getUsers();

    const user = {
      id: "EVAL-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
      email: null,
      profile
    };

    users.push(user);
    saveUsers(users);

    res.status(201).json({
      user_id: user.id,
      token: createToken(user),
      profile: user.profile
    });
  } catch (error) {
    res.status(500).json({ error: "Could not create evaluation token" });
  }
});


// Authentication middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: "Access token required"
    });
  }

  const token = authHeader.split(" ")[1];

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({
        error: "Invalid or expired token"
      });
    }

    req.user = decoded;
    next();
  });
}

// Safe menu based on user preferences
app.get(
  "/api/restaurants/:id/safe-menu",
  authenticateToken,
  (req, res) => {
    const profile = req.user.profile || {};
    const diet = (profile.diet || "").toLowerCase();
    const allergenAliases = {
  peanuts: "peanut",
  tree_nuts: "tree_nut"
};

const allergens = (profile.allergens || []).map(a => {
  const value = String(a).toLowerCase().trim();
  return allergenAliases[value] || value;
});

    let menu = dishes.filter(
      d => d.restaurant_id === req.params.id
    );

    // Vegetarian protection
    if (diet === "vegetarian") {
      menu = menu.filter(d => d.veg_type === "veg");
    }

    // Vegan protection: exclude egg and non-veg
    if (diet === "vegan") {
      menu = menu.filter(d => d.veg_type === "veg");
    }

    // Jain protection
    if (diet === "jain") {
      menu = menu.filter(d => d.jain_friendly === true);
    }

    // Allergen protection
    menu = menu.filter(d => {
      const dishAllergens = Array.isArray(d.allergens)
      ? d.allergens.map(a => {
      const value = String(a).toLowerCase().trim();
      return allergenAliases[value] || value;
    })
    : [];

      return !allergens.some(a => dishAllergens.includes(a));
    });

    res.json({
      restaurant_id: req.params.id,
      diet,
      excluded_allergens: allergens,
      total_safe_dishes: menu.length,
      dishes: menu
    });
  }
);

app.get("/test-safe-menu", (req, res) => {
  res.json({ message: "Safe menu route is working!" });
});


// User carts stored during server runtime
const carts = {};

// Check whether a dish matches user preferences
function isDishSafe(dish, profile) {
  const diet = (profile.diet || "").toLowerCase();
  const allergens = (profile.allergens || []).map(a =>
    a.toLowerCase().trim()
  );

  if (diet === "vegetarian" && dish.veg_type !== "veg") {
    return false;
  }

  if (diet === "vegan" && dish.veg_type !== "veg") {
    return false;
  }

  if (diet === "jain" && dish.jain_friendly !== true) {
    return false;
  }

  const dishAllergens = Array.isArray(dish.allergens)
    ? dish.allergens.map(a => a.toLowerCase().trim())
    : [];

  if (allergens.some(a => dishAllergens.includes(a))) {
    return false;
  }

  return true;
}

// Add dish to cart
app.post("/api/cart/items", authenticateToken, (req, res) => {
  const { dish_id, quantity = 1 } = req.body;

  if (!dish_id || !Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
    return res.status(400).json({
      error: "Valid dish_id and quantity (1-20) are required"
    });
  }

  const dish = dishes.find(d => d.id === dish_id);

  if (!dish) {
    return res.status(404).json({ error: "Dish not found" });
  }

  const restaurant = restaurants.find(
    r => r.id === dish.restaurant_id
  );

  if (!restaurant || restaurant.is_open !== true) {
    return res.status(400).json({
      error: "Restaurant is closed or unavailable"
    });
  }

  if (!isDishSafe(dish, req.user.profile || {})) {
    return res.status(400).json({
      error: "This dish does not match your dietary preferences or allergen restrictions"
    });
  }

  const userId = req.user.userId;

  if (!carts[userId]) {
    carts[userId] = [];
  }

  const existing = carts[userId].find(
    item => item.dish_id === dish_id
  );

  if (existing) {
    existing.quantity += quantity;
  } else {
    carts[userId].push({
      dish_id: dish.id,
      restaurant_id: dish.restaurant_id,
      name: dish.name,
      price: Number(dish.price),
      quantity
    });
  }

  res.json({
    message: "Dish added to cart",
    cart: carts[userId]
  });
});

// View cart
app.get("/api/cart", authenticateToken, (req, res) => {
  const cart = carts[req.user.userId] || [];

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  res.json({
    items: cart,
    total_items: cart.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: total
  });
});

// Preview order
app.get("/api/cart/preview", authenticateToken, (req, res) => {
  const cart = carts[req.user.userId] || [];

  if (cart.length === 0) {
    return res.status(400).json({ error: "Your cart is empty" });
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  res.json({
    message: "Order preview - confirmation required before placing order",
    items: cart,
    subtotal,
    delivery_fee: 0,
    total: subtotal,
    requires_confirmation: true
  });
});



// Order storage
const orders = [];

// Place order only after explicit confirmation
app.post("/api/orders", authenticateToken, (req, res) => {
  const { confirm } = req.body;
  const userId = req.user.userId;

  if (confirm !== true) {
    return res.status(400).json({
      message: "Please confirm before placing the order"
    });
  }

  const userCart = carts[userId] || [];

  if (userCart.length === 0) {
    return res.status(400).json({
      message: "Your cart is empty"
    });
  }

  const orderItems = [];

  for (const item of userCart) {
    const dish = dishes.find(d => d.id === item.dish_id);

    if (!dish) {
      return res.status(400).json({ message: "Dish not found" });
    }

    const restaurant = restaurants.find(r => r.id === dish.restaurant_id);

    if (!restaurant || restaurant.is_open !== true) {
      return res.status(400).json({
        message: "Restaurant is closed or unavailable"
      });
    }

    if (!isDishSafe(dish, req.user.profile)) {
      return res.status(400).json({
        message: "Dish does not match your dietary preferences"
      });
    }

    orderItems.push({
      dish_id: dish.id,
      name: dish.name,
      quantity: item.quantity,
      price: dish.price
    });
  }

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const order = {
    order_id: "ORD-" + Date.now(),
    user_id: userId,
    items: orderItems,
    total,
    status: "confirmed",
    created_at: new Date().toISOString()
  };

  orders.push(order);
  carts[userId] = [];

  res.status(201).json({
    message: "Order placed successfully",
    order
  });
});

// Track order
app.get("/api/orders/:id", authenticateToken, (req, res) => {
  const order = orders.find(
    o => o.order_id === req.params.id &&
         o.user_id === req.user.userId
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  res.json({ order });
});

app.post("/api/orders/:id/cancel", authenticateToken, (req, res) => {
  const order = orders.find(
    o => o.order_id === req.params.id &&
         o.user_id === req.user.userId
  );

  if (!order) {
    return res.status(404).json({ message: "Order not found" });
  }

  if (order.status === "cancelled") {
    return res.status(400).json({ message: "Order already cancelled" });
  }

  order.status = "cancelled";

  res.json({
    message: "Order cancelled successfully",
    order
  });
});

if (process.env.VERCEL) {
  module.exports = app;
} else {
  app.listen(PORT, () => {
    console.log(`Twiggy Genie API running on port ${PORT}`);
  });
}
