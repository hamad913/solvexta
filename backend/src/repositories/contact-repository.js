// Stores contact messages.
import { getSupabaseClient } from '../integrations/supabase-client.js';

function throwDatabaseError(message, error) {
  const databaseError = new Error(message);
  databaseError.code = error.code;
  databaseError.cause = error;
  throw databaseError;
}

function requireSupabase() {
  const supabase = getSupabaseClient();
  if (!supabase) {
    const error = new Error('Contact storage is not configured.');
    error.status = 503;
    error.code = 'SUPABASE_NOT_CONFIGURED';
    throw error;
  }
  return supabase;
}

export async function insertContactMessage(payload) {
  const record = { id: crypto.randomUUID(), created_at: new Date().toISOString(), ...payload };
  const supabase = requireSupabase();
  const databasePayload = {
    full_name: payload.fullName,
    email: payload.email,
    phone_number: payload.phoneNumber || null,
    subject: payload.subject,
    message: payload.message,
  };
  const { data, error } = await supabase.from('contact_messages').insert(databasePayload).select().single();
  if (error) throwDatabaseError('The message could not be saved.', error);
  return data;
}

export async function listContactMessages() {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('contact_messages')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throwDatabaseError('Contact messages could not be loaded.', error);
  return data;
}
