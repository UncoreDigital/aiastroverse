/**
 * Supabase Edge Function: delete-account
 *
 * Secure self-service permanent account deletion.
 * - Requires a valid authenticated user JWT in the `Authorization` header.
 * - Deletes ONLY the authenticated caller's own data (never accepts a target user_id).
 * - Cleans up all private files under `palm-images/<caller.id>/` BEFORE deleting
 *   the auth user so private palm photographs are never left orphaned.
 * - Deletes the auth identity via the server-only service-role key, which cascades
 *   across profiles, birth_profiles, saved_horoscopes, tarot_history,
 *   compatibility_reports, and palm_readings.
 *
 * Required secrets (set in Supabase Edge Function secrets, NEVER in VITE_*):
 *   SUPABASE_URL
 *   SUPABASE_ANON_KEY
 *   SUPABASE_SERVICE_ROLE_KEY
 */
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

const PALM_BUCKET = 'palm-images';

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...CORS_HEADERS,
      'Content-Type': 'application/json',
    },
  });
}

async function listAllUserFiles(adminClient, userId) {
  const collected: string[] = [];
  let offset = 0;
  const pageSize = 100;

  while (true) {
    const { data, error } = await adminClient.storage
      .from(PALM_BUCKET)
      .list(userId, { limit: pageSize, offset });

    if (error) {
      throw new Error(`Could not list private palm images: ${error.message}`);
    }
    if (!data || data.length === 0) break;

    for (const item of data) {
      if (item.name && !item.name.includes('..')) {
        collected.push(`${userId}/${item.name}`);
      }
    }

    if (data.length < pageSize) break;
    offset += pageSize;
  }

  return collected;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }
  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed.' }, 405);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY') ?? '';
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  if (!supabaseUrl || !anonKey || !serviceRoleKey) {
    return jsonResponse(
      { error: 'Account deletion service is not configured on the server.' },
      500
    );
  }

  const authHeader = req.headers.get('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return jsonResponse({ error: 'Authentication required.' }, 401);
  }

  // Require explicit confirmation phrase in request body
  let body: { confirm?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  if (body.confirm !== 'DELETE') {
    return jsonResponse(
      { error: 'Explicit confirmation ("DELETE") is required to delete your account.' },
      400
    );
  }

  // Verify the caller strictly from their signed JWT
  const userClient = createClient(supabaseUrl, anonKey, {
    global: { headers: { Authorization: authHeader } },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData?.user?.id) {
    return jsonResponse({ error: 'Invalid or expired authentication session.' }, 401);
  }

  const userId = userData.user.id;
  const adminClient = createClient(supabaseUrl, serviceRoleKey);

  // 1. Purge all private palm photographs first so deletion is safe to retry on error
  try {
    const files = await listAllUserFiles(adminClient, userId);
    if (files.length > 0) {
      const { error: removeError } = await adminClient.storage
        .from(PALM_BUCKET)
        .remove(files);
      if (removeError) {
        return jsonResponse(
          {
            error:
              'Could not remove all private palm photographs. Your account was kept intact so you can retry safely.',
          },
          500
        );
      }
    }
  } catch (err) {
    return jsonResponse(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Could not clean up private storage before account deletion.',
      },
      500
    );
  }

  // 2. Delete auth user (cascades to profiles, birth_profiles, saved_horoscopes,
  //    tarot_history, compatibility_reports, and palm_readings).
  const { error: deleteError } = await adminClient.auth.admin.deleteUser(userId);
  if (deleteError) {
    return jsonResponse(
      { error: 'Could not permanently delete your account. Please try again or contact support.' },
      500
    );
  }

  return jsonResponse({ deleted: true });
});
