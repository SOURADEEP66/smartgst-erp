const pool = require('../config/db');

const getAllVendors = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vendors WHERE user_id = ?', [req.user.id]);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong fetching vendors' });
  }
};

const createVendor = async (req, res) => {
  try {
    const { name, phone, email, gstin, address, state } = req.body;

    if (!name || !state) {
      return res.status(400).json({ error: 'name and state are required' });
    }

    const [result] = await pool.query(
      `INSERT INTO vendors (name, phone, email, gstin, address, state, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [name, phone || null, email || null, gstin || null, address || null, state, req.user.id]
    );

    res.status(201).json({ id: result.insertId, message: 'Vendor created' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong creating the vendor' });
  }
};

const updateVendor = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, phone, email, gstin, address, state } = req.body;

    const [existing] = await pool.query('SELECT * FROM vendors WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    await pool.query(
      `UPDATE vendors 
       SET name = ?, phone = ?, email = ?, gstin = ?, address = ?, state = ?
       WHERE id = ? AND user_id = ?`,
      [
        name ?? existing[0].name,
        phone ?? existing[0].phone,
        email ?? existing[0].email,
        gstin ?? existing[0].gstin,
        address ?? existing[0].address,
        state ?? existing[0].state,
        id,
        req.user.id
      ]
    );

    res.json({ message: 'Vendor updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong updating the vendor' });
  }
};

const deleteVendor = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT * FROM vendors WHERE id = ? AND user_id = ?', [id, req.user.id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Vendor not found' });
    }

    await pool.query('DELETE FROM vendors WHERE id = ? AND user_id = ?', [id, req.user.id]);

    res.json({ message: 'Vendor deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong deleting the vendor' });
  }
};

module.exports = { getAllVendors, createVendor, updateVendor, deleteVendor };