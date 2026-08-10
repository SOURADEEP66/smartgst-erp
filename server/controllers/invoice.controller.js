const pool = require('../config/db');
const { calculateLineItemTax } = require('../utils/gst.util');

const createInvoice = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { customer_id, invoice_date, items } = req.body;

    if (!customer_id || !invoice_date || !Array.isArray(items) || items.length === 0) {
      connection.release();
      return res.status(400).json({ error: 'customer_id, invoice_date, and at least one item are required' });
    }

    // Business assumed to be in West Bengal for now (seller state)
    const SELLER_STATE = 'West Bengal';

    const [customerRows] = await connection.query('SELECT * FROM customers WHERE id = ?', [customer_id]);
    if (customerRows.length === 0) {
      connection.release();
      return res.status(404).json({ error: 'Customer not found' });
    }
    const customer = customerRows[0];

    await connection.beginTransaction();

    let totalTaxable = 0, totalCgst = 0, totalSgst = 0, totalIgst = 0, totalAmount = 0;
    const lineItemsToInsert = [];

    for (const item of items) {
      const { product_id, qty, discount = 0 } = item;

      const [productRows] = await connection.query('SELECT * FROM products WHERE id = ?', [product_id]);
      if (productRows.length === 0) {
        throw new Error(`Product with id ${product_id} not found`);
      }
      const product = productRows[0];

      if (product.stock_qty < qty) {
        throw new Error(`Insufficient stock for ${product.name}. Available: ${product.stock_qty}, requested: ${qty}`);
      }

      const calc = calculateLineItemTax({
        qty,
        rate: parseFloat(product.selling_price),
        discount,
        gstRate: parseFloat(product.gst_rate),
        sellerState: SELLER_STATE,
        buyerState: customer.state
      });

      lineItemsToInsert.push({
        product_id,
        qty,
        rate: product.selling_price,
        discount,
        gst_rate: product.gst_rate,
        ...calc
      });

      totalTaxable += calc.taxable;
      totalCgst += calc.cgst;
      totalSgst += calc.sgst;
      totalIgst += calc.igst;
      totalAmount += calc.total;

      // Decrease stock
      await connection.query('UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?', [qty, product_id]);
    }

    const invoiceNo = `INV-${Date.now()}`;

    const [invoiceResult] = await connection.query(
      `INSERT INTO invoices (customer_id, invoice_no, invoice_date, place_of_supply, total_taxable, total_cgst, total_sgst, total_igst, total_amount, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'unpaid')`,
      [customer_id, invoiceNo, invoice_date, customer.state, round2(totalTaxable), round2(totalCgst), round2(totalSgst), round2(totalIgst), round2(totalAmount)]
    );

    const invoiceId = invoiceResult.insertId;

    for (const li of lineItemsToInsert) {
      await connection.query(
        `INSERT INTO invoice_items (invoice_id, product_id, qty, rate, discount, gst_rate, taxable_amount, cgst_amount, sgst_amount, igst_amount, total_amount)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [invoiceId, li.product_id, li.qty, li.rate, li.discount, li.gst_rate, li.taxable, li.cgst, li.sgst, li.igst, li.total]
      );
    }

    await connection.commit();
    connection.release();

    res.status(201).json({
      id: invoiceId,
      invoice_no: invoiceNo,
      total_amount: round2(totalAmount),
      message: 'Invoice created'
    });

  } catch (err) {
    await connection.rollback();
    connection.release();
    console.error(err);
    res.status(500).json({ error: err.message || 'Something went wrong creating the invoice' });
  }
};

const getAllInvoices = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT invoices.*, customers.name AS customer_name 
       FROM invoices JOIN customers ON invoices.customer_id = customers.id
       ORDER BY invoices.created_at DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching invoices' });
  }
};

const getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;
    const [invoiceRows] = await pool.query(
      `SELECT invoices.*, customers.name AS customer_name 
       FROM invoices JOIN customers ON invoices.customer_id = customers.id
       WHERE invoices.id = ?`,
      [id]
    );
    if (invoiceRows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const [itemRows] = await pool.query(
      `SELECT invoice_items.*, products.name AS product_name 
       FROM invoice_items JOIN products ON invoice_items.product_id = products.id
       WHERE invoice_id = ?`,
      [id]
    );

    res.json({ ...invoiceRows[0], items: itemRows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching the invoice' });
  }
};

function round2(num) {
  return Math.round((num + Number.EPSILON) * 100) / 100;
}

module.exports = { createInvoice, getAllInvoices, getInvoiceById };