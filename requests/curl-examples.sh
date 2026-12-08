#!/usr/bin/env bash
# Примеры curl-запросов для тестирования Express.js API (ПР №20)
# Перед запуском установите зависимости и поднимите сервер: npm install && npm start

BASE_URL="http://localhost:3000"

# Базовые маршруты
curl -i "$BASE_URL/"
curl -i "$BASE_URL/health"
curl -i "$BASE_URL/api/status"

# Пользователи (CRUD + фильтры)
curl -i "$BASE_URL/api/users"
curl -i "$BASE_URL/api/users?role=admin"
curl -i "$BASE_URL/api/users?search=иван"
curl -i "$BASE_URL/api/users/1"
curl -i "$BASE_URL/api/users/abc"

curl -i -X POST "$BASE_URL/api/users" \
  -H "Content-Type: application/json" \
  -d '{"name":"Алексей Смирнов","email":"alex@example.com","role":"user"}'

curl -i -X PUT "$BASE_URL/api/users/1" \
  -H "Content-Type: application/json" \
  -d '{"name":"Иван Обновленный","role":"admin"}'

curl -i -X DELETE "$BASE_URL/api/users/2"

# Товары (CRUD + фильтры)
curl -i "$BASE_URL/api/products"
curl -i "$BASE_URL/api/products?category=electronics&inStock=true&minPrice=5000&maxPrice=40000"
curl -i "$BASE_URL/api/products/1"

curl -i -X POST "$BASE_URL/api/products" \
  -H "Content-Type: application/json" \
  -d '{"name":"Клавиатура","price":6500,"category":"electronics","inStock":true}'

curl -i -X PUT "$BASE_URL/api/products/1" \
  -H "Content-Type: application/json" \
  -d '{"price":47900,"inStock":true}'

curl -i -X DELETE "$BASE_URL/api/products/3"

# Ошибки: 404 и невалидный JSON (400)
curl -i "$BASE_URL/api/unknown"
curl -i -X POST "$BASE_URL/api/users" \
  -H "Content-Type: application/json" \
  -d '{invalid json}'
