## Tutorial: Build a GraphQL CRUD App (React + Express + MongoDB)

This guide walks intermediate developers through building a full-stack GraphQL CRUD app from scratch. You will implement a GraphQL API with Express and MongoDB, then build a React + Vite UI that consumes the API.

### What you’ll build
- A GraphQL API with queries and mutations for `Book` records
- A MongoDB-backed data model using Mongoose
- A React UI that creates, reads, updates, and deletes books

### Prerequisites
- Node.js 18+ (recommended)
- MongoDB (local or cloud)
- Basic familiarity with JavaScript, Express, and React

---

## 1) Initialize the project structure

Create two folders: `server/` for the backend and `client/` for the frontend.

```
graphql-mini/
	client/
	server/
```

---

## 2) Build the GraphQL server

### 2.1 Initialize the server package
Inside `server/`, initialize a Node project and install dependencies.

```
npm init -y
npm install express express-graphql graphql mongoose cors dotenv
npm install --save-dev nodemon
```

Add scripts in `server/package.json`:

```
"scripts": {
	"start": "node server.js",
	"dev": "nodemon server.js"
}
```

### 2.2 Create the MongoDB model
Create `server/models/Book.js`:

```
const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
	title: String,
	author: String,
	genre: String,
	pages: Number
});

module.exports = mongoose.model('Book', bookSchema);
```

### 2.3 Define the GraphQL schema
Create `server/schema/schema.js`:

```
const graphql = require('graphql');
const Book = require('../models/Book');

const {
	GraphQLObjectType,
	GraphQLString,
	GraphQLSchema,
	GraphQLID,
	GraphQLInt,
	GraphQLList,
	GraphQLNonNull
} = graphql;

const BookType = new GraphQLObjectType({
	name: 'Book',
	fields: () => ({
		id: { type: GraphQLID },
		title: { type: GraphQLString },
		author: { type: GraphQLString },
		genre: { type: GraphQLString },
		pages: { type: GraphQLInt }
	})
});

const RootQuery = new GraphQLObjectType({
	name: 'RootQueryType',
	fields: {
		book: {
			type: BookType,
			args: { id: { type: GraphQLID } },
			resolve(parent, args) {
				return Book.findById(args.id);
			}
		},
		books: {
			type: new GraphQLList(BookType),
			resolve() {
				return Book.find({});
			}
		}
	}
});

const Mutation = new GraphQLObjectType({
	name: 'Mutation',
	fields: {
		addBook: {
			type: BookType,
			args: {
				title: { type: new GraphQLNonNull(GraphQLString) },
				author: { type: new GraphQLNonNull(GraphQLString) },
				genre: { type: GraphQLString },
				pages: { type: GraphQLInt }
			},
			resolve(parent, args) {
				const book = new Book({
					title: args.title,
					author: args.author,
					genre: args.genre,
					pages: args.pages
				});
				return book.save();
			}
		},
		updateBook: {
			type: BookType,
			args: {
				id: { type: new GraphQLNonNull(GraphQLID) },
				title: { type: GraphQLString },
				author: { type: GraphQLString },
				genre: { type: GraphQLString },
				pages: { type: GraphQLInt }
			},
			resolve(parent, args) {
				const updates = {
					title: args.title,
					author: args.author,
					genre: args.genre,
					pages: args.pages
				};
				Object.keys(updates).forEach((key) => {
					if (updates[key] === undefined) delete updates[key];
				});
				return Book.findByIdAndUpdate(args.id, updates, { new: true });
			}
		},
		deleteBook: {
			type: BookType,
			args: {
				id: { type: new GraphQLNonNull(GraphQLID) }
			},
			resolve(parent, args) {
				return Book.findByIdAndDelete(args.id);
			}
		}
	}
});

module.exports = new GraphQLSchema({
	query: RootQuery,
	mutation: Mutation
});
```

### 2.4 Create the Express server
Create `server/server.js`:

```
const express = require('express');
const { graphqlHTTP } = require('express-graphql');
const schema = require('./schema/schema');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/graphql-books');
mongoose.connection.once('open', () => {
	console.log('Connected to MongoDB');
});

app.use('/graphql', graphqlHTTP({
	schema,
	graphiql: true
}));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
	console.log(`Server running at http://localhost:${PORT}/graphql`);
});
```

### 2.5 Add environment variables
Create `server/.env`:

```
MONGODB_URI=mongodb://localhost:27017/graphql-books
```

### 2.6 Run the backend

```
npm run dev
```

Open http://localhost:4000/graphql to use GraphiQL.

Try these sample operations:

**Query**
```
query {
	books {
		id
		title
		author
		genre
		pages
	}
}
```

**Mutation**
```
mutation {
	addBook(title: "Clean Code", author: "Robert C. Martin", genre: "Programming", pages: 464) {
		id
		title
	}
}
```

---

## 3) Build the React client

### 3.1 Create the app
Inside `client/`:

```
npm create vite@latest ./ -- --template react
npm install
```

### 3.2 Implement GraphQL requests
Replace `client/src/App.jsx` with a CRUD UI that uses `fetch` to call the GraphQL endpoint. The UI should:
- Fetch all books on load
- Submit mutations for create and update
- Delete by ID
- Show loading and error states

Use this endpoint in the client:

```
http://localhost:4000/graphql
```

### 3.3 Add styling
Use `client/src/App.css` and `client/src/index.css` to style the UI (grid layout, cards, form fields, buttons).

### 3.4 Run the frontend

```
npm run dev
```

Open http://localhost:5173 and test CRUD operations.

---

## 4) How it works (conceptual overview)

- **GraphQL schema** defines the shape of your data and operations.
- **Resolvers** connect schema fields to database actions.
- **Mutations** handle writes, **queries** handle reads.
- The React UI sends a single POST request with `{ query, variables }` to `/graphql`.

---

## 5) Next steps

- Add pagination and filtering to the `books` query
- Validate inputs in mutations
- Add authentication and authorization
- Replace `express-graphql` with Apollo Server for advanced features

---

## Troubleshooting

- **CORS errors**: Ensure the backend has `cors()` enabled.
- **Mongo connection fails**: Verify `MONGODB_URI` and that MongoDB is running.
- **Client fetch fails**: Confirm the backend is running on port 4000.
