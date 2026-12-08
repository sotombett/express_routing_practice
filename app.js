const express = require('express');
const logger = require('./middleware/logger');
const securityHeaders = require('./middleware/securityHeaders');
const createRateLimiter = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const usersRouter = require('./routes/users');
const productsRouter = require('./routes/products');

const app = express();
const PORT = process.env.PORT || 3000;

const AVAILABLE_ENDPOINTS = [
  'GET /',
  'GET /health',
  'GET /api/status',
  'GET /api/users',
  'GET /api/users/:id',
  'POST /api/users',
  'PUT /api/users/:id',
  'DELETE /api/users/:id',
  'GET /api/products',
  'GET /api/products/:id',
  'POST /api/products',
  'PUT /api/products/:id',
  'DELETE /api/products/:id'
];

// Базовые middleware
app.use(express.json());
app.use(logger);
app.use(securityHeaders);
app.use(createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 100 }));

// Базовые маршруты
app.get('/', (req, res) => {
  res.json({
    message: 'Добро пожаловать в Express.js приложение!',
    endpoints: {
      '/health': 'Проверка состояния сервера',
      '/api/status': 'Статус и аптайм приложения',
      '/api/users': 'Работа с пользователями',
      '/api/products': 'Работа с товарами'
    }
  });
});

app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    memory: process.memoryUsage(),
    uptime: process.uptime()
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Модульные роутеры
app.use('/api/users', usersRouter);
app.use('/api/products', productsRouter);

// Обработка 404
app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден',
    path: req.originalUrl,
    availableEndpoints: AVAILABLE_ENDPOINTS
  });
});

// Централизованная обработка ошибок
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Express сервер запущен на порту ${PORT}`);
  console.log(`Доступен по адресу: http://localhost:${PORT}`);
  console.log('Доступные маршруты:');
  AVAILABLE_ENDPOINTS.forEach((ep) => console.log(`  ${ep}`));
});
