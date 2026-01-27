'use client';

import { useEffect, useState, use } from 'react';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Trophy, Timer } from 'lucide-react';
import Link from 'next/link';

export default function MatchPage({ params }: { params: Promise<{ id: string }> }) {
    const unwrappedParams = use(params);
    const { id } = unwrappedParams;

    const [match, setMatch] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchMatch = async () => {
        const { data, error } = await supabase
            .from('matches')
            .select(`
        *,
        player1:player1_id(name),
        player2:player2_id(name),
        player3:player3_id(name),
        player4:player4_id(name)
      `)
            .eq('id', id)
            .single();

        if (error) console.error('Error fetching match:', error);
        else setMatch(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchMatch();
        const interval = setInterval(fetchMatch, 1000); // 1s refresh
        return () => clearInterval(interval);
    }, [id]);

    if (loading && !match) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="relative">
                    <div className="absolute inset-0 bg-red-500 blur-xl opacity-20 animate-pulse rounded-full"></div>
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-red-500 relative z-10"></div>
                </div>
            </div>
        );
    }

    if (!match) {
        return (
            <div className="min-h-screen text-white flex flex-col items-center justify-center p-8">
                <h1 className="text-3xl font-bold mb-4">Match Not Found</h1>
                <Link href="/" className="text-red-500 hover:text-red-400 font-medium hover:underline transition-colors">Go Back Home</Link>
            </div>
        );
    }

    const p1Name = match.mode === 'DOUBLES'
        ? `${match.player1?.name} & ${match.player3?.name}`
        : match.player1?.name;

    const p2Name = match.mode === 'DOUBLES'
        ? `${match.player2?.name} & ${match.player4?.name}`
        : match.player2?.name;

    const isSets = match.target_points <= 10;
    const sport = match.sport || 'CARROM';
    const isTT = sport === 'TT';

    return (
        <div className="min-h-screen text-white font-sans flex flex-col relative overflow-hidden">
            {/* Background Atmosphere */}
            <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] ${isTT ? 'bg-blue-600/10' : 'bg-red-600/10'} blur-[100px] rounded-full pointer-events-none`}></div>

            <div className="relative z-10 p-6 md:p-10 flex justify-between items-center">
                <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white transition-colors group">
                    <div className="bg-white/5 p-2 rounded-full group-hover:bg-white/10 transition-colors mr-3">
                        <ArrowLeft className="w-5 h-5" />
                    </div>
                    <span className="font-medium">Back to Arena</span>
                </Link>

                <div className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded border ${isTT
                        ? 'border-blue-500/30 text-blue-400 bg-blue-500/10'
                        : 'border-yellow-500/30 text-yellow-400 bg-yellow-500/10'
                    }`}>
                    {isTT ? 'TABLE TENNIS' : 'CARROM'}
                </div>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-4 pb-20">

                {match.is_completed && (
                    <div className="mb-10 animate-fade-in-down">
                        <div className="bg-gradient-to-r from-green-500/20 to-teal-500/20 text-green-400 px-8 py-3 rounded-full font-bold border border-green-500/30 flex items-center shadow-[0_0_20px_rgba(74,222,128,0.2)]">
                            <Trophy className="w-6 h-6 mr-3 text-yellow-400 drop-shadow-md" />
                            MATCH FINISHED
                        </div>
                    </div>
                )}

                <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-3 gap-12 items-center text-center">

                    {/* Team 1 */}
                    <div className="order-2 lg:order-1 relative group">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-3 truncate max-w-xs mx-auto leading-tight drop-shadow-lg">{p1Name}</h2>
                        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto rounded-full mb-3"></div>
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-[0.2em]">
                            {isTT ? 'Team A' : 'White Team'}
                        </p>

                        {/* Glow effect */}
                        <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"></div>
                    </div>

                    {/* Main Scoreboard */}
                    <div className="order-1 lg:order-2">
                        <div className="relative">
                            {/* Decorative ring */}
                            <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-black rounded-full blur opacity-50"></div>

                            <div className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-[3rem] p-8 sm:p-12 lg:p-16 shadow-2xl relative overflow-hidden">
                                <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent ${isTT ? 'via-blue-500' : 'via-red-500'} to-transparent opacity-50`}></div>

                                <div className="absolute top-6 left-0 right-0 text-center">
                                    <span className="bg-white/10 text-white/70 text-[10px] sm:text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-widest border border-white/5">
                                        {isSets ? 'SETS' : 'POINTS'}
                                    </span>
                                </div>

                                <div className="flex items-center justify-center space-x-6 sm:space-x-12 mt-4">
                                    <span className="text-7xl sm:text-8xl lg:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-sm">
                                        {match.team1_score}
                                    </span>
                                    <span className="text-gray-700 text-4xl sm:text-6xl font-light opacity-50">:</span>
                                    <span className="text-7xl sm:text-8xl lg:text-9xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-400 drop-shadow-sm">
                                        {match.team2_score}
                                    </span>
                                </div>

                                <div className="mt-8 flex items-center justify-center text-gray-500 text-sm font-medium space-x-2">
                                    <Timer className="w-4 h-4" />
                                    <span>Target to Win: <span className="text-white font-bold">{match.target_points}</span></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Team 2 */}
                    <div className="order-3 lg:order-3 relative group">
                        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-3 truncate max-w-xs mx-auto leading-tight drop-shadow-lg">{p2Name}</h2>
                        <div className="w-24 h-1 bg-gradient-to-r from-transparent via-white/50 to-transparent mx-auto rounded-full mb-3"></div>
                        <p className="text-sm font-bold text-gray-500 uppercase tracking-[0.2em]">
                            {isTT ? 'Team B' : 'Black Team'}
                        </p>

                        {/* Glow effect */}
                        <div className="absolute inset-0 bg-white/5 blur-3xl rounded-full opacity-0 group-hover:opacity-20 transition-opacity duration-500 pointer-events-none"></div>
                    </div>

                </div>
            </div>

            <div className="absolute bottom-6 w-full text-center text-gray-700 text-xs tracking-widest uppercase opacity-40">
                Live Scoring System
            </div>
        </div>
    );
}
