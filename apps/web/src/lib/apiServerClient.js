const API_BASE_URL = 'http://localhost:5000';

const apiServerClient = {
  fetch: (path, options = {}) => {
    return fetch(`${API_BASE_URL}${path}`, options);
  },
};

export default apiServerClient;
