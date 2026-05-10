import api from './api'

export type AuthResponse = {
  token: string
  user: {
    id: string
    email: string
    name: string | null
  }
}

export async function loginRequest(input: { email: string; password: string }) {
  const { data } = await api.post<AuthResponse>('/api/auth/login', input)
  return data
}

export async function signupRequest(input: {
  email: string
  password: string
  name?: string
}) {
  const { data } = await api.post<AuthResponse>('/api/auth/signup', input)
  return data
}

export async function getMe() {
  const { data } = await api.get<{ user: AuthResponse['user'] }>('/api/auth/me')
  return data
}
