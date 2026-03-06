import axiosDonationInstance from "./axiosDonationInstance";

// Nombre total de dons
export const getDonationCount = async () => {
  return axiosDonationInstance.get("/admin/don/count");
};

// Liste tous les dons
export const listDonationsAdmin = async () => {
  return axiosDonationInstance.get("/admin/don");
};

// Télécharger le reçu PDF d'un don
export const adminDownloadDonationReceipt = async (donationId) => {
  return axiosDonationInstance.get(`/admin/don/${donationId}/receipt`, {
    responseType: "blob",
  });
};