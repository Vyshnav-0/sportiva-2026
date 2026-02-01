'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import MatchList from '@/components/MatchList';
import Link from 'next/link';

export default function Home() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    // Filter out stale matches (older than 3 hours)
    // This hides abandoned/test matches that were never finished
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();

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
      .eq('is_completed', false)
      .gt('created_at', threeHoursAgo)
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
      .eq('is_completed', false)
      .gt('created_at', threeHoursAgo)
      .order('created_at', { ascending: false });

    // 3. Fetch Badminton
    const badmintonQuery = supabase
      .from('badminton_matches')
      .select(`
        *,
        player1:player1_id(name),
        player2:player2_id(name),
        player3:player3_id(name),
        player4:player4_id(name)
      `)
      .eq('is_completed', false)
      .gt('created_at', threeHoursAgo)
      .order('created_at', { ascending: false });

    const [carromRes, ttRes, badmintonRes] = await Promise.all([carromQuery, ttQuery, badmintonQuery]);

    if (carromRes.error) console.error('Error fetching carrom matches:', carromRes.error);
    if (ttRes.error) console.error('Error fetching tt matches:', ttRes.error);
    if (badmintonRes.error) console.error('Error fetching badminton matches:', badmintonRes.error);

    const carromMatches = (carromRes.data || []).map((m: any) => ({ ...m, sport: 'CARROM' }));

    // Safety Force Filter for TT
    const now = Date.now();
    const ttMatches = (ttRes.data || [])
      .map((m: any) => ({ ...m, sport: 'TT' }))
      .filter((m: any) => {
        if (m.is_completed) return true; // Keep finished matches for history/recent list

        const created = new Date(m.created_at).getTime();
        const ageInMinutes = (now - created) / (1000 * 60);

        // 1. Hard expiry: Hide older than 90 mins
        if (ageInMinutes > 90) return false;

        // 2. Abandoned 0-0 check (older than 15 mins)
        const isZeroZero = (m.team1_score === 0 && m.team2_score === 0);
        if (isZeroZero && ageInMinutes > 15) return false;

        return true;
      });

    const badmintonMatches = (badmintonRes.data || []).map((m: any) => ({ ...m, sport: 'BADMINTON' }));

    const allMatches = [...carromMatches, ...ttMatches, ...badmintonMatches].sort((a, b) =>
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
    <div className="min-h-screen bg-[#020617] text-white font-sans overflow-x-hidden selection:bg-indigo-500/30">

      {/* Background Ambience */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/10 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
      </div>

      <div className="relative z-10 max-w-7xl mx-auto p-4 sm:p-8 md:p-12">

        {/* Header */}
        <header className="flex flex-col md:flex-row items-center justify-between mb-16 gap-6">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg shadow-lg shadow-indigo-500/20">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400">
                SPORTIVA 2026
              </h1>
            </div>
            <p className="text-slate-400 font-medium pl-1">Live corporate sports arena</p>
          </div>

          <div className="flex items-center gap-4 bg-slate-900/50 backdrop-blur-md border border-white/5 px-6 py-3 rounded-2xl shadow-xl">
            <div className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">Status</span>
              <span className="text-sm font-bold text-emerald-400">LIVE UPDATES</span>
            </div>
          </div>
        </header>

        {/* Navigation Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-20">

          {/* Table Tennis Card */}
          <Link href="/tt" className="group relative overflow-hidden rounded-3xl bg-slate-900/40 border border-white/5 p-8 transition-all duration-500 hover:border-blue-500/30 hover:shadow-[0_0_40px_-10px_rgba(59,130,246,0.2)] hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-blue-500/10 rounded-2xl text-blue-400 border border-blue-500/20 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
                </div>
                <span className="text-xs font-bold text-blue-500/50 uppercase tracking-widest group-hover:text-blue-400 transition-colors">Fast Paced</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-blue-200 transition-colors">Table Tennis</h2>
              <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">Experience the speed. Live scores, set history, and match tracking.</p>
              <div className="flex items-center text-sm font-bold text-blue-400 group-hover:translate-x-2 transition-transform duration-300">
                Enter Arena <span className="ml-2">→</span>
              </div>
            </div>
          </Link>

          {/* Badminton Card */}
          <Link href="/badminton" className="group relative overflow-hidden rounded-3xl bg-slate-900/40 border border-white/5 p-8 transition-all duration-500 hover:border-emerald-500/30 hover:shadow-[0_0_40px_-10px_rgba(16,185,129,0.2)] hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-emerald-500/10 rounded-2xl text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
                <span className="text-xs font-bold text-emerald-500/50 uppercase tracking-widest group-hover:text-emerald-400 transition-colors">Agility</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-emerald-200 transition-colors">Badminton</h2>
              <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">Smash limits. Follow every rally, point, and set in real-time.</p>
              <div className="flex items-center text-sm font-bold text-emerald-400 group-hover:translate-x-2 transition-transform duration-300">
                Enter Court <span className="ml-2">→</span>
              </div>
            </div>
          </Link>

          {/* Carrom Card */}
          <Link href="/carrom" className="group relative overflow-hidden rounded-3xl bg-slate-900/40 border border-white/5 p-8 transition-all duration-500 hover:border-rose-500/30 hover:shadow-[0_0_40px_-10px_rgba(244,63,94,0.2)] hover:-translate-y-1">
            <div className="absolute inset-0 bg-gradient-to-br from-rose-600/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <div className="relative z-10 flex flex-col h-full">
              <div className="flex items-center justify-between mb-6">
                <div className="p-3 bg-rose-500/10 rounded-2xl text-rose-400 border border-rose-500/20 group-hover:bg-rose-500 group-hover:text-white transition-all duration-300">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg>
                </div>
                <span className="text-xs font-bold text-rose-500/50 uppercase tracking-widest group-hover:text-rose-400 transition-colors">Precision</span>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2 group-hover:text-rose-200 transition-colors">Carrom</h2>
              <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">Strike perfection. View board status and match progress.</p>
              <div className="flex items-center text-sm font-bold text-rose-400 group-hover:translate-x-2 transition-transform duration-300">
                Enter Room <span className="ml-2">→</span>
              </div>
            </div>
          </Link>
        </div>

        {/* LIVE FEED Header */}
        <div className="flex items-center gap-4 mb-8">
          <h3 className="text-2xl font-bold text-white tracking-tight">Global Live Feed</h3>
          <div className="h-px bg-gradient-to-r from-white/10 to-transparent flex-grow"></div>
        </div>

        <main className="space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-t-2 border-indigo-500 rounded-full animate-spin"></div>
                <div className="absolute inset-2 border-r-2 border-purple-500 rounded-full animate-spin reverse"></div>
              </div>
              <p className="mt-4 text-slate-500 font-medium animate-pulse">Syncing with live servers...</p>
            </div>
          ) : (
            <MatchList matches={matches} />
          )}
        </main>

        <footer className="mt-32 border-t border-white/5 pt-12 text-center pb-8">
          <p className="text-slate-600 text-sm font-medium">© 2026 Sportiva. Built for champions.</p>
        </footer>
      </div>
    </div>
  );
}
