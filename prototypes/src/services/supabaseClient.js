import { createClient } from '@supabase/supabase-js'

// ⚠️ IMPORTANTE: Agrega tus credenciales de Supabase en el archivo .env
// Obtén estas credenciales desde: https://app.supabase.com/project/_/settings/api

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY

// Validar que las variables de entorno estén configuradas
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    console.error(
        '❌ Error: Credenciales de Supabase no configuradas.',
        '\n📝 Por favor, agrega tus credenciales en el archivo .env:',
        '\n   VITE_SUPABASE_URL=tu-url-aqui',
        '\n   VITE_SUPABASE_ANON_KEY=tu-key-aqui',
        '\n📖 Más info: https://app.supabase.com/project/_/settings/api'
    )
}

/**
 * Cliente de Supabase - Instancia singleton
 * 
 * Este cliente se usa en toda la aplicación para:
 * - Autenticación (login, logout, register)
 * - Consultas a la base de datos
 * - Storage (futura funcionalidad)
 * 
 * @example
 * import { supabase } from './services/supabaseClient'
 * 
 * // Login
 * const { data, error } = await supabase.auth.signInWithPassword({
 *   email: 'user@example.com',
 *   password: 'password'
 * })
 * 
 * // Query
 * const { data, error } = await supabase
 *   .from('users')
 *   .select('*')
 */
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
