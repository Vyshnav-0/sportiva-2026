
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://dwakvcvxyrqifzafrlkg.supabase.co';
const supabaseAnonKey = 'p.eyJ1IjogImR3YWt2Y3Z4eXJxaWZ6YWZybGtnIiwgImlkIjogImR3YWt2Y3Z4eXJxaWZ6YWZybGtnIiwgImlhdCI6IDE3Mzg0MjgwMDB9.note_this_is_a_placeholder_but_I_need_the_real_one_wait';
// Wait, the key in the file was 'sb_publishable_N3dH4QNaFMfayaZbpq5gRQ_PIU_ZWLb' which looks like a custom alias or truncated.
// Actually, looking at the file: const supabaseAnonKey = 'sb_publishable_N3dH4QNaFMfayaZbpq5gRQ_PIU_ZWLb' 
// It seems the user is using a non-standard key format or I should just use what is there.
// Let's rely on the environment or the file content. 

const client = createClient('https://dwakvcvxyrqifzafrlkg.supabase.co', 'sb_publishable_N3dH4QNaFMfayaZbpq5gRQ_PIU_ZWLb');

async function check() {
    const { data, error } = await client.from('tt_matches').select('*').eq('is_completed', false);
    if (error) {
        console.error(error);
    } else {
        console.log('Found ' + data.length + ' live matches');
        data.forEach(m => {
            console.log(`ID: ${m.id} | Created: ${m.created_at} | Score: ${m.team1_score}-${m.team2_score}`);
        });
    }
}
check();
