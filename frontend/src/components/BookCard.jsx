function BookCard({
  title,
  author,
  category,
  available
}) {
  return (
    <div className="book-card">
      <h3>{title}</h3>

      <p>
        <strong>Author:</strong> {author}
      </p>

      <span className="category">
        {category}
      </span>

      <div>
        {available ? (
          <span className="available">
            Available
          </span>
        ) : (
          <span className="not-available">
            Not Available
          </span>
        )}
      </div>
    </div>
  );
}

export default BookCard;