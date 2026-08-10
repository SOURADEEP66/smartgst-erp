const pool = require('../config/db');

const getAllProducts = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching products' });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, hsn_code, unit, selling_price, gst_rate, stock_qty } = req.body;

    if (!name || selling_price === undefined) {
      return res.status(400).json({ error: 'name and selling_price are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO products (name, hsn_code, unit, selling_price, gst_rate, stock_qty, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, hsn_code || null, unit || 'pcs', selling_price, gst_rate || 0, stock_qty || 0, req.user.id]
    );

    res.status(201).json({ id: result.insertId, message: 'Product created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong creating the product' });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, hsn_code, unit, selling_price, gst_rate, stock_qty } = req.body;

    const [existing] = await pool.query('SELECT * FROM products WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await pool.query(
      `UPDATE products 
       SET name = ?, hsn_code = ?, unit = ?, selling_price = ?, gst_rate = ?, stock_qty = ?
       WHERE id = ? AND user_id = ?`,
      [
        name ?? existing[0].name,
        hsn_code ?? existing[0].hsn_code,
        unit ?? existing[0].unit,
        selling_price ?? existing[0].selling_price,
        gst_rate ?? existing[0].gst_rate,
        stock_qty ?? existing[0].stock_qty,
        id,
        req.user.id
      ]
    );

    res.json({ message: 'Product updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong updating the product' });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM products WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await pool.query('DELETE FROM products WHERE id = ? AND user_id = ?', [id, req.user.id]);

    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong deleting the product' });
  }
};

module.exports = { getAllProducts, createProduct, updateProduct, deleteProduct };