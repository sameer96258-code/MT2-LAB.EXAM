import express from "express";

const app = express();
const PORT = 5000;
const CANTEEN_NAME = "Campus Canteen";
const SERVING_HOURS = "Monday to Saturday, 8:00 AM – 6:00 PM";

let dishes = [
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Paneer Wrap", cuisine: "Indian", category: "Snacks", price: 120, quantityAvailable: 0 },
  { id: 3, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 }
];

// Logging middleware: runs for every incoming request.
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.originalUrl}`);
  next();
});

app.use(express.json());

// Q1: HTML responses
app.get("/", (req, res) => {
  res.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="en">
      <head><meta charset="UTF-8"><title>${CANTEEN_NAME}</title></head>
      <body>
        <h1>Welcome to ${CANTEEN_NAME}!</h1>
        <p>Fresh food, friendly service. Browse our dishes at <a href="/dishes">/dishes</a>.</p>
      </body>
    </html>
  `);
});

app.get("/timings", (req, res) => {
  res.status(200).type("html").send(`
    <!DOCTYPE html>
    <html lang="en">
      <head><meta charset="UTF-8"><title>Canteen Timings</title></head>
      <body>
        <h1>${CANTEEN_NAME}</h1>
        <p><strong>Serving hours:</strong> ${SERVING_HOURS}</p>
        <a href="/">Home</a>
      </body>
    </html>
  `);
});

// Q2: JSON responses. Optional category query parameter.
app.get("/dishes", (req, res) => {
  const { category } = req.query;
  const result = category
    ? dishes.filter((dish) => dish.category.toLowerCase() === String(category).toLowerCase())
    : dishes;
  res.status(200).json(result);
});

app.get("/dishes/:id", (req, res) => {
  const id = Number(req.params.id);
  const dish = dishes.find((item) => item.id === id);
  if (!dish) {
    return res.status(404).json({ message: "Dish not found" });
  }
  return res.status(200).json(dish);
});

// Q3: Add a dish.
app.post("/dishes", (req, res) => {
  const { id, name, cuisine, category, price, quantityAvailable } = req.body ?? {};
  const requiredFields = [id, name, cuisine, category, price, quantityAvailable];

  if (
    requiredFields.some((value) => value === undefined || value === null || value === "") ||
    !Number.isFinite(Number(price)) || Number(price) <= 0 ||
    !Number.isInteger(Number(id)) || Number(id) <= 0 ||
    !Number.isFinite(Number(quantityAvailable)) || Number(quantityAvailable) < 0
  ) {
    return res.status(400).json({
      message: "All fields are required. id must be a positive integer, price must be positive, and quantityAvailable cannot be negative."
    });
  }

  const numericId = Number(id);
  if (dishes.some((dish) => dish.id === numericId)) {
    return res.status(409).json({ message: "A dish with this id already exists" });
  }

  const newDish = {
    id: numericId,
    name: String(name).trim(),
    cuisine: String(cuisine).trim(),
    category: String(category).trim(),
    price: Number(price),
    quantityAvailable: Number(quantityAvailable)
  };

  dishes.push(newDish);
  return res.status(201).json({ message: "Dish added successfully", dish: newDish });
});

// Q3: Update dish details without allowing the id to change.
app.put("/dishes/:id", (req, res) => {
  const id = Number(req.params.id);
  const dish = dishes.find((item) => item.id === id);
  if (!dish) {
    return res.status(404).json({ message: "Dish not found" });
  }

  const { id: ignoredId, ...updates } = req.body ?? {};
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ message: "Provide at least one field to update" });
  }
  if (updates.price !== undefined && (!Number.isFinite(Number(updates.price)) || Number(updates.price) <= 0)) {
    return res.status(400).json({ message: "Price must be a positive number" });
  }
  if (updates.quantityAvailable !== undefined &&
      (!Number.isFinite(Number(updates.quantityAvailable)) || Number(updates.quantityAvailable) < 0)) {
    return res.status(400).json({ message: "quantityAvailable cannot be negative" });
  }

  const allowedFields = ["name", "cuisine", "category", "price", "quantityAvailable"];
  for (const field of allowedFields) {
    if (updates[field] !== undefined) {
      dish[field] = ["price", "quantityAvailable"].includes(field)
        ? Number(updates[field])
        : String(updates[field]).trim();
    }
  }

  return res.status(200).json({ message: "Dish updated successfully", dish });
});

// Q3: Delete a dish.
app.delete("/dishes/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = dishes.findIndex((item) => item.id === id);
  if (index === -1) {
    return res.status(404).json({ message: "Dish not found" });
  }
  const [deletedDish] = dishes.splice(index, 1);
  return res.status(200).json({ message: "Dish deleted successfully", dish: deletedDish });
});

// Q4: Unknown routes return JSON 404.
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Q4: Error handler. Invalid JSON gets 400; other errors get 500.
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
    return res.status(400).json({ message: "Invalid JSON in request body" });
  }
  console.error(err);
  return res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Express Server running at http://localhost:${PORT}`);
});
