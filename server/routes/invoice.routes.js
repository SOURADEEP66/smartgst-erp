const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const authMiddleware = require('../middleware/auth.middleware');

// GET invoices
router.get('/', authMiddleware, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT invoices.*, customers.name AS customer_name
       FROM invoices
       JOIN customers ON invoices.customer_id = customers.id
       WHERE invoices.user_id = ?
       ORDER BY invoices.id DESC`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch invoices' });
  }
});

// CREATE invoice
router.post('/', authMiddleware, async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { customer_id, invoice_date, items } = req.body;

    if (!customer_id || !invoice_date || !items || items.length === 0) {
      connection.release();
      return res.status(400).json({ error: 'Missing invoice data' });
    }

    await connection.beginTransaction();

    const [countRows] = await connection.query(
      'SELECT COUNT(*) AS count FROM invoices WHERE user_id = ?',
      [req.user.id]
    );

    const nextNumber = countRows[0].count + 1;
    const invoiceNo = `INV-${new Date().getFullYear()}-${String(nextNumber).padStart(4, '0')}`;

    let totalTaxable = 0;
    let totalTax = 0;

    for (const item of items) {
      const taxable = Number(item.qty) * Number(item.rate);
      const tax = (taxable * Number(item.gst_rate)) / 100;
      totalTaxable += taxable;
      totalTax += tax;
    }

    const [invoiceResult] = await connection.query(
      `INSERT INTO invoices
        (user_id, customer_id, invoice_no, invoice_date, place_of_supply,
         total_taxable, total_cgst, total_sgst, total_igst, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        customer_id,
        invoiceNo,
        invoice_date,
        'West Bengal',
        totalTaxable,
        totalTax / 2,
        totalTax / 2,
        0,
        totalTaxable + totalTax,
        'unpaid',
      ]
    );

    const invoiceId = invoiceResult.insertId;

    for (const item of items) {
      const taxable = Number(item.qty) * Number(item.rate);
      const tax = (taxable * Number(item.gst_rate)) / 100;

      await connection.query(
        `INSERT INTO invoice_items
          (invoice_id, product_id, qty, rate, discount, gst_rate,
           taxable_amount, cgst_amount, sgst_amount, igst_amount, total_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          invoiceId,
          item.product_id,
          item.qty,
          item.rate,
          0,
          item.gst_rate,
          taxable,
          tax / 2,
          tax / 2,
          0,
          taxable + tax,
        ]
      );

      await connection.query(
        'UPDATE products SET stock_qty = stock_qty - ? WHERE id = ? AND user_id = ?',
        [item.qty, item.product_id, req.user.id]
      );
    }

    await connection.commit();

    res.status(201).json({
      message: 'Invoice saved successfully',
      invoice_id: invoiceId,
      invoice_no: invoiceNo,
    });
  } catch (err) {
    await connection.rollback();
    console.error(err);
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
});

module.exports = router;