import client from './client'

// POST /auth/login -> { access_token, refresh_token }
export async function login({ username, password }) {
  const { data } = await client.post('/auth/login', { username, password })
  return data
}
