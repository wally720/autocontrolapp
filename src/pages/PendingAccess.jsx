// src/pages/PendingAccess.jsx
import { useAuth } from '../context/AuthContext';
import { auth } from '../config/firebase';
import { signOut } from 'firebase/auth';
import { FiClock, FiLock } from 'react-icons/fi';
import '../components/Auth/Auth.css';

const BLOCKED_COPY = {
    variant: 'blocked',
    icon: FiLock,
    kicker: 'Acceso restringido',
    title: 'Cuenta bloqueada',
    body: [
        'Tu cuenta fue bloqueada por un administrador y no tiene acceso al sistema.',
        'Si creés que se trata de un error, contactá al administrador.',
    ],
};

const PENDING_COPY = {
    variant: 'pending',
    icon: FiClock,
    kicker: 'Validación requerida',
    title: 'Acceso pendiente',
    body: [
        'Tu cuenta ha sido registrada correctamente, pero aún está pendiente de aprobación por un administrador.',
        'Por favor, espera a que validemos tu cuenta para poder acceder al sistema.',
    ],
};

const PendingAccess = () => {
    const { userProfile } = useAuth();

    const handleLogout = () => {
        signOut(auth);
    };

    const copy = userProfile?.status === 'blocked' ? BLOCKED_COPY : PENDING_COPY;
    const StatusIcon = copy.icon;

    return (
        <div className="auth-screen auth-screen--status">
            <section className="auth-panel auth-status" data-status={copy.variant} aria-labelledby="access-title">
                <p className="auth-status__label">
                    <StatusIcon aria-hidden="true" />
                    {copy.kicker}
                </p>
                <h1 className="auth-panel__title" id="access-title">{copy.title}</h1>
                {userProfile?.email && (
                    <p className="auth-status__account">Cuenta: <strong>{userProfile.email}</strong></p>
                )}
                <div className="auth-status__body">
                    {copy.body.map((line) => <p key={line}>{line}</p>)}
                </div>
                <button
                    onClick={handleLogout}
                    className="auth-button"
                >
                    Cerrar sesión
                </button>
            </section>
        </div>
    );
};

export default PendingAccess;
