import Link from 'next/link';
import { Trophy, Clock, Tv, Activity } from 'lucide-react';

export default function MatchList({ matches }: { matches: any[] }) {
    if (!matches || matches.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-12 bg-[#0F172A] border border-slate-800 rounded-2xl">
                <div className="bg-slate-800 p-4 rounded-full mb-4">
                    <Trophy className="w-8 h-8 text-slate-400" />
                </div>
                <p className="text-slate-400 text-lg font-medium">No active matches found.</p>
                <p className="text-slate-500 text-sm mt-2">Waiting for games to start...</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 gap-6">
            {matches.map((match) => {
                const isCarrom = match.sport === 'CARROM';
                const isTT = match.sport === 'TT';
                const isLive = !match.is_completed;

                // Determine display names
                let p1 = match.player1?.name || 'Unknown';
                let p2 = match.player2?.name || 'Unknown';

                if (match.mode === 'DOUBLES') {
                    p1 += ` & ${match.player3?.name || 'Partner'}`;
                    p2 += ` & ${match.player4?.name || 'Partner'}`;
                }

                // Score formatting
                const scoreDisplay = `${match.team1_score}-${match.team2_score}`;
                const pointsDisplay = isTT && (match.t1_points !== undefined || match.t2_points !== undefined)
                    ? `(${match.t1_points || 0} - ${match.t2_points || 0})`
                    : null;

                // Colors based on Sport
                // TT: Blue/Cyber | Carrom: Rose/Red
                const sportColor = isTT ? 'blue' : 'rose';
                const borderColor = isTT ? 'hover:border-blue-500/40' : 'hover:border-rose-500/40';

                return (
                    <Link href={`/match/${isTT ? 'tt' : 'carrom'}/${match.id}`} key={match.id} className="block group">
                        <div className={`relative bg-slate-900/40 border border-slate-800 rounded-xl overflow-hidden ${borderColor} transition-all duration-300 shadow-sm hover:shadow-xl hover:bg-slate-900/60`}>

                            {/* Live Strip */}
                            {isLive && (
                                <div className={`absolute top-0 left-0 right-0 h-[2px] ${isTT ? 'bg-blue-500' : 'bg-rose-500'} animate-pulse`}></div>
                            )}

                            <div className="p-5 sm:p-6">
                                {/* Header: Status & Sport */}
                                <div className="flex items-center justify-between mb-6">
                                    <div className="flex items-center gap-3">
                                        {isLive ? (
                                            <div className="flex items-center gap-2 bg-red-500/10 px-2 py-1 rounded-[4px] border border-red-500/20">
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                                </span>
                                                <span className="text-[10px] font-bold text-red-500 tracking-wider">LIVE</span>
                                            </div>
                                        ) : (
                                            <div className="px-2 py-1 bg-slate-800 rounded-[4px] border border-slate-700">
                                                <span className="text-[10px] font-bold text-slate-400 tracking-wider">FINAL</span>
                                            </div>
                                        )}
                                        <span className={`text-[10px] font-bold tracking-wider uppercase ${isTT ? 'text-blue-400' : 'text-rose-400'}`}>
                                            {isTT ? 'Table Tennis' : 'Carrom'}
                                        </span>
                                    </div>
                                    <span className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase bg-slate-800/50 px-2 py-1 rounded">
                                        {match.mode}
                                    </span>
                                </div>

                                {/* Main Match Grid - ESPN Style Dashboard */}
                                <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-12">

                                    {/* Team 1 (Left) */}
                                    <div className="flex flex-col items-end text-right min-w-0">
                                        {!isLive && match.team1_score > match.team2_score && (
                                            <span className="text-[10px] font-black text-yellow-400 tracking-widest mb-1 flex items-center gap-1 animate-pulse">
                                                WINNER <Trophy className="w-3 h-3" />
                                            </span>
                                        )}
                                        <h3 className="text-lg sm:text-2xl font-bold text-slate-100 leading-tight group-hover:text-white transition-colors truncate w-full tracking-tight">
                                            {p1}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1.5 opacity-60">
                                            <div className={`h-1 w-8 rounded-full ${isTT ? 'bg-gradient-to-l from-blue-500' : 'bg-gradient-to-l from-rose-500'} to-transparent`}></div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                {isTT ? 'Team A' : 'White'}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Score Center */}
                                    <div className="flex flex-col items-center relative z-10">
                                        <div className="bg-[#1e293b] px-6 py-3 rounded-lg border border-slate-700 min-w-[110px] text-center shadow-lg relative">
                                            <span className="text-4xl sm:text-5xl font-black text-white font-mono tracking-tighter leading-none block">
                                                {scoreDisplay}
                                            </span>
                                        </div>

                                        {pointsDisplay && (
                                            <div className="absolute -bottom-7 bg-blue-500/10 text-blue-400 text-xs font-bold font-mono px-2 py-0.5 rounded border border-blue-500/20 whitespace-nowrap">
                                                {pointsDisplay}
                                            </div>
                                        )}
                                        {!pointsDisplay && <div className="h-4"></div>}
                                    </div>

                                    {/* Team 2 (Right) */}
                                    <div className="flex flex-col items-start text-left min-w-0">
                                        {!isLive && match.team2_score > match.team1_score && (
                                            <span className="text-[10px] font-black text-yellow-400 tracking-widest mb-1 flex items-center gap-1 animate-pulse">
                                                <Trophy className="w-3 h-3" /> WINNER
                                            </span>
                                        )}
                                        <h3 className="text-lg sm:text-2xl font-bold text-slate-100 leading-tight group-hover:text-white transition-colors truncate w-full tracking-tight">
                                            {p2}
                                        </h3>
                                        <div className="flex items-center gap-2 mt-1.5 opacity-60">
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                {isTT ? 'Team B' : 'Black'}
                                            </p>
                                            <div className={`h-1 w-8 rounded-full ${isTT ? 'bg-gradient-to-r from-blue-500' : 'bg-gradient-to-r from-rose-500'} to-transparent`}></div>
                                        </div>
                                    </div>

                                </div>

                                {/* Footer Info */}
                                <div className="mt-8 flex items-center justify-between border-t border-slate-800 pt-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                    <div className="flex items-center gap-2 text-xs text-slate-500">
                                        <Trophy className="w-3.5 h-3.5" />
                                        <span className="font-medium">
                                            Target: <span className="text-slate-400">{match.target_points || (match.game_type === 29 ? '29 Pts' : 'Standard')}</span>
                                        </span>
                                    </div>
                                    <div className={`text-xs font-bold flex items-center gap-1.5 ${isTT ? 'text-blue-400' : 'text-rose-400'}`}>
                                        <Tv className="w-3.5 h-3.5" />
                                        WATCH
                                    </div>
                                </div>

                            </div>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}
