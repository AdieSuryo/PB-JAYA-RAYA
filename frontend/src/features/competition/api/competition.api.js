import api from '../../../services/api';

export const competitionApi = {
  // params: { search, level, status: 'aktif' | 'selesai' | 'semua', page, limit }
  fetchCompetitions: (params = {}) => api.get('/competition', { params }),

  createCompetition: (payload) => api.post('/competition', payload),

  updateCompetition: (id, payload) => api.patch(`/competition/${id}`, payload),

  deleteCompetition: (id) => api.delete(`/competition/${id}`),
};
