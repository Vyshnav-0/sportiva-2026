'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import MatchList from '@/components/MatchList';
import Link from 'next/link';

export default function Home() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    // Fetch Live OR recently completed matches (last 10 mins)
    const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    // 1. Fetch Carrom (Matches)
    const carromQuery = supabase
      .from('matches')
      .select(`
        *,
        player1:player1_id(name),
        player2:player2_id(name),
        player3:player3_id(name),
        player4:player4_id(name)
      `)
      .or(`is_completed.eq.false,completed_at.gt.${tenMinsAgo}`)
      .order('created_at', { ascending: false });

    // 2. Fetch TT (TT Matches)
    const ttQuery = supabase
      .from('tt_matches')
      .select(`
        *,
        player1:player1_id(name),
        player2:player2_id(name),
        player3:player3_id(name),
        player4:player4_id(name)
      `)
      .or(`is_completed.eq.false,completed_at.gt.${tenMinsAgo}`)
      .order('created_at', { ascending: false });

    const [carromRes, ttRes] = await Promise.all([carromQuery, ttQuery]);

    if (carromRes.error) console.error('Error fetching carrom matches:', carromRes.error);
    if (ttRes.error) console.error('Error fetching tt matches:', ttRes.error);

    const carromMatches = (carromRes.data || []).map((m: any) => ({ ...m, sport: 'CARROM' }));
    const ttMatches = (ttRes.data || []).map((m: any) => ({ ...m, sport: 'TT' }));

    const allMatches = [...carromMatches, ...ttMatches].sort((a, b) =>
      new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    setMatches(allMatches);
    setLoading(false);
  };

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 2000); // Refresh every 2s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen text-white font-sans p-4 sm:p-8 md:p-12 lg:p-20">
      <header className="max-w-4xl mx-auto mb-12 flex flex-col md:flex-row items-center justify-between border-b border-white/5 pb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight">
            Live Scoreboard
          </h1>
          <p className="text-slate-400 text-sm mt-1 font-medium">Real-time match updates across the office</p>
        </div>
        <div className="flex items-center gap-2 mt-4 md:mt-0">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-bold text-green-500">SYSTEM ONLINE</span>
          </div>
        </div>
      </header>

      {/* Navigation Cards */}
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
        <Link href="/tt" className="group relative bg-[#0F172A] border border-slate-800 rounded-xl p-6 hover:border-blue-500/50 transition-all hover:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-100 group-hover:text-blue-400 transition-colors">Table Tennis</h2>
            <div className="p-2 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
              {/* Icon placeholder or SVG */}
              <div className="w-5 h-5 bg-blue-500 rounded-full opacity-50 group-hover:opacity-100"></div>
            </div>
          </div>
          <p className="text-slate-500 text-sm">View active table tennis matches and history &rarr;</p>
        </Link>

        <Link href="/carrom" className="group relative bg-[#0F172A] border border-slate-800 rounded-xl p-6 hover:border-rose-500/50 transition-all hover:bg-slate-900">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-slate-100 group-hover:text-rose-400 transition-colors">Carrom</h2>
            <div className="p-2 bg-rose-500/10 rounded-lg group-hover:bg-rose-500/20 transition-colors">
              <div className="w-5 h-5 bg-rose-500 rounded-full opacity-50 group-hover:opacity-100"></div>
            </div>
          </div>
          <p className="text-slate-500 text-sm">View active carrom matches and board status &rarr;</p>
        </Link>
      </div>

      <main className="max-w-4xl mx-auto space-y-6">
        <h3 className="text-xl font-bold text-gray-500 border-b border-white/10 pb-4 mb-6">Global Feed</h3>
        {loading ? (
          <div className="flex justify-center p-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-500"></div>
          </div>
        ) : (
          <MatchList matches={matches} />
        )}
      </main>

      <footer className="mt-24 text-center">
        <p className="text-gray-600 text-sm font-medium">Built with Next.js & Supabase</p>
      </footer>
    </div>
  );
}
