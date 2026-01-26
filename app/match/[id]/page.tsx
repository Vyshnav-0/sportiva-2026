'use client';

import { useEffect, useState, use } from 'react';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Trophy } from 'lucide-react';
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
            <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-red-500"></div>
            </div>
        );
    }

    if (!match) {
        return (
            <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8">
                <h1 className="text-2xl font-bold mb-4">Match Not Found</h1>
                <Link href="/" className="text-red-500 hover:underline">Go Back Home</Link>
            </div>
        );
    }

    const p1Name = match.mode === 'DOUBLES'
        ? `${match.player1?.name} & ${match.player3?.name}`
        : match.player1?.name;

    const p2Name = match.mode === 'DOUBLES'
        ? `${match.player2?.name} & ${match.player4?.name}`
        : match.player2?.name;

    const isSets = match.target_points <= 5;

    return (
        <div className="min-h-screen bg-black text-white font-sans flex flex-col">
            <div className="p-6">
                <Link href="/" className="inline-flex items-center text-gray-400 hover:text-white transition-colors">
                    <ArrowLeft className="w-5 h-5 mr-2" /> Back to List
                </Link>
            </div>

            <div className="flex-1 flex flex-col items-center justify-center p-4">

                {match.is_completed && (
                    <div className="mb-8 bg-green-500/20 text-green-400 px-6 py-2 rounded-full font-bold border border-green-500/50 flex items-center animate-bounce">
                        <Trophy className="w-5 h-5 mr-2" /> MATCH FINISHED
                    </div>
                )}

                <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-8 items-center text-center">
                    {/* Team 1 */}
                    <div className="order-2 md:order-1">
                        <h2 className="text-3xl md:text-5xl font-black text-white/90 mb-2 truncate max-w-[300px] mx-auto leading-tight">{p1Name}</h2>
                        <div className="w-16 h-1 bg-white/20 mx-auto rounded-full mb-2"></div>
                        <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">White Team</p>
                    </div>

                    {/* Score */}
                    <div className="order-1 md:order-2 bg-gray-900 border border-gray-800 rounded-3xl p-8 md:p-12 shadow-2xl relative">
                        <div className="absolute top-4 left-0 right-0 text-center">
                            <span className="bg-gray-800 text-gray-400 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                                {isSets ? 'SETS' : 'POINTS'}
                            </span>
                        </div>
                        <div className="flex items-center justify-center space-x-4 md:space-x-8 text-7xl md:text-9xl font-black tracking-tighter loading-none">
                            <span className="text-white">{match.team1_score}</span>
                            <span className="text-gray-700 text-4xl md:text-6xl">:</span>
                            <span className="text-white">{match.team2_score}</span>
                        </div>
                        <div className="mt-4 text-center text-gray-500 text-sm">
                            Match Target: {match.target_points}
                        </div>
                    </div>

                    {/* Team 2 */}
                    <div className="order-3 md:order-3">
                        <h2 className="text-3xl md:text-5xl font-black text-white/90 mb-2 truncate max-w-[300px] mx-auto leading-tight">{p2Name}</h2>
                        <div className="w-16 h-1 bg-white/20 mx-auto rounded-full mb-2"></div>
                        <p className="text-sm font-medium text-gray-400 uppercase tracking-widest">Black Team</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
