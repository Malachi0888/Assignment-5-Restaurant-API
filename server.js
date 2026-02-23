const express = require("express");

const app = express();
app.use(express.json());

const initialMenuItems = [
  {
    id: 1,
    name: "Crispy Calamari",
    description: "Lightly breaded calamari served with marinara sauce.",
    price: 12.99,
    category: "appetizer",
    ingredients: ["calamari", "flour", "marinara sauce"],
    available: true
  },
  {
    id: 2,
    name: "Grilled Salmon",
    description: "Fresh salmon fillet with lemon herb butter.",
    price: 24.5,
    category: "entree",
    ingredients: ["salmon", "lemon", "herb butter"],
    available: true
  },
  {
    id: 3,
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with a molten center.",
    price: 8.75,
    category: "dessert",
    ingredients: ["chocolate", "eggs", "flour"],
    available: true
  }
];

const validCategories = ["appetizer", "entree", "dessert", "beverage"];
let menuItems = initialMenuItems.map((item) => ({ ...item }));

function resetMenuItems() {
  menuItems = initialMenuItems.map((item) => ({ ...item }));
}

function requestLogger(req, res, next) {
  const timestamp = new Date().toISOString();
  const shouldLogBody = req.method === "POST" || req.method === "PUT";
  const payload = shouldLogBody ? ` | body: ${JSON.stringify(req.body)}` : "";
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}${payload}`);
  next();
}

function validateMenuItem(req, res, next) {
  const errors = [];
  const { name, description, price, category, ingredients, available } = req.body;

  if (typeof name !== "string" || name.trim().length < 3) {
    errors.push("name must be a string with at least 3 characters");
  }

  if (typeof description !== "string" || description.trim().length < 10) {
    errors.push("description must be a string with at least 10 characters");
  }

  if (typeof price !== "number" || Number.isNaN(price) || price <= 0) {
    errors.push("price must be a number greater than 0");
  }

  if (typeof category !== "string" || !validCategories.includes(category)) {
    errors.push(
      `category must be one of: ${validCategories.join(", ")}`
    );
  }

  if (!Array.isArray(ingredients) || ingredients.length < 1) {
    errors.push("ingredients must be an array with at least 1 item");
  }

  if (available !== undefined && typeof available !== "boolean") {
    errors.push("available must be a boolean");
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors
    });
  }

  return next();
}

app.use(requestLogger);

app.get("/api/menu", (req, res) => {
  res.status(200).json(menuItems);
});

app.get("/api/menu/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const menuItem = menuItems.find((item) => item.id === id);

  if (!menuItem) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  return res.status(200).json(menuItem);
});

app.post("/api/menu", validateMenuItem, (req, res) => {
  const { name, description, price, category, ingredients } = req.body;
  const available = req.body.available === undefined ? true : req.body.available;
  const newId =
    menuItems.length > 0
      ? Math.max(...menuItems.map((menuItem) => menuItem.id)) + 1
      : 1;

  const newMenuItem = {
    id: newId,
    name,
    description,
    price,
    category,
    ingredients,
    available
  };

  menuItems.push(newMenuItem);
  return res.status(201).json(newMenuItem);
});

app.put("/api/menu/:id", validateMenuItem, (req, res) => {
  const id = parseInt(req.params.id, 10);
  const menuItem = menuItems.find((item) => item.id === id);

  if (!menuItem) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  const { name, description, price, category, ingredients } = req.body;
  const available = req.body.available === undefined ? true : req.body.available;
  menuItem.name = name;
  menuItem.description = description;
  menuItem.price = price;
  menuItem.category = category;
  menuItem.ingredients = ingredients;
  menuItem.available = available;

  return res.status(200).json(menuItem);
});

app.delete("/api/menu/:id", (req, res) => {
  const id = parseInt(req.params.id, 10);
  const menuItemIndex = menuItems.findIndex((item) => item.id === id);

  if (menuItemIndex === -1) {
    return res.status(404).json({ error: "Menu item not found" });
  }

  menuItems.splice(menuItemIndex, 1);
  return res.status(200).json({ message: "Menu item deleted successfully" });
});

if (require.main === module) {
  const PORT = 3000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = {
  app,
  resetMenuItems
};
