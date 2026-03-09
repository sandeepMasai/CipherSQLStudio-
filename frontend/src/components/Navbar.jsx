import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/components/_navbar.scss';

export function Navbar() {
  const { user, loading, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__brand">
          <span className="navbar__brand-icon">◆</span>
          CipherSQLStudio
        </Link>
        <nav className="navbar__nav">
          <Link to="/" className="navbar__link">
            Assignments
          </Link>
          {loading ? (
            <span className="navbar__loading">…</span>
          ) : user ? (
            <div className="navbar__user">
              <span className="navbar__name">{user.name || user.email}</span>
              <button type="button" className="navbar__btn navbar__btn--logout" onClick={logout}>
                Log out
              </button>
            </div>
          ) : (
            <div className="navbar__auth">
              <Link to="/login" className="navbar__btn navbar__btn--outline">
                Log in
              </Link>
              <Link to="/signup" className="navbar__btn navbar__btn--primary">
                Sign up
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
