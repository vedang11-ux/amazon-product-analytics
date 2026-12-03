# Amazon Products Analytics (MongoDB, Python, Power BI)

## Business problem
Which categories have the most products, best ratings, highest prices and highest sales on Amazon, and how does price relate to ratings and sales?

## Dataset
Amazon Products Dataset 2023 (1.4M products) from Kaggle: 1,426,337 products and 248 categories.

## Pipeline
Kaggle CSV -> Python (cleaning) -> MongoDB (local) -> aggregation queries -> category x price band summary -> CSV -> Power BI

## Tools
Python, Pandas, NumPy, PyMongo, MongoDB, MongoDB Compass, Power BI (DAX)

## Data cleaning
- Removed duplicate asin and rows with missing title or price = 0
- Rows: 1,426,337 -> 1,393,564 (32,773 removed)
- Created discount_pct and joined category names
- Loaded in batches of 50,000 and created indexes

## MongoDB queries
queries.js: Q1 to Q11 ($group, $bucket, $match, $lookup) and Q12, a category x price band summary collection (1,489 rows) that powers the interactive dashboard.

## Dashboard (3 pages, navigator and synced slicers for price band and category)
![Overview](screenshots/page1_overview.png)
![Category](screenshots/page2_category.png.png)
![Pricing](screenshots/page3_pricing.png.png)

## Key insights
- Average price $44.4, average rating 4.4, 8,469 bestsellers (0.6%)
- Girls' Clothing and Boys' Clothing have the most products
- Sports & Fitness has the most bestsellers (483)
- Computers & Tablets has the highest average price ($571.87)
- About 83% of products cost under $50
- Average monthly units sold fall sharply as price rises (174 per product in $0-25 vs 2 above $1000), while rating stays stable (4.25 to 4.41)
- Linear correlation of price with rating (-0.08) and sales (-0.03) is weak

## Notes
- Data is stored in a local MongoDB instance.
- boughtInLastMonth values are approximate (rounded by the source), so several products tie at 100,000 units.

## How to run
1. Download the dataset from Kaggle and place the CSVs in the project folder
2. Run Amazon_Product_Analytics.ipynb
3. Run the queries in queries.js in mongosh
4. Open powerbi/amazon_dashboard.pbix