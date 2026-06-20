import { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { Users, Activity, CheckCircle, BarChart3, BookMarked, BookOpen, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { toAbsoluteUrl } from '../lib/api';

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-bg2 border border-border rounded-2xl p-6">
      <div className="mb-4">
        <h3 className="text-lg font-display font-bold text-text">{title}</h3>
        {subtitle && <p className="text-xs text-text3 mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-bg2/90 backdrop-blur-md border border-border rounded-xl px-4 py-3 shadow-xl shadow-black/10">
      <p className="text-xs font-bold text-text3 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-sm font-bold">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-text2">{p.name}:</span>
          <span className="text-text">{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

const AdminAnalyticsTab = ({ dashboardStats, analytics, analyticsSummary, insights }) => {
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [visibleCards, setVisibleCards] = useState(3);

  useEffect(() => {
    const update = () => setVisibleCards(window.innerWidth < 768 ? 1 : 3);
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const cards = [
    { label: 'Total Users', value: dashboardStats.users.toLocaleString(), sub: dashboardStats.usersChange !== '+0%' ? `${dashboardStats.usersChange} vs last month` : 'No change', icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Daily Active Users', value: analyticsSummary?.dailyActive?.toLocaleString() ?? '—', sub: 'Active today', icon: Activity, color: 'text-green-600', bg: 'bg-green-500/10' },
    { label: 'Quiz Completion Rate', value: analyticsSummary ? `${analyticsSummary.quizCompletionRate}%` : '—', sub: 'Of all registered users', icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: 'Average Quiz Score', value: analyticsSummary ? `${analyticsSummary.avgQuizScore}%` : '—', sub: 'Across all attempts', icon: BarChart3, color: 'text-orange-600', bg: 'bg-orange-500/10' },
    { label: 'Quizzes Taken', value: analyticsSummary?.totalQuizzes?.toLocaleString() ?? '—', sub: 'Total attempts', icon: BookMarked, color: 'text-pink-600', bg: 'bg-pink-500/10' },
    { label: 'Notes Created', value: analyticsSummary?.totalNotes?.toLocaleString() ?? '—', sub: 'User-generated notes', icon: BookOpen, color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
    { label: 'Book Engagement Rate', value: analyticsSummary ? `${analyticsSummary.bookEngagementRate}%` : '—', sub: 'Started a book', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-500/10' },
  ];

  const total = cards.length;
  const maxIndex = Math.max(0, total - visibleCards);
  const idx = Math.min(carouselIndex, maxIndex);
  const hasPrev = idx > 0;
  const hasNext = idx < maxIndex;

  if (!analytics?.userGrowth && !analytics?.readingActivity && !analytics?.quizDistribution && !analytics?.funnel && !analytics?.levelDistribution) {
    return (
      <div className="space-y-8">
        <div className="relative">
          <div className="flex items-center gap-3">
            {hasPrev && (
              <button onClick={() => setCarouselIndex(idx - 1)} className="flex-shrink-0 w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                <ChevronLeft className="w-5 h-5" />
              </button>
            )}
            <div className="flex-1 overflow-hidden rounded-[40px]">
              <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${(idx / total) * 100}%)`, width: `calc(100% / ${visibleCards} * ${total})` }}>
                {cards.map((card, i) => (
                  <div key={i} style={{ width: `${100/total}%` }} className="flex-shrink-0 px-2">
                    <div className="bg-bg2 p-8 rounded-[40px] border border-border shadow-sm h-full">
                      <div className="flex items-center gap-4 mb-6">
                        <div className={`w-14 h-14 ${card.bg} rounded-2xl flex items-center justify-center ${card.color}`}>
                          <card.icon className="w-8 h-8" />
                        </div>
                        <div>
                          <p className="text-sm font-bold text-text3 uppercase tracking-wider">{card.label}</p>
                          <h3 className="text-3xl font-black text-text">{card.value}</h3>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 font-bold text-sm">
                        <span className={card.sub.includes('%') || card.sub === 'Active today' ? 'text-green-500' : 'text-text3'}>{card.sub}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            {hasNext && (
              <button onClick={() => setCarouselIndex(idx + 1)} className="flex-shrink-0 w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
          </div>
          <div className="flex justify-center gap-2 mt-6">
            {Array.from({ length: maxIndex + 1 }).map((_, i) => (
              <button key={i} onClick={() => setCarouselIndex(i)} className={`h-2 rounded-full transition-all duration-300 ${i === idx ? 'bg-purple-600 w-6' : 'bg-border hover:bg-text3 w-2'}`} />
            ))}
          </div>
        </div>
        <div className="text-center py-16 text-text3">Loading analytics...</div>
      </div>
    );
  }

  const a = analytics;

  return (
    <div className="space-y-8">
      <div className="relative">
        <div className="flex items-center gap-3">
          {hasPrev && (
            <button onClick={() => setCarouselIndex(idx - 1)} className="flex-shrink-0 w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex-1 overflow-hidden rounded-[40px]">
            <div className="flex transition-transform duration-500 ease-out" style={{ transform: `translateX(-${(idx / total) * 100}%)`, width: `calc(100% / ${visibleCards} * ${total})` }}>
              {cards.map((card, i) => (
                <div key={i} style={{ width: `${100/total}%` }} className="flex-shrink-0 px-2">
                  <div className="bg-bg2 p-8 rounded-[40px] border border-border shadow-sm h-full">
                    <div className="flex items-center gap-4 mb-6">
                      <div className={`w-14 h-14 ${card.bg} rounded-2xl flex items-center justify-center ${card.color}`}>
                        <card.icon className="w-8 h-8" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-text3 uppercase tracking-wider">{card.label}</p>
                        <h3 className="text-3xl font-black text-text">{card.value}</h3>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 font-bold text-sm">
                      <span className={card.sub.includes('%') || card.sub === 'Active today' ? 'text-green-500' : 'text-text3'}>{card.sub}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          {hasNext && (
            <button onClick={() => setCarouselIndex(idx + 1)} className="flex-shrink-0 w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>
        <div className="flex justify-center gap-2 mt-6">
          {Array.from({ length: maxIndex + 1 }).map((_, i) => (
            <button key={i} onClick={() => setCarouselIndex(i)} className={`h-2 rounded-full transition-all duration-300 ${i === idx ? 'bg-purple-600 w-6' : 'bg-border hover:bg-text3 w-2'}`} />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="User Growth" subtitle="New & cumulative registrations (12 weeks)">
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={(a.userGrowth?.labels || []).map((l, i) => ({ week: l, 'New Users': a.userGrowth?.datasets?.[0]?.data?.[i] || 0, 'Cumulative': a.userGrowth?.datasets?.[1]?.data?.[i] || 0 }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="newUsersGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#7c6dfa" /><stop offset="100%" stopColor="#a78bfa" /></linearGradient>
                <linearGradient id="cumulativeGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#2563eb" /><stop offset="100%" stopColor="#60a5fa" /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="New Users" stroke="url(#newUsersGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#7c6dfa', stroke: '#fff', strokeWidth: 2 }} />
              <Line type="monotone" dataKey="Cumulative" stroke="url(#cumulativeGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Reading Activity" subtitle="Daily active readers (30 days)">
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={(a.readingActivity?.labels || []).map((l, i) => ({ date: l, 'Daily Active Users': a.readingActivity?.datasets?.[0]?.data?.[i] || 0 }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.35} /><stop offset="100%" stopColor="#10b981" stopOpacity={0.02} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} />
              <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="Daily Active Users" stroke="#10b981" fill="url(#areaGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Quiz Score Distribution" subtitle="Score % by difficulty">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={(a.quizDistribution?.labels || []).map((l, i) => ({ range: l, Easy: a.quizDistribution?.datasets?.[0]?.data?.[i] || 0, Medium: a.quizDistribution?.datasets?.[1]?.data?.[i] || 0, Hard: a.quizDistribution?.datasets?.[2]?.data?.[i] || 0 }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
              <XAxis dataKey="range" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Easy" fill="#10b981" radius={[6,6,0,0]} maxBarSize={32} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
              <Bar dataKey="Medium" fill="#7c6dfa" radius={[6,6,0,0]} maxBarSize={32} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
              <Bar dataKey="Hard" fill="#ef4444" radius={[6,6,0,0]} maxBarSize={32} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Level Distribution" subtitle="Users per level">
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={(a.levelDistribution?.labels || []).map((l, i) => ({ level: l, Users: a.levelDistribution?.datasets?.[0]?.data?.[i] || 0 }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="levelBarGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7c6dfa" /><stop offset="100%" stopColor="#a78bfa" stopOpacity={0.6} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
              <XAxis dataKey="level" tick={{ fontSize: 9, fill: 'var(--text3)' }} axisLine={false} tickLine={false} interval={1} />
              <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="Users" fill="url(#levelBarGrad)" radius={[6,6,0,0]} maxBarSize={24} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Engagement Funnel" subtitle="User progression through key actions">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={(a.funnel?.labels || []).map((l, i) => ({ stage: l, Users: a.funnel?.datasets?.[0]?.data?.[i] || 0 }))} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="funnelBarGrad" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stopColor="#2563eb" /><stop offset="100%" stopColor="#60a5fa" /></linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} horizontal={false} />
            <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
            <YAxis type="category" dataKey="stage" tick={{ fontSize: 11, fill: 'var(--text2)' }} axisLine={false} tickLine={false} width={140} />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="Users" fill="url(#funnelBarGrad)" radius={[0,6,6,0]} maxBarSize={36} isAnimationActive={true} animationDuration={800} animationEasing="ease-out" />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      {insights && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <div className="mb-5">
                <h3 className="text-lg font-display font-bold text-text">Quiz Pass Rate</h3>
                <p className="text-xs text-text3 mt-1">% of attempts scored ≥60% by difficulty</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {['Beginner', 'Intermediate', 'Advanced'].map((diff, i) => {
                  const d = insights.quizPassRate?.find(x => x.difficulty === diff);
                  const gradients = ['from-emerald-500/20 to-emerald-600/5 border-emerald-500/20', 'from-amber-500/20 to-amber-600/5 border-amber-500/20', 'from-rose-500/20 to-rose-600/5 border-rose-500/20'];
                  const badges = ['🌱', '🔥', '⚡'];
                  return (
                    <div key={i} className={`bg-gradient-to-br ${gradients[i]} rounded-2xl p-5 text-center border`}>
                      <span className="text-lg mb-2 block">{badges[i]}</span>
                      <p className="text-[10px] font-bold text-text3 uppercase tracking-wider mb-1">{diff}</p>
                      <p className={`text-3xl font-black ${!d ? 'text-text3' : d.passRate >= 70 ? 'text-emerald-500' : d.passRate >= 40 ? 'text-amber-500' : 'text-rose-500'}`}>{d ? `${d.passRate}%` : '—'}</p>
                      <div className="mt-3 h-1.5 w-full bg-bg/50 rounded-full overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${!d ? 'bg-text3/30' : d.passRate >= 70 ? 'bg-emerald-500' : d.passRate >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${d?.passRate || 0}%` }} />
                      </div>
                      <p className="text-[11px] text-text3 mt-2 font-medium">{d ? `${d.passed}/${d.total} passed` : '—'}</p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <div className="mb-5">
                <h3 className="text-lg font-display font-bold text-text">Book Categories</h3>
                <p className="text-xs text-text3 mt-1">Distribution by genre</p>
              </div>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={insights.categoryBreakdown?.slice(0, 8)} cx="50%" cy="50%" innerRadius={58} outerRadius={92} dataKey="count" nameKey="genre" paddingAngle={3}>
                    {insights.categoryBreakdown?.slice(0, 8).map((_, i) => (
                      <Cell key={i} fill={['#7c6dfa','#10b981','#f59e0b','#ef4444','#3b82f6','#ec4899','#14b8a6','#f97316'][i % 8]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: 10, color: 'var(--text3)' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <div className="mb-5">
                <h3 className="text-lg font-display font-bold text-text">Top 10 Most Read Books</h3>
                <p className="text-xs text-text3 mt-1">By number of readers</p>
              </div>
              <div className="overflow-x-auto -mx-6">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-bold text-text3 uppercase tracking-widest">
                      <th className="pb-3 px-6">#</th>
                      <th className="pb-3 pr-2">Book</th>
                      <th className="pb-3 px-4 text-right">Readers</th>
                      <th className="pb-3 pr-6 text-right">Avg Completion</th>
                    </tr>
                  </thead>
                  <tbody>
                    {insights.topBooks?.map((b, i) => (
                      <tr key={b.book_id} className="group hover:bg-bg transition-colors">
                        <td className="py-3 px-6">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-bold ${i === 0 ? 'bg-amber-500/20 text-amber-500' : i === 1 ? 'bg-slate-400/20 text-slate-400' : i === 2 ? 'bg-orange-500/20 text-orange-500' : 'bg-bg text-text3'}`}>{i + 1}</span>
                        </td>
                        <td className="py-3 pr-2">
                          <p className="font-bold text-text text-sm truncate max-w-[160px] group-hover:text-purple-600 transition-colors">{b.title}</p>
                          <p className="text-[10px] text-text3 truncate max-w-[160px]">{b.author}</p>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <span className="font-bold text-text">{b.readers}</span>
                        </td>
                        <td className="py-3 pr-6">
                          <div className="flex items-center gap-2 justify-end">
                            <div className="w-16 h-1.5 bg-bg rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400" style={{ width: `${b.avgCompletion}%` }} />
                            </div>
                            <span className="text-xs font-bold text-text3 w-8 text-right">{b.avgCompletion}%</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <div className="mb-5">
                <h3 className="text-lg font-display font-bold text-text">Most Active Users</h3>
                <p className="text-xs text-text3 mt-1">Top 10 by books read</p>
              </div>
              <div className="overflow-x-auto -mx-6">
                <table className="w-full text-left">
                  <thead>
                    <tr className="text-[10px] font-bold text-text3 uppercase tracking-widest">
                      <th className="pb-3 px-6">#</th>
                      <th className="pb-3 pr-2">User</th>
                      <th className="pb-3 pr-6 text-right">Books Read</th>
                    </tr>
                  </thead>
                  <tbody>
                    {insights.activeUsers?.map((u, i) => (
                      <tr key={u.user_id} className="group hover:bg-bg transition-colors">
                        <td className="py-3 px-6">
                          <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-bold ${i === 0 ? 'bg-amber-500/20 text-amber-500' : i === 1 ? 'bg-slate-400/20 text-slate-400' : i === 2 ? 'bg-orange-500/20 text-orange-500' : 'bg-bg text-text3'}`}>{i + 1}</span>
                        </td>
                        <td className="py-3 pr-2">
                          <div className="flex items-center gap-3">
                            {u.avatar ? (
                              <img src={toAbsoluteUrl(u.avatar)} alt="" className="w-8 h-8 rounded-full object-cover ring-2 ring-border" />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center ring-2 ring-border">
                                <span className="text-xs font-bold text-purple-600 uppercase">{u.name?.[0] || '?'}</span>
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-text text-sm truncate max-w-[130px]">{u.name}</p>
                              {u.email && <p className="text-[10px] text-text3 truncate max-w-[130px]">{u.email}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="py-3 pr-6">
                          <div className="flex items-center gap-2 justify-end">
                            <div className="w-12 h-1.5 bg-bg rounded-full overflow-hidden">
                              <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400" style={{ width: `${Math.min((u.booksRead / (insights.activeUsers?.[0]?.booksRead || 1)) * 100, 100)}%` }} />
                            </div>
                            <span className="font-bold text-text text-sm w-6 text-right">{u.booksRead}</span>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminAnalyticsTab;
