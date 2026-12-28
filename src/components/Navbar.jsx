// src/components/Navbar.jsx
import { useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaBars, FaTachometerAlt, FaChartPie, FaUserShield, FaSignOutAlt } from 'react-icons/fa';
import VehicleSwitcher from '../features/VehicleSwitcher';
import { APP_VERSION } from '../utils/constants';

import { useAuth } from '../context/AuthContext';
import { auth } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { useNotification } from '../context/NotificationContext';
import './Navbar.css';

const Navbar = () => {
  const { userProfile, currentUser } = useAuth();
  const { showNotification } = useNotification();
  const menu = useRef(null);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/login');
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      showNotification('No se pudo cerrar sesión. Intentá de nuevo.', 'error');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <img
          src={`${import.meta.env.BASE_URL}logo.png`}
          alt="AutoGasto Pro Logo"
          className="navbar-logo-placeholder"
        />
        <span className="navbar-title">Auto Gasto PRO</span>
        {!currentUser && <small>v{APP_VERSION}</small>}
      </div>

      {currentUser && userProfile?.status === 'approved' && (
        <>
          <div className="primary-navigation" onClick={() => { menu.current.open = false; }}>
            <NavLink to="/" end><FaTachometerAlt aria-hidden="true" /> Gastos</NavLink>
            <NavLink to="/reports"><FaChartPie aria-hidden="true" /> Reportes</NavLink>
          </div>
          <VehicleSwitcher onOpen={() => { menu.current.open = false; }} />
          <details className="nav-menu" ref={menu} onKeyDown={event => {
            if (event.key === 'Escape') {
              menu.current.open = false;
              menu.current.querySelector('summary').focus();
            }
          }}>
            <summary aria-label="Menú"><FaBars /></summary>
            <div className="nav-panel" onClick={event => {
              if (event.target.closest('a, button')) menu.current.open = false;
            }}>
              <small>Auto Gasto PRO · v{APP_VERSION}</small>
              <div className="navbar-links">
                {userProfile?.role === 'admin' && (
                  <NavLink to="/admin">
                    <FaUserShield />
                    <span>Admin</span>
                  </NavLink>
                )}
              </div>

                <div className="user-profile-nav">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt="Perfil"
                      referrerPolicy="no-referrer"
                      className="user-profile-avatar"
                    />
                  ) : (
                    <span className="user-profile-email">{currentUser.email}</span>
                  )}
                  <button onClick={handleLogout} className="logout-btn" type="button">
                    <FaSignOutAlt />
                    <span>Salir</span>
                  </button>
                </div>
          </div>
          </details>
        </>
      )}
    </nav>
  );
};

export default Navbar;
