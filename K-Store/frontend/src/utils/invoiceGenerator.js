import axios from 'axios';

const API_FACTURE_URL = import.meta.env.VITE_API_FACTURE_URL;

/**
 * Télécharge la facture PDF d'une commande depuis le backend.
 * @param {Object} order - L'objet commande
 * @param {Object} user - L'objet utilisateur (contenant le token)
 */
export const generateInvoice = async (order, user) => {
    try {
        const token = user?.token;
        if (!token) {
            alert("Erreur: Vous devez être connecté pour télécharger la facture.");
            return;
        }

        const is_admin = user?.is_admin || user?.is_super_admin;
        const endpoint = is_admin
            ? `${API_FACTURE_URL}/api/admin/orders/${order.id}/pdf`
            : `${API_FACTURE_URL}/api/user/orders/${order.id}/pdf`;

        const response = await axios.get(endpoint, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            responseType: 'blob',
        });

        // Téléchargement du fichier
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `facture_${order.id.slice(0, 8)}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error("Erreur lors du téléchargement de la facture:", error);
        alert("Impossible de télécharger la facture. Veuillez réessayer plus tard.");
    }
};

/**
 * Télécharge le reçu PDF d'un don depuis le backend.
 * @param {Object} donation - L'objet don
 * @param {Object} user - L'objet utilisateur (contenant le token)
 */
export const generateDonationInvoice = async (donation, user) => {
    try {
        const token = user?.token;
        if (!token) {
            alert("Erreur: Vous devez être connecté pour télécharger le reçu.");
            return;
        }

        const is_admin = user?.is_admin || user?.is_super_admin;
        const endpoint = is_admin
            ? `${API_FACTURE_URL}/api/admin/donations/${donation.id}/pdf`
            : `${API_FACTURE_URL}/api/user/donations/${donation.id}/pdf`;

        const response = await axios.get(endpoint, {
            headers: {
                Authorization: `Bearer ${token}`,
            },
            responseType: 'blob',
        });

        // Téléchargement du fichier
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `recu_don_${donation.id.slice(0, 8)}.pdf`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

    } catch (error) {
        console.error("Erreur lors du téléchargement du reçu de don:", error);
        alert("Impossible de télécharger le reçu. Veuillez réessayer plus tard.");
    }
};
