const pool = require('../config/db');

const getAllCustomers = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM customers WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching customers' });
  }
};

const createCustomer = async (req, res) => {
  try {
    const { name, phone, email, gstin, billing_address, state } = req.body;

    if (!name || !state) {
      return res.status(400).json({ error: 'name and state are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO customers (name, phone, email, gstin, billing_address, state, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, phone || null, email || null, gstin || null, billing_address || null, state, req.user.id]
    );

    res.status(201).json({ id: result.insertId, message: 'Customer created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong creating the customer' });
  }
};

const updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, gstin, billing_address, state } = req.body;

    const [existing] = await pool.query('SELECT * FROM customers WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    await pool.query(
      `UPDATE customers 
       SET name = ?, phone = ?, email = ?, gstin = ?, billing_address = ?, state = ?
       WHERE id = ? AND user_id = ?`,
      [
        name ?? existing[0].name,
        phone ?? existing[0].phone,
        email ?? existing[0].email,
        gstin ?? existing[0].gstin,
        billing_address ?? existing[0].billing_address,
        state ?? existing[0].state,
        id,
        req.user.id
      ]
    );

    res.json({ message: 'Customer updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong updating the customer' });
  }
};

const deleteCustomer = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM customers WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    await pool.query('DELETE FROM customers WHERE id = ? AND user_id = ?', [id, req.user.id]);

    res.json({ message: 'Customer deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong deleting the customer' });
  }
};

module.exports = { getAllCustomers, createCustomer, updateCustomer, deleteCustomer };