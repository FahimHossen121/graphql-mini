## GraphQL Books CRUD (React + Node + MongoDB)

A full-stack mini project that demonstrates CRUD operations over GraphQL. The backend exposes a GraphQL API for managing books, and the frontend provides a clean UI to create, read, update, and delete records.

### Features
- GraphQL API with queries and mutations for books
- MongoDB persistence via Mongoose
- React + Vite frontend for CRUD operations
- Built-in GraphiQL playground on the server

### Tech Stack
- Frontend: React 19, Vite
- Backend: Node.js, Express, express-graphql
- Database: MongoDB, Mongoose

### Project Structure
```
client/   # React + Vite frontend
server/   # Express + GraphQL backend
```

### Prerequisites
- Node.js 18+ (recommended)
- MongoDB running locally or a MongoDB URI

### Environment Variables
Create a `.env` file in the `server` folder with:
```
MONGODB_URI=mongodb://localhost:27017/graphql-books
```

### Install & Run
From the project root:

1) Start the backend
```
cd server
npm install
npm run dev
```
The server will run at: http://localhost:4000/graphql

2) Start the frontend
```
cd ../client
npm install
npm run dev
```
The app will run at: http://localhost:5173

### GraphQL API
**Type**
```
Book {
	id: ID
	title: String
	author: String
	genre: String
	pages: Int
}
```

**Queries**
```
books: [Book]
book(id: ID): Book
```

**Mutations**
```
addBook(title: String!, author: String!, genre: String, pages: Int): Book
updateBook(id: ID!, title: String, author: String, genre: String, pages: Int): Book
deleteBook(id: ID!): Book
```

### Notes
- GraphiQL is enabled at the `/graphql` endpoint for quick testing.
- The frontend communicates with the backend via POST requests to `/graphql`.
