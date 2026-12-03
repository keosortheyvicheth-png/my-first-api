const db = require('../config/db');

// 1. GET: ទាញយកទិន្នន័យទំនិញទាំងអស់ពី MySQL
exports.getAllProducts = async (req, res, next) => {
  try {
    const sql = `
      SELECT p.id, p.name, p.price, p.stock, c.name AS category_name
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `;
    const [rows] = await db.query(sql);
    res.status(200).json({ success: true, data: rows });
  } catch (err) {
    next(err);
  }
};

// 2. POST: បន្ថែមទំនិញថ្មីចូល MySQL
exports.createProduct = async (req, res, next) => {
  try {
    const { name, price, stock = 0, category_id = null } = req.body;

    if (!name || price === undefined) {
      return res.status(400).json({
        success: false,
        message: 'សូមបញ្ចូលឈ្មោះ (name) និងតម្លៃ (price) ឱ្យបានគ្រប់គ្រាន់!'
      });
    }

    const sql = 'INSERT INTO products (name, price, stock, category_id) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(sql, [name, price, stock, category_id]);

    res.status(201).json({
      success: true,
      data: { id: result.insertId, name, price, stock, category_id }
    });
  } catch (err) {
    next(err);
  }
};

// 3. PUT: កែប្រែទិន្នន័យតាម ID
exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, price, stock, category_id } = req.body;

    const sql = `
      UPDATE products 
      SET name = COALESCE(?, name),
          price = COALESCE(?, price),
          stock = COALESCE(?, stock),
          category_id = COALESCE(?, category_id)
      WHERE id = ?
    `;
    const [result] = await db.query(sql, [
      name ?? null,
      price ?? null,
      stock ?? null,
      category_id ?? null,
      id
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'រកមិនឃើញទំនិញនេះទេ!' });
    }

    res.status(200).json({ success: true, message: 'កែប្រែទិន្នន័យបានជោគជ័យ!' });
  } catch (err) {
    next(err);
  }
};

// 4. DELETE: លុបទិន្នន័យតាម ID
exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'រកមិនឃើញទំនិញត្រូវលុបទេ!' });
    }

    res.status(200).json({ success: true, message: 'លុបទិន្នន័យបានជោគជ័យ!' });
  } catch (err) {
    next(err);
  }
};