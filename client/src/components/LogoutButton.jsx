
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const LogoutButton = () => {
    const { logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
           const token = localStorage.getItem('token');

            await fetch('http://localhost:5001/api/auth/logout', {
             method: 'POST',
            headers: {
          Authorization: `Bearer ${token}`
        }
      });
    } catch (err) {
      console.error('Logout failed:', err);
    }
        // BROKEN PART 6: Only frontend logic, no server-side invalidation
        logout();
        navigate('/login');
    };  

    return (
        <button onClick={handleLogout} className="btn btn-outline" style={{ width: 'auto', padding: '0.5rem 1.25rem' }}>
            Logout
        </button>
    );
};

export default LogoutButton;
