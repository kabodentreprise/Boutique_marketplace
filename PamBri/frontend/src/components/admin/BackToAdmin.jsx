import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import './BackToAdmin.css';

const BackToAdmin = () => {
    const { user } = useContext(AuthContext);

    if (!user?.is_admin) {
        return null;
    }

    return (
        <div className="back-to-admin">
            <div className="admin-banner">
                <span className="admin-label">🔧 Mode Administrateur</span>
                <Link to="/admin/products" className="back-to-admin-btn">
                    Retour à l'Administration
                </Link>
            </div>
        </div>
    );
};

export default BackToAdmin;
