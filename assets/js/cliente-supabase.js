function crearClienteSupabase() {
  if (!window.supabase || !window.APP_CONFIG) {
    return null;
  }

  return window.supabase.createClient(
    window.APP_CONFIG.SUPABASE_URL,
    window.APP_CONFIG.SUPABASE_KEY
  );
}

window.supabaseClient = crearClienteSupabase();
