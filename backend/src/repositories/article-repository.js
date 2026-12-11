// Persists community articles and exposes only approved articles publicly.
import { randomUUID } from 'node:crypto';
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
    const error = new Error('Article submission storage is not configured.');
    error.status = 503;
    throw error;
  }
  return supabase;
}

function makeSlug(title) {
  const titleSlug = title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'article';
  return `${titleSlug}-${randomUUID().slice(0, 8)}`;
}

export async function insertArticleSubmission(payload) {
  const supabase = requireSupabase();
  const { data, error } = await supabase.from('article_submissions').insert({
    author_name: payload.authorName,
    author_email: payload.authorEmail.toLowerCase(),
    title: payload.title,
    slug: makeSlug(payload.title),
    summary: payload.summary,
    body: payload.body,
    status: 'pending',
  }).select('id').single();
  if (error) throwDatabaseError('The article submission could not be saved.', error);
  return data;
}

export async function listPublishedArticles() {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('article_submissions')
    .select('id, title, slug, summary, author_name, published_at')
    .eq('status', 'approved')
    .order('published_at', { ascending: false });
  if (error) throwDatabaseError('Published articles could not be loaded.', error);
  return data;
}

export async function getPublishedArticle(slug) {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('article_submissions')
    .select('id, title, slug, summary, body, author_name, published_at')
    .eq('slug', slug)
    .eq('status', 'approved')
    .maybeSingle();
  if (error) throwDatabaseError('The published article could not be loaded.', error);
  return data;
}

export async function listPendingArticleSubmissions() {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from('article_submissions')
    .select('id, title, summary, body, author_name, author_email, created_at')
    .eq('status', 'pending')
    .order('created_at', { ascending: true });
  if (error) throwDatabaseError('Article submissions could not be loaded.', error);
  return data;
}

export async function reviewArticleSubmission(id, decision, adminId) {
  const supabase = requireSupabase();
  const now = new Date().toISOString();
  const status = decision === 'approve' ? 'approved' : 'rejected';
  const { data, error } = await supabase
    .from('article_submissions')
    .update({
      status,
      reviewed_at: now,
      reviewed_by: adminId,
      published_at: status === 'approved' ? now : null,
    })
    .eq('id', id)
    .eq('status', 'pending')
    .select('id, title, status, published_at')
    .maybeSingle();
  if (error) throwDatabaseError('The article review could not be saved.', error);
  return data;
}
