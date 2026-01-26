'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Circle, MonitorPlay, Trophy } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    // Fetch Live OR recently completed matches (last 10 mins)
    const tenMinsAgo = new Date(Date.now() - 10 * 60 * 1000).toISOString();

    const { data, error } = await supabase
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

    if (error) console.error('Error fetching matches:', error);
    else setMatches(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 2000); // Refresh every 2s
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen text-white font-sans p-4 sm:p-8 md:p-12 lg:p-20">
      <header className="max-w-4xl mx-auto mb-16 text-center">
        <div className="inline-block relative">
          <div className="absolute -inset-1 bg-gradient-to-r from-red-600 to-orange-600 rounded-lg blur opacity-40 animate-pulse"></div>
          <h1 className="relative text-5xl md:text-7xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-br from-white to-gray-400 mb-2 drop-shadow-sm">
            LIVE ARENA
          </h1>
        </div>
        <p className="text-gray-400 text-lg md:text-xl font-medium mt-4">Witness the action in real-time 🌎</p>
      </header>

      <main className="max-w-4xl mx-auto space-y-6">
        {loading && matches.length === 0 ? (
          <div className="flex justify-center p-20">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 relative z-10"></div>
            </div>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center p-16 bg-white/5 backdrop-blur-md rounded-3xl border border-white/10 shadow-2xl">
            <div className="bg-gray-800/50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-gray-800">
              <Trophy className="h-10 w-10 text-yellow-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">No Matches Live</h3>
            <p className="text-lg text-gray-400">The arena is quiet. Check back later!</p>
          </div>
        ) : (
          matches.map((match) => {
            const isFinished = match.is_completed;
            const p1 = match.mode === 'DOUBLES'
              ? `${match.player1?.name} & ${match.player3?.name}`
              : match.player1?.name;
            const p2 = match.mode === 'DOUBLES'
              ? `${match.player2?.name} & ${match.player4?.name}`
              : match.player2?.name;

            return (
              <Link href={`/match/${match.id}`} key={match.id} className="block group">
                <div className="relative bg-gradient-to-b from-gray-800/80 to-gray-900/80 hover:from-gray-800 hover:to-gray-900 border border-white/10 hover:border-red-500/50 transition-all duration-300 rounded-3xl overflow-hidden shadow-lg hover:shadow-red-900/10">

                  {/* Glass Highlight */}
                  <div className="absolute top-0 left-0 w-full h-1/2 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />

                  {/* Header: Status & Mode */}
                  <div className="flex justify-between items-center p-4 sm:p-6 pb-2 sm:pb-4 border-b border-white/5 bg-black/20">
                    <div className="flex items-center space-x-3">
                      {isFinished ? (
                        <span className="flex items-center text-green-400 bg-green-500/10 px-3 py-1 rounded-full text-xs font-bold tracking-wider border border-green-500/20 shadow-[0_0_10px_rgba(74,222,128,0.2)]">
                          FINISHED
                        </span>
                      ) : (
                        <span className="flex items-center text-red-500 animate-pulse bg-red-500/10 px-3 py-1 rounded-full text-xs font-bold tracking-wider border border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.3)]">
                          <Circle className="w-2 h-2 fill-current mr-2 animate-ping" />
                          LIVE
                        </span>
                      )}

                    </div>
                    <span className="text-xs font-bold text-gray-500 uppercase tracking-widest bg-gray-800/50 px-2 py-1 rounded">
                      {match.mode}
                    </span>
                  </div>

                  <div className="p-6 sm:p-8">
                    {/* Grid Layout: Stacked on Mobile, Row on Tablet+ */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-center">

                      {/* Team 1 */}
                      <div className="text-center sm:text-left order-2 sm:order-1">
                        <h2 className="text-2xl sm:text-3xl font-bold text-white truncate drop-shadow-md">{p1}</h2>
                        <div className="flex items-center justify-center sm:justify-start mt-1 space-x-2">
                          <div className="h-1 w-8 bg-gradient-to-r from-gray-400 to-transparent rounded-full"></div>
                          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">White Team</p>
                        </div>
                      </div>

                      {/* Score Badge */}
                      <div className="flex flex-col items-center justify-center order-1 sm:order-2 mb-4 sm:mb-0">
                        <div className="relative group-hover:scale-105 transition-transform duration-300">
                          <div className="absolute -inset-2 bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
                          <div className="relative bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl px-8 py-4 min-w-[140px] text-center">
                            <span className="text-4xl sm:text-5xl font-black text-white tracking-widest leading-none font-mono">
                              {match.team1_score}-{match.team2_score}
                            </span>
                          </div>
                        </div>
                        <div className="mt-2 text-[10px] sm:text-xs text-gray-400 font-medium uppercase tracking-widest bg-black/40 px-2 py-0.5 rounded-md border border-white/5">
                          {match.target_points <= 5 ? 'SETS' : 'POINTS'}
                        </div>
                      </div>

                      {/* Team 2 */}
                      <div className="text-center sm:text-right order-3 sm:order-3">
                        <h2 className="text-2xl sm:text-3xl font-bold text-white truncate drop-shadow-md">{p2}</h2>
                        <div className="flex items-center justify-center sm:justify-end mt-1 space-x-2">
                          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">Black Team</p>
                          <div className="h-1 w-8 bg-gradient-to-l from-gray-400 to-transparent rounded-full"></div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Footer */}
                  <div className="bg-black/30 p-4 flex justify-between items-center text-xs text-gray-400 border-t border-white/5">
                    <div className="flex items-center space-x-2">
                      <Trophy className="w-3 h-3 text-yellow-600" />
                      <span>Target: <span className="text-gray-300 font-bold">{match.target_points}</span></span>
                    </div>
                    <span className="flex items-center text-red-400 opacity-80 group-hover:opacity-100 group-hover:translate-x-1 transition-all font-bold">
                      Watch <MonitorPlay className="w-3 h-3 ml-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </main>

      <footer className="mt-24 text-center">
        <p className="text-gray-600 text-sm font-medium">Built with Next.js & Supabase</p>
      </footer>
    </div>
  );
}
