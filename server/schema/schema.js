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

// Define Book Type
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

// Root Query - for reading data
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
      resolve(parent, args) {
        return Book.find({});
      }
    }
  }
});

// Mutations - for creating/updating/deleting data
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
    deleteBook: {
      type: BookType,
      args: {
        id: { type: new GraphQLNonNull(GraphQLID) }
      },
      resolve(parent, args) {
        return Book.findByIdAndDelete(args.id);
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
          if (updates[key] === undefined) {
            delete updates[key];
          }
        });
        return Book.findByIdAndUpdate(args.id, updates, { new: true });
      }
    }
  }
});

module.exports = new GraphQLSchema({
  query: RootQuery,
  mutation: Mutation
});