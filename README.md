# Tasty Bites Restaurant API

Express.js CRUD API for restaurant menu management.

## Endpoints

- `GET /api/menu` - Retrieve all menu items
- `GET /api/menu/:id` - Retrieve one menu item
- `POST /api/menu` - Create a menu item
- `PUT /api/menu/:id` - Update a menu item
- `DELETE /api/menu/:id` - Delete a menu item

## Middleware

- Request logging middleware:
  - Logs HTTP method, URL, timestamp
  - Logs request body for `POST` and `PUT`
- Validation middleware:
  - `name`: required string, min 3 chars
  - `description`: required string, min 10 chars
  - `price`: required number, greater than 0
  - `category`: required one of `appetizer`, `entree`, `dessert`, `beverage`
  - `ingredients`: required array with at least one value
  - `available`: optional boolean, defaults to `true`

## Status Codes

- `200` successful `GET`, `PUT`, `DELETE`
- `201` successful `POST`
- `400` validation errors
- `404` resource not found

## Run

```bash
npm install
npm test
npm start
```

## Postman Documentation

Add your public Postman documentation URL here before submission:

- Postman Docs URL: `PASTE_YOUR_PUBLIC_POSTMAN_URL_HERE`
