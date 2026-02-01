import { useEffect, useMemo, useState } from 'react'
import './App.css'

const GRAPHQL_ENDPOINT = 'http://localhost:4000/graphql'

const BOOK_FIELDS = `
  id
  title
  author
  genre
  pages
`

function App() {
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [formState, setFormState] = useState({
    title: '',
    author: '',
    genre: '',
    pages: ''
  })
  const [editingId, setEditingId] = useState(null)

  const isEditing = useMemo(() => Boolean(editingId), [editingId])

  const fetchBooks = async () => {
    setLoading(true)
    setError('')
    try {
      const data = await graphqlRequest({
        query: `query { books { ${BOOK_FIELDS} } }`
      })
      setBooks(data.books)
    } catch (err) {
      setError(err.message || 'Failed to load books.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBooks()
  }, [])

  const handleInputChange = (event) => {
    const { name, value } = event.target
    setFormState((prev) => ({
      ...prev,
      [name]: value
    }))
  }

  const resetForm = () => {
    setFormState({
      title: '',
      author: '',
      genre: '',
      pages: ''
    })
    setEditingId(null)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    const pagesValue = formState.pages === '' ? null : Number(formState.pages)
    if (Number.isNaN(pagesValue)) {
      setError('Pages must be a number.')
      return
    }

    try {
      if (isEditing) {
        await graphqlRequest({
          query: `mutation UpdateBook($id: ID!, $title: String, $author: String, $genre: String, $pages: Int) {
            updateBook(id: $id, title: $title, author: $author, genre: $genre, pages: $pages) { ${BOOK_FIELDS} }
          }`,
          variables: {
            id: editingId,
            title: formState.title,
            author: formState.author,
            genre: formState.genre || null,
            pages: pagesValue
          }
        })
      } else {
        await graphqlRequest({
          query: `mutation AddBook($title: String!, $author: String!, $genre: String, $pages: Int) {
            addBook(title: $title, author: $author, genre: $genre, pages: $pages) { ${BOOK_FIELDS} }
          }`,
          variables: {
            title: formState.title,
            author: formState.author,
            genre: formState.genre || null,
            pages: pagesValue
          }
        })
      }

      resetForm()
      fetchBooks()
    } catch (err) {
      setError(err.message || 'Failed to save book.')
    }
  }

  const handleEdit = (book) => {
    setEditingId(book.id)
    setFormState({
      title: book.title || '',
      author: book.author || '',
      genre: book.genre || '',
      pages: book.pages?.toString() || ''
    })
  }

  const handleDelete = async (id) => {
    setError('')
    try {
      await graphqlRequest({
        query: `mutation DeleteBook($id: ID!) { deleteBook(id: $id) { id } }`,
        variables: { id }
      })
      fetchBooks()
    } catch (err) {
      setError(err.message || 'Failed to delete book.')
    }
  }

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">GraphQL CRUD</p>
          <h1>Book Manager</h1>
          <p className="subtitle">Create, update, and manage your library using GraphQL.</p>
        </div>
      </header>

      <main className="content">
        <section className="panel">
          <div className="panel-header">
            <h2>{isEditing ? 'Edit book' : 'Add a new book'}</h2>
            {isEditing && (
              <button className="ghost" type="button" onClick={resetForm}>
                Cancel edit
              </button>
            )}
          </div>

          <form className="book-form" onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="title">Title *</label>
              <input
                id="title"
                name="title"
                placeholder="The Pragmatic Programmer"
                value={formState.title}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="author">Author *</label>
              <input
                id="author"
                name="author"
                placeholder="Andy Hunt, Dave Thomas"
                value={formState.author}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="genre">Genre</label>
              <input
                id="genre"
                name="genre"
                placeholder="Programming"
                value={formState.genre}
                onChange={handleInputChange}
              />
            </div>
            <div className="field">
              <label htmlFor="pages">Pages</label>
              <input
                id="pages"
                name="pages"
                type="number"
                min="1"
                placeholder="352"
                value={formState.pages}
                onChange={handleInputChange}
              />
            </div>
            <div className="form-actions">
              <button className="primary" type="submit">
                {isEditing ? 'Update book' : 'Add book'}
              </button>
              <button className="secondary" type="button" onClick={resetForm}>
                Clear
              </button>
            </div>
          </form>

          {error && <div className="error">{error}</div>}
        </section>

        <section className="panel">
          <div className="panel-header">
            <h2>Library</h2>
            <button className="ghost" type="button" onClick={fetchBooks}>
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="state">Loading books…</div>
          ) : books.length === 0 ? (
            <div className="state">No books yet. Add your first one.</div>
          ) : (
            <div className="book-list">
              {books.map((book) => (
                <article key={book.id} className="book-card">
                  <div>
                    <h3>{book.title}</h3>
                    <p className="meta">{book.author}</p>
                    <p className="meta">
                      {book.genre || 'No genre'} · {book.pages ? `${book.pages} pages` : 'Pages N/A'}
                    </p>
                  </div>
                  <div className="card-actions">
                    <button className="ghost" type="button" onClick={() => handleEdit(book)}>
                      Edit
                    </button>
                    <button className="danger" type="button" onClick={() => handleDelete(book.id)}>
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

async function graphqlRequest({ query, variables }) {
  const response = await fetch(GRAPHQL_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables })
  })

  if (!response.ok) {
    throw new Error('Network error while contacting GraphQL server.')
  }

  const payload = await response.json()
  if (payload.errors?.length) {
    throw new Error(payload.errors[0].message)
  }

  return payload.data
}

export default App
