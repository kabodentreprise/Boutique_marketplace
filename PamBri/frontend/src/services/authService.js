import api from '../api';

const register = (userData) => {
    return api.post('/users/', userData);
};

const login = async (credentials) => {
    const response = await api.post('/token', credentials, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
    });
    if (response.data.access_token) {
        localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
};

const logout = () => {
    localStorage.removeItem('user');
};

const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'));
};

const updateProfile = (userData) => {
    return api.put('/users/me', userData);
};



export default {
    register,
    login,
    logout,
    getCurrentUser,
    updateProfile,

};
