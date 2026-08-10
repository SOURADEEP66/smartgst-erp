const pool = require('../config/db');

const getSalesSummary = async (req, res) => {
  try {
    const [[today]] = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS total 
       FROM invoices WHERE invoice_date = CURDATE()`
    );

    const [[month]] = await pool.query(
      `SELECT COALESCE(SUM(total_amount), 0) AS total 
       FROM invoices 
       WHERE MONTH(invoice_date) = MONTH(CURDATE()) AND YEAR(invoice_date) = YEAR(CURDATE())`
    );

    res.json({
      today_sales: today.total,
      monthly_sales: month.total
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching sales summary' });
  }
};

const getGstSummary = async (req, res) => {
  try {
    const [[result]] = await pool.query(
      `SELECT 
         COALESCE(SUM(total_cgst), 0) AS total_cgst,
         COALESCE(SUM(total_sgst), 0) AS total_sgst,
         COALESCE(SUM(total_igst), 0) AS total_igst
       FROM invoices
       WHERE MONTH(invoice_date) = MONTH(CURDATE()) AND YEAR(invoice_date) = YEAR(CURDATE())`
    );

    const totalGst = 
      parseFloat(result.total_cgst) + parseFloat(result.total_sgst) + parseFloat(result.total_igst);

    res.json({
      total_cgst: result.total_cgst,
      total_sgst: result.total_sgst,
      total_igst: result.total_igst,
      total_gst_collected: round2(totalGst)
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching GST summary' });
  }
};

const getLowStock = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, stock_qty, low_stock_threshold 
       FROM products 
       WHERE stock_qty <= low_stock_threshold
       ORDER BY stock_qty ASC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching low stock items' });
  }
};

const getTopProducts = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
         products.id, 
         products.name, 
         SUM(invoice_items.qty) AS total_qty_sold,
         SUM(invoice_items.total_amount) AS total_revenue
       FROM invoice_items
       JOIN products ON invoice_items.product_id = products.id
       GROUP BY products.id, products.name
       ORDER BY total_qty_sold DESC
       LIMIT 5`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching top products' });
  }
};

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

module.exports = { getSalesSummary, getGstSummary, getLowStock, getTopProducts };