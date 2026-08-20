import { useEffect, useState } from "react";

function BorrowPage() {
  const [books, setBooks] = useState([]);
  const [borrowings, setBorrowings] = useState([]);

  const [memberName, setMemberName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState("");

  const [bookId, setBookId] = useState("");
  const [borrowDate, setBorrowDate] = useState("");
  const [returnDate, setReturnDate] = useState("");

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // ==========================================
  // Load Books
  // ==========================================

  const loadBooks = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/books"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setBooks(result.data);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // Load Borrowing Records
  // ==========================================

  const loadBorrowings = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/borrowings"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setBorrowings(result.data);
    } catch (err) {
      setError(err.message);
    }
  };

  // ==========================================
  // Initial Load
  // ==========================================

  useEffect(() => {
    Promise.all([
      loadBooks(),
      loadBorrowings()
    ]).finally(() => {
      setLoading(false);
    });
  }, []);

  // ==========================================
  // Submit Borrow Form
  // ==========================================

  const handleSubmit = async (event) => {
    event.preventDefault();

    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/v1/borrowings",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            memberName,
            email,
            phone,
            department,
            bookId,
            borrowDate,
            returnDate
          })
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message);
      }

      setMessage("Book borrowed successfully!");

      // Clear form
      setMemberName("");
      setEmail("");
      setPhone("");
      setDepartment("");
      setBookId("");
      setBorrowDate("");
      setReturnDate("");

      // Reload data
      await loadBooks();
      await loadBorrowings();

    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) {
    return (
      <div className="page">
        <h1>Borrow Book</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Borrow Book</h1>

      {message && (
        <p className="success">
          {message}
        </p>
      )}

      {error && (
        <p className="error">
          {error}
        </p>
      )}

      {/* ==================================
          BORROW FORM
      ================================== */}

      <form
        onSubmit={handleSubmit}
        className="borrow-form"
      >
        <div>
          <label>Member Name</label>

          <input
            type="text"
            value={memberName}
            onChange={(e) =>
              setMemberName(e.target.value)
            }
            placeholder="Enter member name"
            required
          />
        </div>

        <div>
          <label>Email</label>

          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            placeholder="Enter email"
            required
          />
        </div>

        <div>
          <label>Phone</label>

          <input
            type="text"
            value={phone}
            onChange={(e) =>
              setPhone(e.target.value)
            }
            placeholder="Enter phone number"
          />
        </div>

        <div>
          <label>Department</label>

          <input
            type="text"
            value={department}
            onChange={(e) =>
              setDepartment(e.target.value)
            }
            placeholder="Enter department"
            required
          />
        </div>

        <div>
          <label>Select Book</label>

          <select
            value={bookId}
            onChange={(e) =>
              setBookId(e.target.value)
            }
            required
          >
            <option value="">
              -- Select Book --
            </option>

            {books
              .filter((book) => book.available)
              .map((book) => (
                <option
                  key={book._id}
                  value={book._id}
                >
                  {book.title} - {book.author}
                </option>
              ))}
          </select>
        </div>

        <div>
          <label>Borrow Date</label>

          <input
            type="date"
            value={borrowDate}
            onChange={(e) =>
              setBorrowDate(e.target.value)
            }
            required
          />
        </div>

        <div>
          <label>Return Date</label>

          <input
            type="date"
            value={returnDate}
            onChange={(e) =>
              setReturnDate(e.target.value)
            }
            required
          />
        </div>

        <button type="submit">
          Borrow Book
        </button>
      </form>

      {/* ==================================
          BORROWING RECORDS
      ================================== */}

      <div className="preview">
        <h2>Borrowing Records</h2>

        {borrowings.length === 0 ? (
          <p>No borrowing records found.</p>
        ) : (
          borrowings.map((borrowing) => (
            <div
              key={borrowing._id}
              className="borrowing-card"
            >
              <h3>
                {borrowing.bookId?.title ||
                  "Unknown Book"}
              </h3>

              <p>
                <strong>Member:</strong>{" "}
                {borrowing.memberId?.name ||
                  "Unknown Member"}
              </p>

              <p>
                <strong>Email:</strong>{" "}
                {borrowing.memberId?.email || "-"}
              </p>

              <p>
                <strong>Borrow Date:</strong>{" "}
                {new Date(
                  borrowing.borrowDate
                ).toLocaleDateString()}
              </p>

              <p>
                <strong>Return Date:</strong>{" "}
                {new Date(
                  borrowing.returnDate
                ).toLocaleDateString()}
              </p>

              <p>
                <strong>Status:</strong>{" "}
                {borrowing.status}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default BorrowPage;