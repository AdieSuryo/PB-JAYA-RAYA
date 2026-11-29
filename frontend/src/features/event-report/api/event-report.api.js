import api from '../../../services/api';

export const eventReportApi = {
  fetchReports: (params = {}) => api.get('/event-report', { params }),

  fetchReport: (uidPertandingan) =>
    api.get(`/event-report/${uidPertandingan}`),

  fetchPetugasOptions: (uidPertandingan) =>
    api.get(`/event-report/${uidPertandingan}/petugas-options`),

  saveReport: (uidPertandingan, payload) =>
    api.put(`/event-report/${uidPertandingan}`, payload),
};
