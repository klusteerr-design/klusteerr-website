export const PENDING_INQUIRIES_KEY = 'klusteerr_pending_inquiries';
export const LAST_INQUIRY_TIME_KEY = 'klusteerr_last_inquiry_time';
export const LAST_INQUIRY_EMAIL_KEY = 'klusteerr_last_inquiry_email';
export const DUPLICATE_COOLDOWN_MS = 30000;

/**
 * Checks whether the same email recently completed a successful inquiry submission.
 */
export function isRecentSuccessfulSubmission(email, storage = globalThis.sessionStorage, now = Date.now()) {
  if (!storage || !email) return false;
  try {
    const lastTime = storage.getItem(LAST_INQUIRY_TIME_KEY);
    const lastEmail = storage.getItem(LAST_INQUIRY_EMAIL_KEY);
    if (lastTime && lastEmail === email) {
      const elapsed = now - parseInt(lastTime, 10);
      return Number.isFinite(elapsed) && elapsed >= 0 && elapsed < DUPLICATE_COOLDOWN_MS;
    }
  } catch {
    // Ignore storage access errors in privacy-restricted browsers
  }
  return false;
}

/**
 * Records a successful submission timestamp for duplicate prevention.
 * Must only be called after Supabase confirms the insert succeeded.
 */
export function recordSuccessfulSubmission(email, storage = globalThis.sessionStorage, now = Date.now()) {
  if (!storage || !email) return;
  try {
    storage.setItem(LAST_INQUIRY_TIME_KEY, String(now));
    storage.setItem(LAST_INQUIRY_EMAIL_KEY, email);
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Stores an unsent draft locally after a failed submission so the visitor does not lose work.
 * Explicitly marked as unsent (sentToServer: false).
 */
export function saveUnsentInquiryDraft(payload, storage = globalThis.localStorage, nowIso = new Date().toISOString()) {
  if (!storage || !payload) return false;
  try {
    const existing = JSON.parse(storage.getItem(PENDING_INQUIRIES_KEY) || '[]');
    const list = Array.isArray(existing) ? existing : [];
    const entry = {
      ...payload,
      sentToServer: false,
      saved_at: nowIso
    };
    const matchIdx = list.findIndex(
      (item) => item && item.email === payload.email && item.service_required === payload.service_required
    );
    if (matchIdx >= 0) {
      list[matchIdx] = entry;
    } else {
      list.push(entry);
    }
    storage.setItem(PENDING_INQUIRIES_KEY, JSON.stringify(list));
    return true;
  } catch {
    return false;
  }
}

/**
 * Removes any matching unsent local draft once Supabase insertion succeeds.
 */
export function clearUnsentInquiryDraft(payload, storage = globalThis.localStorage) {
  if (!storage || !payload) return;
  try {
    const existing = JSON.parse(storage.getItem(PENDING_INQUIRIES_KEY) || '[]');
    if (!Array.isArray(existing) || existing.length === 0) return;
    const remaining = existing.filter(
      (item) => !(item && item.email === payload.email && item.service_required === payload.service_required)
    );
    if (remaining.length === 0) {
      storage.removeItem(PENDING_INQUIRIES_KEY);
    } else {
      storage.setItem(PENDING_INQUIRIES_KEY, JSON.stringify(remaining));
    }
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Submits a validated project inquiry payload to `public.inquiries` in Supabase.
 * Never returns ok: true unless Supabase insert confirms without error.
 */
export async function submitInquiryToSupabase(payload, { supabaseLib, supabaseUrl, supabaseKey, logger = console } = {}) {
  if (!supabaseUrl || !supabaseKey) {
    logger.error('[Klusteerr Inquiry] Database submission blocked: missing Supabase environment configuration.');
    return {
      ok: false,
      reason: 'missing_env_config',
      userMessage: 'Our inquiry service is temporarily misconfigured on this deployment.'
    };
  }

  if (!supabaseLib || typeof supabaseLib.createClient !== 'function') {
    logger.error('[Klusteerr Inquiry] Database submission blocked: Supabase client SDK is unavailable.');
    return {
      ok: false,
      reason: 'client_unavailable',
      userMessage: 'Could not initialize the submission client. Please check your connection or disable script blockers and retry.'
    };
  }

  try {
    const client = supabaseLib.createClient(supabaseUrl, supabaseKey);
    const { error } = await client.from('inquiries').insert([payload]);

    if (error) {
      logger.error('[Klusteerr Inquiry] Supabase insert failed:', {
        code: error.code || null,
        status: error.status || null,
        message: error.message || 'Unknown insert error'
      });
      return {
        ok: false,
        reason: 'supabase_insert_error',
        userMessage: 'We could not deliver your project inquiry to our server right now.'
      };
    }

    return { ok: true };
  } catch (err) {
    logger.error('[Klusteerr Inquiry] Network or unexpected error during submission:', {
      name: err?.name || 'Error',
      message: err?.message || 'Unexpected request failure'
    });
    return {
      ok: false,
      reason: 'network_error',
      userMessage: 'A network error prevented your inquiry from reaching Klusteerr. Please check your connection and retry.'
    };
  }
}
