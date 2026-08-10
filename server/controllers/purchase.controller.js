const pool = require('../config/db');

const createPurchase = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { vendor_id, purchase_date, items } = req.body;

    if (!vendor_id || !purchase_date || !Array.isArray(items) || items.length === 0) {
      connection.release();
      return res.status(400).json({ error: 'vendor_id, purchase_date, and at least one item are required' });
    }

    const [vendorRows] = await connection.query(
      'SELECT * FROM vendors WHERE id = ? AND user_id = ?',
      [vendor_id, req.user.id]
    );
    if (vendorRows.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Vendor not found' });
    }

    await connection.beginTransaction();

    let totalTaxable = 0, totalTax = 0, totalAmount = 0;
    const lineItemsToInsert = [];

    for (const item of items) {
      const { product_id, qty, rate, discount = 0, gst_rate } = item;

      const [productRows] = await connection.query(
        'SELECT * FROM products WHERE id = ? AND user_id = ?',
        [product_id, req.user.id]
      );
      if (productRows.length === 0) {
        throw new Error(`Product with id ${product_id} not found`);
      }

      const taxable = round2(qty * rate - discount);
      if (taxable < 0) {
        throw new Error(`Discount exceeds line total for product ${product_id}`);
      }
      const tax = round2((taxable * gst_rate) / 100);
      const total = round2(taxable + tax);

      lineItemsToInsert.push({ product_id, qty, rate, discount, gst_rate, taxable, tax, total });

      totalTaxable += taxable;
      totalTax += tax;
      totalAmount += total;

      // Increase stock (opposite of invoice logic)
      await connection.query(
        'UPDATE products SET stock_qty = stock_qty + ? WHERE id = ? AND user_id = ?',
        [qty, product_id, req.user.id]
      );
    }

    const purchaseNo = `PUR-${Date.now()}`;

    const [purchaseResult] = await connection.query(
      `INSERT INTO purchases (vendor_id, purchase_no, purchase_date, total_taxable, total_tax, total_amount, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [vendor_id, purchaseNo, purchase_date, round2(totalTaxable), round2(totalTax), round2(totalAmount), req.user.id]
    );

    const purchaseId = purchaseResult.insertId;

    for (const li of lineItemsToInsert) {
      await connection.query(
        `INSERT INTO purchase_items (purchase_id, product_id, qty, rate, discount, gst_rate, taxable_amount, tax_amount, total_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [purchaseId, li.product_id, li.qty, li.rate, li.discount, li.gst_rate, li.taxable, li.tax, li.total]
      );
    }

    await connection.commit();
    connection.release();

    res.status(201).json({
      id: purchaseId,
      purchase_no: purchaseNo,
      total_amount: round2(totalAmount),
      message: 'Purchase created'
    });

  } catch (err) {
    await connection.rollback();
    connection.release();
    console.error(err);
    res.status(500).json({ error: err.message || 'Something went wrong creating the purchase' });
  }
};

const getAllPurchases = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT purchases.*, vendors.name AS vendor_name 
       FROM purchases JOIN vendors ON purchases.vendor_id = vendors.id
       WHERE purchases.user_id = ?
       ORDER BY purchases.created_at DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching purchases' });
  }
};

const getPurchaseById = async (req, res) => {
  try {
    const { id } = req.params;
    const [purchaseRows] = await pool.query(
      `SELECT purchases.*, vendors.name AS vendor_name 
       FROM purchases JOIN vendors ON purchases.vendor_id = vendors.id
       WHERE purchases.id = ? AND purchases.user_id = ?`,
      [id, req.user.id]
    );
    if (purchaseRows.length === 0) {
      return res.status(404).json({ error: 'Purchase not found' });
    }

    const [itemRows] = await pool.query(
      `SELECT purchase_items.*, products.name AS product_name 
       FROM purchase_items JOIN products ON purchase_items.product_id = products.id
       WHERE purchase_id = ?`,
      [id]
    );

    res.json({ ...purchaseRows[0], items: itemRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching the purchase' });
  }
};

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

module.exports = { createPurchase, getAllPurchases, getPurchaseById };