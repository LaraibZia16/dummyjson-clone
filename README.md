# DummyJSON Clone

A full-stack REST API application inspired by DummyJSON, built for development, testing and educational purposes.

## Features

- Products, Posts, Users and Recipes APIs
- CRUD operations
- Pagination support
- Input validation and error handling
- MongoDB database integration
- Duplicate email protection
- API key protection for public write requests
- Interactive API documentation
- Responsive frontend design

## Technologies Used

- HTML, CSS and JavaScript
- Node.js and Express.js
- MongoDB Atlas
- EJS
- Git and GitHub

## Installation

1. Navigate to the backend folder.
2. Run `npm install`.
3. Configure environment variables using `.env.example`.
4. Run `npm run seed` to seed the database.
5. Run `npm run dev` to start the server.

Open http://localhost:3000 in your browser.

## API Endpoints

| Resource | Endpoint |
|---|---|
| Products | /api/products |
| Posts | /api/posts |
| Users | /api/users |
| Recipes | /api/recipes |

Supported methods: GET, POST, PATCH and DELETE.

Single-record endpoints use MongoDB ObjectIds. Public write requests require an `x-api-key` header.

## Project Structure

- backend/ — Server, controllers, routes, database and middleware.
- frontend/ — EJS templates, CSS, JavaScript and images.

## Disclaimer

This project is inspired by DummyJSON for educational purposes. Unlike the original DummyJSON API, write operations persist changes in MongoDB. It is not an exact API-compatible replacement.