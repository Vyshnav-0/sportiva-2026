'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import MatchList from '@/components/MatchList';

export default function CarromPage() {
    const [matches, setMatches] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'live' | 'history'>('live');

    const fetchMatches = async () => {

        const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();

        let query = supabase
            .from('matches')
            .select(`*, player1:player1_id(name), player2:player2_id(name), player3:player3_id(name), player4:player4_id(name)`)
            .or('sport.eq.CARROM,sport.is.null');

        if (activeTab === 'live') {
            query = query.eq('is_completed', false)
                .gt('created_at', threeHoursAgo)
                .order('created_at', { ascending: false });
        } else {
            query = query.eq('is_completed', true)
                .order('completed_at', { ascending: false })
                .limit(50);
        }

        const { data, error } = await query;

        if (error) console.error('Error fetching matches:', error);
        else setMatches(data || []);

        setLoading(false);
    };

    useEffect(() => {
        setLoading(true);
        fetchMatches();
        const interval = setInterval(fetchMatches, 5000);
        return () => clearInterval(interval);
    }, [activeTab]);

    return (
        <div className="min-h-screen text-white font-sans p-4 sm:p-8 md:p-12 lg:p-20">
            <header className="max-w-4xl mx-auto mb-10 text-center">
                <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-red-400 to-orange-300 mb-2">
                    CARROM ARENA
                </h1>
                <p className="text-red-200/50">Live Scores & Updates</p>
            </header>

            <div className="max-w-4xl mx-auto mb-8 flex justify-center">
                <div className="bg-slate-900/50 p-1 rounded-xl border border-slate-800 flex gap-1">
                    <button
                        onClick={() => setActiveTab('live')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'live'
                            ? 'bg-red-600 text-white shadow-lg shadow-red-500/20'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800'
                            }`}
                    >
                        Live Arena
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'history'
                            ? 'bg-red-600 text-white shadow-lg shadow-red-500/20'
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
                        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-red-500"></div>
                    </div>
                ) : (
                    <MatchList matches={matches} />
                )}
            </main>
        </div>
    );
}
