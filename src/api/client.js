import axios from 'axios'

export const API_BASE_URL = 'https://ondcbuyer-staging.costbo.com/api/v1'

export const TOKEN_KEY = 'kadaiz.access_token'
export const REFRESH_KEY = 'kadaiz.refresh_token'

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    accept: 'application/json',
    'content-type': 'application/json',
  },
})

// Attach the access token to every outgoing request, if present.
client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default client
