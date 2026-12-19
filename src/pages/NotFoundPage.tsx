import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <h1>404 — Page Not Found</h1>
      <p>The page you are looking for does not exist.</p>
      <Link to="/characters?page=1">Back to characters</Link>
    </div>
  );
}
