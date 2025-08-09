export const testUsers = {
  valid: {
    email: "teste@exemplo.com",
    password: "123456",
    name: "João Silva", 
    phone: "+55 11 99999-9999"
  },
  edge: {
    email: "MAIUSCULO@EXEMPLO.COM",
    password: "SenhaForte123!@#",
    name: "José da Silva-Santos Jr.",
    phone: "(11) 9 8765-4321"
  },
  google: {
    email: "usuario@gmail.com",
    provider: "google.com"
  }
};

export const invalidData = {
  emails: ["", "invalido", "@gmail.com", "test@"],
  passwords: ["", "123", "12345"],
  phones: ["abc", "123", "+55 11"],
  names: ["", "a".repeat(101)]
};

export const errorMessages = {
  'auth/invalid-email': 'E-mail inválido.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
  'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
  'auth/email-already-in-use': 'Este e-mail já está sendo usado.',
  'auth/requires-recent-login': 'Por favor, saia da conta e entre novamente, depois tente alterar sua senha.'
};