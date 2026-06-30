// Syrma SGS Equipment Management System - Shared Supabase Auth Module
// This is the ONLY place the Supabase connection is created. Both the
// lamp login page (login.js) and the main application (app.js) import
// the same client + helpers from here so there is a single source of truth.
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// ---------------------------------------------------------------------
// Supabase Project Connection Settings
// ---------------------------------------------------------------------
const SUPABASE_URL = 'https://oqjotrbrwjqwdevicmec.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ZpVK3J95QH0RF9Ml4qnydA_I7BkUVm-';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,     // keep the user signed in across page refreshes
    autoRefreshToken: true,   // silently refresh the session token
    detectSessionInUrl: false
  }
});

// Page paths (relative, so this works the same on GitHub Pages and locally)
const LOGIN_PAGE = './login.html';
const APP_PAGE = './index.html';

/**
 * Returns the current Supabase auth session, or null if signed out.
 */
export async function getSession() {
  try {
    const { data, error } = await supabase.auth.getSession();
    if (error) {
      console.error('Supabase getSession error:', error);
      return null;
    }
    return data.session;
  } catch (e) {
    console.error('Supabase getSession threw:', e);
    return null;
  }
}

/**
 * Use on the MAIN APP page (index.html).
 * If there is no valid session, immediately redirects to the login page
 * and returns null. If there IS a session, returns it so the caller can
 * continue booting the app.
 */
export async function requireSession() {
  const session = await getSession();
  if (!session) {
    window.location.replace(LOGIN_PAGE);
    return null;
  }
  return session;
}

/**
 * Use on the LOGIN page (login.html).
 * If the visitor already has a valid session, skip the login screen
 * entirely and send them straight into the app.
 * Returns true if a redirect was triggered.
 */
export async function redirectIfAuthenticated() {
  const session = await getSession();
  if (session) {
    window.location.replace(APP_PAGE);
    return true;
  }
  return false;
}

/**
 * Signs a user in with email + password against Supabase Authentication.
 * Only works for users that were manually added via
 * Supabase Dashboard -> Authentication -> Users -> Add user.
 */
export async function signIn(email, password) {
  return await supabase.auth.signInWithPassword({ email, password });
}

/**
 * Fully signs the user out and sends them back to the lamp login page.
 */
export async function logout() {
  try {
    await supabase.auth.signOut();
  } catch (e) {
    console.warn('Sign out request failed, redirecting anyway:', e);
  }
  window.location.replace(LOGIN_PAGE);
}

/**
 * Builds a friendly display name for the header / owner auto-fill from
 * whatever Supabase Auth knows about the signed-in user.
 */
export function deriveDisplayName(user) {
  if (!user) return 'User';
  const meta = user.user_metadata || {};
  if (meta.full_name && String(meta.full_name).trim()) return meta.full_name;
  if (user.email) return user.email.split('@')[0];
  return 'User';
}
