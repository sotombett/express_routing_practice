const express = require('express');
const router = express.Router();

let users = [
  { id: 1, name: 'Иван Иванов', email: 'ivan@example.com', role: 'admin' },
  { id: 2, name: 'Петр Петров', email: 'petr@example.com', role: 'user' },
  { id: 3, name: 'Мария Сидорова', email: 'maria@example.com', role: 'user' }
];

// Проверка параметра :id
router.param('id', (req, res, next, id) => {
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ error: 'Неверный формат ID' });
  }
  req.userId = Number(id);
  next();
});

// GET /api/users
router.get('/', (req, res) => {
  const { role, search } = req.query;
  let filteredUsers = users;

  if (role) {
    filteredUsers = filteredUsers.filter((user) => user.role === role);
  }

  if (search) {
    const q = String(search).toLowerCase();
    filteredUsers = filteredUsers.filter((user) =>
      user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q)
    );
  }

  res.json({
    data: filteredUsers,
    total: filteredUsers.length
  });
});

// GET /api/users/:id
router.get('/:id', (req, res) => {
  const user = users.find((u) => u.id === req.userId);
  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }
  res.json({ data: user });
});

// POST /api/users
router.post('/', (req, res) => {
  const { name, email, role = 'user' } = req.body || {};

  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({
      error: 'Поля name и email обязательны'
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({
      error: 'Пользователь с таким email уже существует'
    });
  }

  const nextId = users.length > 0 ? Math.max(...users.map((u) => u.id)) + 1 : 1;
  const newUser = {
    id: nextId,
    name: name.trim(),
    email: normalizedEmail,
    role: String(role).trim() || 'user',
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  res.status(201).json({
    message: 'Пользователь создан',
    data: newUser
  });
});

// PUT /api/users/:id
router.put('/:id', (req, res) => {
  const userIndex = users.findIndex((u) => u.id === req.userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }

  const { name, email, role } = req.body || {};

  if (email !== undefined) {
    if (typeof email !== 'string' || !email.trim()) {
      return res.status(400).json({ error: 'Поле email не может быть пустым' });
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (users.some((u) => u.email.toLowerCase() === normalizedEmail && u.id !== req.userId)) {
      return res.status(409).json({
        error: 'Пользователь с таким email уже существует'
      });
    }
    users[userIndex].email = normalizedEmail;
  }

  if (name !== undefined) {
    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: 'Поле name не может быть пустым' });
    }
    users[userIndex].name = name.trim();
  }

  if (role !== undefined && String(role).trim()) {
    users[userIndex].role = String(role).trim();
  }

  users[userIndex].updatedAt = new Date().toISOString();

  res.json({
    message: 'Пользователь обновлен',
    data: users[userIndex]
  });
});

// DELETE /api/users/:id
router.delete('/:id', (req, res) => {
  const userIndex = users.findIndex((u) => u.id === req.userId);
  if (userIndex === -1) {
    return res.status(404).json({ error: 'Пользователь не найден' });
  }

  const deletedUser = users.splice(userIndex, 1)[0];
  res.json({
    message: 'Пользователь удален',
    data: deletedUser
  });
});

module.exports = router;
