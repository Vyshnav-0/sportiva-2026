'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import MatchList from '@/components/MatchList';

export default function TableTennisPage() {
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'live' | 'history'>('live');

    const fetchMatches = async () => {

        const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();

        let query = supabase
            .from('tt_matches')
            .select(`*, player1:player1_id(name), player2:player2_id(name), player3:player3_id(name), player4:player4_id(name)`);

        if (activeTab === 'live') {
            query = query.eq('is_completed', false)
                .gt('created_at', threeHoursAgo)
                .order('created_at', { ascending: false });
        } else {
            query = query.eq('is_completed', true)
                .order('completed_at', { ascending: false })
                .limit(50); // Limit history
        }

        const { data, error } = await query;

        if (error) console.error('Error fetching matches:', error);
        else {
            const now = Date.now();
            const mapped = (data || [])
                .map((m: any) => ({ ...m, sport: 'TT' }))
                .filter((m: any) => {
                    if (activeTab !== 'live') return true;

                    const created = new Date(m.created_at).getTime();
                    const ageInMinutes = (now - created) / (1000 * 60);

                    // 1. Hard expiry: Hide anything older than 90 minutes
                    if (ageInMinutes > 90) return false;

                    // 2. Abandoned check: If score is 0-0 and older than 15 mins, hide it
                    const isZeroZero = (m.team1_score === 0 && m.team2_score === 0);
                    if (isZeroZero && ageInMinutes > 15) return false;

                    return true;
                });
            setMatches(mapped);
        }
        setLoading(false);
    };

    useEffect(() => {
        setLoading(true);
        fetchMatches();
        const interval = setInterval(fetchMatches, 5000); // Slower refresh for history technically, but keeping one interval is simple
        return () => clearInterval(interval);
    }, [activeTab]); // Refetch when tab changes

    return (
        <div className="min-h-screen text-white font-sans p-4 sm:p-8 md:p-12 lg:p-20">
            <header className="max-w-4xl mx-auto mb-10 text-center">
                <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-400 to-cyan-300 mb-2">
                    TABLE TENNIS
                </h1>
                <p className="text-blue-200/50">Live Scores & Updates</p>
            </header>

            <div className="max-w-4xl mx-auto mb-8 flex justify-center">
                <div className="bg-slate-900/50 p-1 rounded-xl border border-slate-800 flex gap-1">
                    <button
                        onClick={() => setActiveTab('live')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'live'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                    >
                        Live Arena
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'history'
                            ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                    >
                        Match History
                    </button>
                </div>
            </div>

            <main className="max-w-4xl mx-auto">
                {loading ? (
                    <div className="flex justify-center p-12">
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
                    </div>
                ) : (
                    <MatchList matches={matches} />
                )}
            </main>
        </div>
    );
}
