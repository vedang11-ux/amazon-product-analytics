// Amazon Products Analytics - MongoDB aggregation queries
// Database: amazon_db | Collections: products (1,393,564 docs), categories (248 docs)
// Run in mongosh (MongoDB Compass shell): use amazon_db, then paste each query
use amazon_db

// Q1. What are the overall KPIs: total products, average price, average rating and number of bestsellers?
db.products.aggregate([
  { $group: { _id: null, total_products: { $sum: 1 }, avg_price: { $avg: "$price" },
      avg_rating: { $avg: { $cond: [{ $gt: ["$stars", 0] }, "$stars", null] } },
      bestsellers: { $sum: { $cond: ["$isbestseller", 1, 0] } } } },
  { $project: { _id: 0, total_products: 1, avg_price: { $round: ["$avg_price", 2] },
      avg_rating: { $round: ["$avg_rating", 2] }, bestsellers: 1 } },
  { $out: "q1_overall_kpis" }
])

// Q2. Which top 10 categories have the most products?
db.products.aggregate([
  { $group: { _id: "$category_name", total_products: { $sum: 1 } } },
  { $sort: { total_products: -1 } }, { $limit: 10 },
  { $project: { _id: 0, category: "$_id", total_products: 1 } },
  { $out: "q2_top_categories_by_products" }
])

// Q3. Which top 10 categories have the highest average rating (minimum 1,000 rated products)?
db.products.aggregate([
  { $match: { stars: { $gt: 0 } } },
  { $group: { _id: "$category_name", avg_rating: { $avg: "$stars" }, rated_products: { $sum: 1 } } },
  { $match: { rated_products: { $gte: 1000 } } },
  { $sort: { avg_rating: -1 } }, { $limit: 10 },
  { $project: { _id: 0, category: "$_id", avg_rating: { $round: ["$avg_rating", 2] }, rated_products: 1 } },
  { $out: "q3_best_rated_categories" }
])

// Q4. Which top 10 categories have the highest average price (minimum 500 products)?
db.products.aggregate([
  { $group: { _id: "$category_name", avg_price: { $avg: "$price" }, total_products: { $sum: 1 } } },
  { $match: { total_products: { $gte: 500 } } },
  { $sort: { avg_price: -1 } }, { $limit: 10 },
  { $project: { _id: 0, category: "$_id", avg_price: { $round: ["$avg_price", 2] }, total_products: 1 } },
  { $out: "q4_highest_price_categories" }
])

// Q5. Which top 10 categories have the most bestseller products?
db.products.aggregate([
  { $match: { isbestseller: true } },
  { $group: { _id: "$category_name", bestsellers: { $sum: 1 } } },
  { $sort: { bestsellers: -1 } }, { $limit: 10 },
  { $project: { _id: 0, category: "$_id", bestsellers: 1 } },
  { $out: "q5_bestsellers_by_category" }
])

// Q6. How are products distributed across price ranges?
db.products.aggregate([
  { $bucket: { groupBy: "$price", boundaries: [0, 25, 50, 100, 250, 500, 1000, 1000000],
      output: { total_products: { $sum: 1 } } } },
  { $project: { _id: 0, band_order: "$_id", total_products: 1,
      price_band: { $switch: { branches: [
        { case: { $eq: ["$_id", 0] }, then: "0-25" },
        { case: { $eq: ["$_id", 25] }, then: "25-50" },
        { case: { $eq: ["$_id", 50] }, then: "50-100" },
        { case: { $eq: ["$_id", 100] }, then: "100-250" },
        { case: { $eq: ["$_id", 250] }, then: "250-500" },
        { case: { $eq: ["$_id", 500] }, then: "500-1000" } ], default: "1000+" } } } },
  { $out: "q6_price_distribution" }
])

// Q7. How do average rating and monthly units sold change with the price range?
db.products.aggregate([
  { $bucket: { groupBy: "$price", boundaries: [0, 25, 50, 100, 250, 500, 1000, 1000000],
      output: { total_products: { $sum: 1 },
        avg_rating: { $avg: { $cond: [{ $gt: ["$stars", 0] }, "$stars", null] } },
        avg_units_sold: { $avg: "$boughtinlastmonth" } } } },
  { $project: { _id: 0, band_order: "$_id", total_products: 1,
      avg_rating: { $round: ["$avg_rating", 2] }, avg_units_sold: { $round: ["$avg_units_sold", 1] },
      price_band: { $switch: { branches: [
        { case: { $eq: ["$_id", 0] }, then: "0-25" },
        { case: { $eq: ["$_id", 25] }, then: "25-50" },
        { case: { $eq: ["$_id", 50] }, then: "50-100" },
        { case: { $eq: ["$_id", 100] }, then: "100-250" },
        { case: { $eq: ["$_id", 250] }, then: "250-500" },
        { case: { $eq: ["$_id", 500] }, then: "500-1000" } ], default: "1000+" } } } },
  { $out: "q7_price_vs_rating_sales" }
])

// Q8. Which top 10 categories sold the most units last month?
db.products.aggregate([
  { $group: { _id: "$category_name", units_sold_last_month: { $sum: "$boughtinlastmonth" } } },
  { $sort: { units_sold_last_month: -1 } }, { $limit: 10 },
  { $project: { _id: 0, category: "$_id", units_sold_last_month: 1 } },
  { $out: "q8_units_sold_by_category" }
])

// Q9. Which top 10 categories give the highest average discount (minimum 500 discounted products)?
db.products.aggregate([
  { $match: { discount_pct: { $gt: 0 } } },
  { $group: { _id: "$category_name", avg_discount_pct: { $avg: "$discount_pct" }, discounted_products: { $sum: 1 } } },
  { $match: { discounted_products: { $gte: 500 } } },
  { $sort: { avg_discount_pct: -1 } }, { $limit: 10 },
  { $project: { _id: 0, category: "$_id", avg_discount_pct: { $round: ["$avg_discount_pct", 1] }, discounted_products: 1 } },
  { $out: "q9_discount_by_category" }
])

// Q10. Which top 10 individual products sold the most units last month?
db.products.aggregate([
  { $sort: { boughtinlastmonth: -1 } }, { $limit: 10 },
  { $project: { _id: 0, title: 1, category: "$category_name", price: 1, stars: 1, units_sold_last_month: "$boughtinlastmonth" } },
  { $out: "q10_top_selling_products" }
])

// Q11. Using $lookup to join products with categories: which top 10 categories have the most products?
db.products.aggregate([
  { $group: { _id: "$category_id", total_products: { $sum: 1 } } },
  { $sort: { total_products: -1 } }, { $limit: 10 },
  { $lookup: { from: "categories", localField: "_id", foreignField: "id", as: "cat" } },
  { $unwind: "$cat" },
  { $project: { _id: 0, category: "$cat.category_name", total_products: 1 } }
])

// Q12. Summary collection: one row per category and price band (powers all dashboard filters and slicers)
db.products.aggregate([
  { $addFields: {
      price_band: { $switch: { branches: [
        { case: { $lt: ["$price", 25] }, then: "0-25" },
        { case: { $lt: ["$price", 50] }, then: "25-50" },
        { case: { $lt: ["$price", 100] }, then: "50-100" },
        { case: { $lt: ["$price", 250] }, then: "100-250" },
        { case: { $lt: ["$price", 500] }, then: "250-500" },
        { case: { $lt: ["$price", 1000] }, then: "500-1000" } ], default: "1000+" } },
      band_order: { $switch: { branches: [
        { case: { $lt: ["$price", 25] }, then: 1 },
        { case: { $lt: ["$price", 50] }, then: 2 },
        { case: { $lt: ["$price", 100] }, then: 3 },
        { case: { $lt: ["$price", 250] }, then: 4 },
        { case: { $lt: ["$price", 500] }, then: 5 },
        { case: { $lt: ["$price", 1000] }, then: 6 } ], default: 7 } } } },
  { $group: {
      _id: { category: "$category_name", price_band: "$price_band", band_order: "$band_order" },
      products: { $sum: 1 },
      price_sum: { $sum: "$price" },
      rated_products: { $sum: { $cond: [{ $gt: ["$stars", 0] }, 1, 0] } },
      rating_sum: { $sum: { $cond: [{ $gt: ["$stars", 0] }, "$stars", 0] } },
      bestsellers: { $sum: { $cond: ["$isbestseller", 1, 0] } },
      units_sold: { $sum: "$boughtinlastmonth" },
      discounted_products: { $sum: { $cond: [{ $gt: ["$discount_pct", 0] }, 1, 0] } },
      discount_sum: { $sum: "$discount_pct" } } },
  { $project: { _id: 0, category: "$_id.category", price_band: "$_id.price_band", band_order: "$_id.band_order",
      products: 1, price_sum: 1, rated_products: 1, rating_sum: 1, bestsellers: 1, units_sold: 1,
      discounted_products: 1, discount_sum: 1 } },
  { $out: "category_price_summary" }
])