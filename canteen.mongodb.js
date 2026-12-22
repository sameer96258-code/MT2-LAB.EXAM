/*
 * Campus Canteen - MongoDB Lab (Q5 to Q9)
 * Run this file in mongosh, or copy/paste each section into MongoDB Compass.
 *
 * IMPORTANT:
 * 1. Run the SETUP section only once on a fresh canteenDB database.
 * 2. Run Q5, Q6, Q7, Q8 and Q9 in order.
 */

// SETUP (run once)
use("canteenDB");

db.dishes.insertMany([
  { id: 1, name: "Veg Burger", cuisine: "Western", category: "Snacks", price: 90, quantityAvailable: 20 },
  { id: 2, name: "Paneer Wrap", cuisine: "Indian", category: "Snacks", price: 120, quantityAvailable: 0 },
  { id: 3, name: "Masala Dosa", cuisine: "South Indian", category: "Breakfast", price: 80, quantityAvailable: 15 },
  { id: 4, name: "Idli Sambar", cuisine: "South Indian", category: "Breakfast", price: 60, quantityAvailable: 10 },
  { id: 5, name: "Cold Coffee", cuisine: "Cafe", category: "Beverages", price: 70, quantityAvailable: 25 },
  { id: 6, name: "Chole Bhature", cuisine: "Indian", category: "Main Course", price: 110, quantityAvailable: 0 }
]);

// Q5. New menu item: insert Veg Sandwich, then display all Snacks dishes.
db.dishes.insertOne({
  id: 7,
  name: "Veg Sandwich",
  cuisine: "Western",
  category: "Snacks",
  price: 65,
  quantityAvailable: 30
});
db.dishes.find({ category: "Snacks" });

// Q6. Budget search: price from 70 to 110 inclusive; show name and price only.
db.dishes.find(
  { price: { $gte: 70, $lte: 110 } },
  { _id: 0, name: 1, price: 1 }
);

// Q7. Available morning items: Breakfast or Beverages, stock > 0, low-to-high price.
db.dishes.find({
  category: { $in: ["Breakfast", "Beverages"] },
  quantityAvailable: { $gt: 0 }
}).sort({ price: 1 });

// Q8. Price revision: add 10 to all Snacks; add tag without duplicates.
db.dishes.updateMany(
  { category: "Snacks" },
  { $inc: { price: 10 } }
);
db.dishes.updateOne(
  { id: 3 },
  { $addToSet: { tags: "chef-special" } }
);

// Q9. End-of-day stock update: one ordered bulkWrite call.
// The operations run in the listed order. The final delete removes every zero-stock dish.
db.dishes.bulkWrite([
  {
    insertOne: {
      document: {
        id: 8,
        name: "Fresh Lemonade",
        cuisine: "Indian",
        category: "Beverages",
        price: 45,
        quantityAvailable: 18
      }
    }
  },
  {
    updateOne: {
      filter: { id: 5 },
      update: { $inc: { quantityAvailable: -5 } }
    }
  },
  {
    updateOne: {
      filter: { id: 15 },
      update: {
        $set: { price: 99 },
        $setOnInsert: {
          id: 15,
          name: "Special Combo",
          cuisine: "Indian",
          category: "Main Course",
          quantityAvailable: 10
        }
      },
      upsert: true
    }
  },
  {
    deleteMany: {
      filter: { quantityAvailable: 0 }
    }
  }
], { ordered: true });

// Optional: inspect final collection state.
db.dishes.find().sort({ id: 1 });
