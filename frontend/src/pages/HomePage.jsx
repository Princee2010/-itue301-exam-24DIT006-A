function HomePage() {
  return (
    <div className="page">

      {/* Hero Section */}
      <section className="hero">
        <h1>Library Book Management System</h1>

        <p>
          A simple and efficient digital library system for
          managing books, members, and borrowing records.
        </p>
      </section>

      {/* Features */}
      <section>
        <h2>System Features</h2>

        <div className="books-grid">

          <div className="book-card">
            <h3>📚 Book Management</h3>

            <p>
              Browse and view complete information about
              books available in the library.
            </p>
          </div>

          <div className="book-card">
            <h3>🔍 Book Availability</h3>

            <p>
              Easily check whether a book is currently
              available or already borrowed.
            </p>
          </div>

          <div className="book-card">
            <h3>📖 Borrow Books</h3>

            <p>
              Borrow available books by entering member
              and borrowing information.
            </p>
          </div>

          <div className="book-card">
            <h3>👤 Member Management</h3>

            <p>
              Store member information including name,
              email, phone, and department.
            </p>
          </div>

          <div className="book-card">
            <h3>🗃️ Borrowing Records</h3>

            <p>
              Track borrowed books, return dates, and
              borrowing status.
            </p>
          </div>

          <div className="book-card">
            <h3>☁️ MongoDB Database</h3>

            <p>
              Library information is securely stored using
              MongoDB and Mongoose.
            </p>
          </div>

        </div>
      </section>

    </div>
  );
}

export default HomePage;