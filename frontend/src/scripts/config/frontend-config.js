export const frontendConfig = Object.freeze({
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000',
  isChatbotEnabled: import.meta.env.VITE_CHATBOT_ENABLED === 'true',
});
