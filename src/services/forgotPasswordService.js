import api from '../axios'

export const sendResetCode = async (email) => {
  return api.post('/forgot-password', { email })
}

export const resetPassword = async (email, code, password, password_confirmation) => {
  return api.post('/reset-password', {
    email,
    code,
    password,
    password_confirmation,
  })
}
