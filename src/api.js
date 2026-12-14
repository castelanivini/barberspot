import axios from 'axios'

// Vite em desenvolvimento e Vercel em produção encaminham /api ao Fastify.
export const api = axios.create({ baseURL: '/api', timeout: 15000 })

api.interceptors.response.use(
  ({ status, data }) => {
    if (status === 204) return
    // Uma falha no proxy pode devolver HTML mesmo com status 200.
    if (!data || typeof data !== 'object') {
      throw new Error('A API retornou uma resposta inesperada.')
    }
    return data
  },
  error => {
    if (!error.response) {
      const timeout = error.code === 'ECONNABORTED'
      throw new Error(timeout
        ? 'A API demorou para responder. Tente novamente.'
        : 'Não foi possível conectar à API. Tente novamente.')
    }

    const { status, data } = error.response
    // Credenciais inválidas no login também geram 401, mas não expiram a sessão.
    if (data?.code === 'UNAUTHENTICATED') {
      window.dispatchEvent(new Event('session-expired'))
    }

    // Preserva os erros de campo do Zod e o status usado pela agenda.
    throw Object.assign(new Error(data?.msg ?? data?.error ?? 'A API retornou uma resposta inesperada.'), {
      status,
      code: data?.code,
      fields: data?.fields,
    })
  },
)
