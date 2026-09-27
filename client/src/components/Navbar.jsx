import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <header className="navbar">
      <NavLink to="/" className="brand">Unpack AI</NavLink>
      <nav>
        <NavLink to="/" end>Workspace</NavLink>
        <NavLink to="/history">History</NavLink>
        <NavLink to="/saved-terms">Saved terms</NavLink>
        <button onClick={logout}>Log out</button>
      </nav>
    </header>
  );
}
