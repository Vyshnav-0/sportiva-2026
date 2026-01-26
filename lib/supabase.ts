import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://dwakvcvxyrqifzafrlkg.supabase.co'
const supabaseAnonKey = 'sb_publishable_N3dH4QNaFMfayaZbpq5gRQ_PIU_ZWLb'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
