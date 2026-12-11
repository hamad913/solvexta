// Stores and reads project enquiries.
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
    const error = new Error('Enquiry storage is not configured.');
    error.status = 503;
    error.code = 'SUPABASE_NOT_CONFIGURED';
    throw error;
  }
  return supabase;
}

export async function insertEnquiry(payload) {
  const record = { id: crypto.randomUUID(), status: 'new', created_at: new Date().toISOString(), ...payload };
  const supabase = requireSupabase();
  const databasePayload = {
    selected_service_ids: payload.selectedServiceIds,
    full_name: payload.fullName,
    business_name: payload.businessName,
    work_email: payload.workEmail,
    phone_country_code: payload.phoneCountryCode,
    phone_number: payload.phoneNumber,
    country: payload.country,
    service_details: payload.serviceDetails || null,
    project_description: payload.projectDescription,
    timeline: payload.timeline,
    budget_range: payload.budgetRange || null,
    additional_notes: payload.additionalNotes || null,
  };
  const { data, error } = await supabase.from('project_enquiries').insert(databasePayload).select().single();
  if (error) throwDatabaseError('The enquiry could not be saved.', error);
  return data;
}

export async function listEnquiries() {
  const supabase = requireSupabase();
  const { data, error } = await supabase.from('project_enquiries').select('*').order('created_at', { ascending: false });
  if (error) throwDatabaseError('Enquiries could not be loaded.', error);
  return data;
}
