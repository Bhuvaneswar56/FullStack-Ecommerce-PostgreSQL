import axios from 'axios'

// All API calls go through this — if backend URL changes,
// you update it in ONE place only
const api = axios.create({
  baseURL: 'http://localhost:8000'
})

export default api