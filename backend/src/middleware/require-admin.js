// Verifies a Supabase bearer token and an admin membership row.
import { getSupabaseClient } from '../integrations/supabase-client.js';

export async function requireAdmin(request, response, next) {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) {
    return response.status(401).json({
      message: 'Authentication required.',
      code: 'AUTHENTICATION_REQUIRED',
    });
  }
  const supabase = getSupabaseClient();
  if (!supabase) {
    return response.status(503).json({
      message: 'Administrator access is not configured.',
      code: 'ADMIN_ACCESS_NOT_CONFIGURED',
    });
  }
  const token = authorization.slice('Bearer '.length);
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) {
    return response.status(401).json({
      message: 'Invalid or expired session.',
      code: 'INVALID_OR_EXPIRED_SESSION',
    });
  }
  const { data: membership, error: membershipError } = await supabase
    .from('admin_users')
    .select('user_id')
    .eq('user_id', data.user.id)
    .maybeSingle();
  if (membershipError) {
    const lookupError = new Error('Administrator membership could not be verified.');
    lookupError.code = membershipError.code || 'ADMIN_MEMBERSHIP_LOOKUP_FAILED';
    lookupError.cause = membershipError;
    return next(lookupError);
  }
  if (!membership) {
    return response.status(403).json({
      message: "This account doesn't have admin access.",
      code: 'ADMIN_ACCESS_DENIED',
    });
  }
  request.adminUser = data.user;
  return next();
}
