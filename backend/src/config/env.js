// Loads and validates backend environment variables.
import 'dotenv/config';

function readEnvironment(name, fallback) {
  return process.env[name] || fallback;
}

export const env = Object.freeze({
  port: Number(readEnvironment('PORT', '4000')),
  frontendOrigins: readEnvironment('FRONTEND_ORIGIN', 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
  supabaseUrl: readEnvironment('SUPABASE_URL', ''),
  supabaseServiceRoleKey: readEnvironment('SUPABASE_SERVICE_ROLE_KEY', ''),
  resendApiKey: readEnvironment('RESEND_API_KEY', ''),
  resendFromEmail: readEnvironment('RESEND_FROM_EMAIL', ''),
  resendToEmail: readEnvironment('RESEND_TO_EMAIL', 'hammadqamar913@gmail.com'),
  llmApiKey: readEnvironment('LLM_API_KEY', ''),
  llmModel: readEnvironment('LLM_MODEL', 'gpt-4o-mini'),
});
