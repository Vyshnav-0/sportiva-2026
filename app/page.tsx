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
    <div className="min-h-screen bg-gray-900 text-white font-sans p-6 pb-20 sm:p-20">
      <header className="max-w-3xl mx-auto mb-12 text-center">
        <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-orange-500 mb-2">
          LIVE MATCHES
        </h1>
        <p className="text-gray-400">Watch real-time scores from anywhere 🌍</p>
      </header>

      <main className="max-w-3xl mx-auto space-y-4">
        {loading && matches.length === 0 ? (
          <div className="flex justify-center p-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500"></div>
          </div>
        ) : matches.length === 0 ? (
          <div className="text-center p-12 bg-gray-800/50 rounded-2xl border border-gray-700">
            <Trophy className="mx-auto h-12 w-12 text-gray-600 mb-4" />
            <p className="text-xl text-gray-400">No live matches at the moment.</p>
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
                <div className="bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-red-500/50 transition-all rounded-2xl p-6 relative overflow-hidden">
                  {/* Status Badge */}
                  <div className="absolute top-4 left-4 flex items-center space-x-2">
                    {isFinished ? (
                      <span className="flex items-center text-green-400 bg-green-400/10 px-2 py-1 rounded text-xs font-bold tracking-wider">
                        FINISHED
                      </span>
                    ) : (
                      <span className="flex items-center text-red-500 animate-pulse bg-red-500/10 px-2 py-1 rounded text-xs font-bold tracking-wider">
                        <Circle className="w-2 h-2 fill-current mr-2" />
                        LIVE
                      </span>
                    )}
                    <span className="text-xs text-gray-500 uppercase">{match.mode}</span>
                  </div>

                  <div className="mt-8 flex justify-between items-center">
                    <div className="flex-1 text-left">
                      <h2 className="text-xl font-bold text-gray-100 truncate">{p1}</h2>
                      <p className="text-sm text-gray-500">White Team</p>
                    </div>

                    <div className="mx-4 px-6 py-3 bg-gray-900 rounded-lg border border-gray-700 text-center min-w-[120px]">
                      <span className="text-3xl font-black text-white tracking-widest">
                        {match.team1_score} - {match.team2_score}
                      </span>
                      <div className="text-[10px] text-gray-500 font-medium mt-1">
                        {match.target_points <= 5 ? 'SETS' : 'POINTS'}
                      </div>
                    </div>

                    <div className="flex-1 text-right">
                      <h2 className="text-xl font-bold text-gray-100 truncate">{p2}</h2>
                      <p className="text-sm text-gray-500">Black Team</p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center text-gray-500 text-xs">
                    <span>Target: {match.target_points} {match.target_points <= 5 ? 'Sets' : 'Points'}</span>
                    <span className="flex items-center group-hover:text-red-400 transition-colors">
                      Watch Now <MonitorPlay className="w-3 h-3 ml-1" />
                    </span>
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </main>

      <footer className="mt-20 text-center text-gray-600 text-sm">
        Built with Next.js & Supabase
      </footer>
    </div>
  );
}
