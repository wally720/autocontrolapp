// src/components/Auth/Login.jsx
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { FaGoogle } from 'react-icons/fa';
import VehicleDrawing from '../VehicleDrawing';
import { useNotification } from '../../context/NotificationContext';
import './Auth.css';

const Login = () => {
    const { loginWithGoogle, loginWithEmail } = useAuth();
    const [loading, setLoading] = useState(false);
    const [devEmail, setDevEmail] = useState('');
    const [devPassword, setDevPassword] = useState('');
    const { showNotification } = useNotification();
    const navigate = useNavigate();

    const handleGoogleSignIn = async () => {
        setLoading(true);
        try {
            await loginWithGoogle();
            navigate('/');
        } catch (err) {
            console.error(err);
            showNotification('Error al iniciar sesión con Google. Intentá de nuevo.', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleDevSignIn = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await loginWithEmail(devEmail, devPassword);
            navigate('/');
        } catch (err) {
            console.error(err);
            showNotification('Error al iniciar sesión. Verificá las credenciales.', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-screen auth-screen--login">
            <header className="auth-entry">
                <p className="auth-entry__brand">Auto Gasto PRO</p>
                <VehicleDrawing />
                <p className="auth-entry__caption">Tu bitácora de gastos vehiculares</p>
            </header>

            <section className="auth-panel" aria-labelledby="login-title">
                <h1 className="auth-panel__title" id="login-title">Iniciar sesión</h1>
                <p className="auth-panel__lead">
                    Usá tu cuenta de Google para gestionar tus vehículos.
                </p>
                <button
                    onClick={handleGoogleSignIn}
                    className="google-button"
                    disabled={loading}
                >
                    <FaGoogle aria-hidden="true" />
                    {loading ? 'Cargando...' : 'Continuar con Google'}
                </button>

                <p className="auth-footnote">
                    Al continuar, aceptas la gestión de seguridad y aprobación de acceso de la plataforma.
                </p>

                {import.meta.env.DEV && (
                    <form onSubmit={handleDevSignIn} className="dev-login">
                        <p className="dev-login__label">Acceso de desarrollo</p>
                        <label className="dev-login__field">
                            Correo electrónico
                            <input
                                type="email"
                                value={devEmail}
                                onChange={(e) => setDevEmail(e.target.value)}
                                className="dev-login__input"
                                required
                            />
                        </label>
                        <label className="dev-login__field">
                            Contraseña
                            <input
                                type="password"
                                value={devPassword}
                                onChange={(e) => setDevPassword(e.target.value)}
                                className="dev-login__input"
                                required
                            />
                        </label>
                        <button type="submit" className="dev-login__button" disabled={loading}>
                            {loading ? 'Cargando...' : 'Entrar'}
                        </button>
                    </form>
                )}
            </section>
        </div>
    );
};

export default Login;
