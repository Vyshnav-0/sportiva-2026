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
                const isBadminton = match.sport === 'BADMINTON';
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
                // Show points for TT and Badminton ONLY if Live (otherwise it's redundant with set history)
                const pointsDisplay = isLive && (isTT || isBadminton) && (match.t1_points !== undefined || match.t2_points !== undefined)
                    ? `(${match.t1_points || 0} - ${match.t2_points || 0})`
                    : null;

                // Colors based on Sport - REFINED PALETTE
                let sportColor = 'blue';
                let borderColor = 'hover:border-blue-500/50';
                let glowColor = 'shadow-blue-500/10';
                let accentColor = 'text-blue-400';
                let bgGradient = 'from-blue-500/5 to-transparent';
                let badgeBg = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
                let sportName = 'Table Tennis';
                let team1Label = 'Team A';
                let team2Label = 'Team B';
                let gradientL = 'bg-gradient-to-l from-blue-500';
                let gradientR = 'bg-gradient-to-r from-blue-500';

                if (isCarrom) {
                    sportColor = 'rose';
                    borderColor = 'hover:border-rose-500/50';
                    glowColor = 'shadow-rose-500/10';
                    accentColor = 'text-rose-400';
                    bgGradient = 'from-rose-500/5 to-transparent';
                    badgeBg = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
                    sportName = 'Carrom';
                    team1Label = 'White';
                    team2Label = 'Black';
                    gradientL = 'bg-gradient-to-l from-rose-500';
                    gradientR = 'bg-gradient-to-r from-rose-500';
                } else if (isBadminton) {
                    sportColor = 'emerald';
                    borderColor = 'hover:border-emerald-500/50';
                    glowColor = 'shadow-emerald-500/10';
                    accentColor = 'text-emerald-400';
                    bgGradient = 'from-emerald-500/5 to-transparent';
                    badgeBg = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
                    sportName = 'Badminton';
                    team1Label = 'Team A';
                    team2Label = 'Team B';
                    gradientL = 'bg-gradient-to-l from-emerald-500';
                    gradientR = 'bg-gradient-to-r from-emerald-500';
                }

                return (
                    <Link href={`/match/${isTT ? 'tt' : isBadminton ? 'badminton' : 'carrom'}/${match.id}`} key={match.id} className="block group">
                        <div className={`relative overflow-hidden rounded-2xl bg-[#0F172A]/60 backdrop-blur-md border border-white/5 transition-all duration-300 hover:scale-[1.01] hover:border-white/10 hover:shadow-2xl ${borderColor} ${glowColor}`}>

                            {/* Background Gradient Mesh */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${bgGradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

                            {/* Live Indicator Strip */}
                            {isLive && (
                                <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-red-500 to-transparent opacity-80 shadow-[0_0_15px_rgba(239,68,68,0.5)]"></div>
                            )}

                            <div className="relative z-10 p-6 sm:p-8">
                                {/* Header */}
                                <div className="flex items-center justify-between mb-8">
                                    <div className="flex items-center gap-3">
                                        <div className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest border ${badgeBg}`}>
                                            {sportName}
                                        </div>
                                        {isLive && (
                                            <div className="flex items-center gap-2">
                                                <span className="relative flex h-2 w-2">
                                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                                    <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                                </span>
                                                <span className="text-[10px] font-bold text-red-500 tracking-wider">LIVE</span>
                                            </div>
                                        )}
                                    </div>
                                    <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                                        {match.mode || 'STANDARD'}
                                    </div>
                                </div>

                                {/* Scoreboard Responsive Layout */}
                                <div className="flex flex-col gap-6 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-8">

                                    {/* Team 1 */}
                                    <div className="flex flex-col items-center sm:items-end text-center sm:text-right order-1 w-full min-w-0">
                                        <h3 className="text-xl sm:text-3xl font-bold text-white leading-tight mb-2 w-full break-words tracking-tight">
                                            {p1}
                                        </h3>
                                        <div className="flex items-center justify-center sm:justify-end gap-2 opacity-60">
                                            <div className={`hidden sm:block h-1 w-8 rounded-full ${gradientL} to-transparent`}></div>
                                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{team1Label}</div>
                                        </div>
                                    </div>

                                    {/* Score Center */}
                                    <div className="flex flex-col items-center justify-center order-2 w-full">
                                        <div className="bg-[#020617] border border-white/10 px-8 py-3 rounded-2xl shadow-inner min-w-[120px] text-center mb-3 relative overflow-hidden transform transition-all hover:scale-105">
                                            <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent"></div>
                                            <span className={`text-5xl sm:text-6xl font-black ${accentColor} font-mono tracking-tighter leading-none`}>
                                                {scoreDisplay}
                                            </span>
                                        </div>

                                        {/* Points or Set Info */}
                                        {pointsDisplay && (
                                            <div className="text-sm font-mono font-bold text-slate-400 mb-2">
                                                {pointsDisplay}
                                            </div>
                                        )}

                                        {/* Compact Set History */}
                                        {(isTT || isBadminton) && match.set_scores && match.set_scores.length > 0 && (
                                            <div className="flex flex-wrap justify-center gap-1.5">
                                                {match.set_scores.map((s: any, i: number) => (
                                                    <span key={i} className="text-[11px] font-mono text-slate-400 bg-white/5 px-2 py-1 rounded border border-white/10">
                                                        {s.t1}-{s.t2}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Team 2 */}
                                    <div className="flex flex-col items-center sm:items-start text-center sm:text-left order-3 w-full min-w-0">
                                        <h3 className="text-xl sm:text-3xl font-bold text-white leading-tight mb-2 w-full break-words tracking-tight">
                                            {p2}
                                        </h3>
                                        <div className="flex items-center justify-center sm:justify-start gap-2 opacity-60">
                                            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{team2Label}</div>
                                            <div className={`hidden sm:block h-1 w-8 rounded-full ${gradientR} to-transparent`}></div>
                                        </div>
                                    </div>
                                </div>

                                {/* Winner Tag */}
                                {!isLive && (
                                    <div className="mt-8 flex justify-center border-t border-white/5 pt-4">
                                        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-full text-xs font-bold text-yellow-500 uppercase tracking-widest animate-pulse">
                                            <Trophy className="w-3 h-3" />
                                            Winner: {match.team1_score > match.team2_score ? p1 : p2}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </Link>
                );
            })}
        </div>
    );
}
