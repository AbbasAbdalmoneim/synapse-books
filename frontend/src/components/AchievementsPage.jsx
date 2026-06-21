import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { apiFetch } from '../lib/api';
import { Trophy, Flame, Medal, Target, TrendingUp, Loader2, Award, Crown, Star, Zap, BookOpen } from 'lucide-react';

const TierBadge = ({ tier }) => {
  if (!tier) return null;
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-base font-semibold" style={{ backgroundColor: tier.color + '20', color: tier.color }}>
      <span>{tier.icon}</span>
      <span>{tier.name}</span>
    </span>
  );
};

const AchievementsPage = () => {
  const { user } = useAuth();
  const { toggleNotifications, notifUnreadCount, setPanelPosition, setTriggerEl } = useNotifications();
  const notifBtnRef = useRef(null);
  const [profile, setProfile] = useState(null);
  const [badges, setBadges] = useState([]);
  const [streak, setStreak] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [dailyQuest, setDailyQuest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user?.id) return;

    const fetchAll = async () => {
      setLoading(true);
      setError(null);
      try {
        const [profileRes, badgesRes, streakRes, lbRes, questRes] = await Promise.all([
          apiFetch(`/api/gamification/profile/${user.id}`),
          apiFetch(`/api/gamification/badges/${user.id}`),
          apiFetch(`/api/gamification/streak-info/${user.id}`),
          apiFetch('/api/gamification/leaderboard?limit=5'),
          apiFetch('/api/gamification/daily-quest/today'),
        ]);

        if (profileRes.ok) {
          const data = await profileRes.json();
          setProfile(data.profile);
        }
        if (badgesRes.ok) {
          const data = await badgesRes.json();
          setBadges(data.badges || []);
        }
        if (streakRes.ok) {
          const data = await streakRes.json();
          setStreak(data.streak);
        }
        if (lbRes.ok) {
          const data = await lbRes.json();
          setLeaderboard(data.leaderboard || []);
        }
        if (questRes.ok) {
          const data = await questRes.json();
          setDailyQuest(data);
        }
      } catch (err) {
        setError('Failed to load achievements data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAll();
  }, [user?.id]);

  if (loading) {
    return (
      <div className="min-h-full bg-bg p-6 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
          <p className="text-text2 text-base">Loading achievements...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-full bg-bg p-6 flex items-center justify-center">
        <div className="bg-bg2 rounded-2xl p-8 border border-border text-center max-w-md">
          <Award className="w-12 h-12 text-text2 mx-auto mb-3" />
          <p className="text-text font-semibold mb-1">Oops!</p>
          <p className="text-text2 text-base">{error}</p>
        </div>
      </div>
    );
  }

  const tier = profile?.tier;
  const progress = profile?.progress;
  const rank = profile?.rank;

  return (
    <div className="min-h-full bg-bg p-4 md:p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-text mb-1">Achievements</h1>
          <p className="text-sm text-text2 font-medium">Track your progress and earn badges</p>
        </div>
        <button
          ref={(el) => { notifBtnRef.current = el; setTriggerEl(el); }}
          onClick={() => {
            const rect = notifBtnRef.current?.getBoundingClientRect();
            if (rect) {
              setPanelPosition({
                top: rect.bottom + 8,
                right: window.innerWidth - rect.right,
              });
            }
            toggleNotifications();
          }}
          className="relative w-10 h-10 rounded-full bg-bg2 border border-border hover:bg-bg3 hover:shadow-md flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
        >
          <i className="fa-solid fa-bell text-text2 text-lg"></i>
          {notifUnreadCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
          )}
        </button>
      </div>

      {/* Level & XP + Streak + Rank Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Level & XP */}
        <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center shadow-md">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text2 uppercase tracking-wider">Level</p>
                <p className="text-3xl font-bold text-text">{profile?.level || 1}</p>
              </div>
            </div>
            <span className="text-2xl">{tier?.icon || '🌱'}</span>
          </div>
          {progress && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-text2">
                <span>{progress.currentXp.toLocaleString()} / {progress.nextLevelXp.toLocaleString()} XP</span>
                <span>{progress.remaining.toLocaleString()} to go</span>
              </div>
              <div className="w-full bg-bg3 rounded-full h-3 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-purple-500 to-indigo-500 rounded-full transition-all duration-700"
                  style={{ width: `${Math.min(100, progress.percentage)}%` }}
                />
              </div>
              <p className="text-sm text-text2">{Math.round(progress.percentage)}% to next level</p>
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-base">
            <span className="text-text2">Total XP</span>
            <span className="text-text font-bold">{profile?.xp_points?.toLocaleString() || 0}</span>
          </div>
        </div>

        {/* Streak */}
        <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-md">
                <Flame className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text2 uppercase tracking-wider">Streak</p>
                <p className="text-3xl font-bold text-text">{streak?.current || 0} <span className="text-lg font-normal text-text2">days</span></p>
              </div>
            </div>
          </div>
          <div className="space-y-2 text-base">
            <div className="flex justify-between">
              <span className="text-text2">Longest</span>
              <span className="text-text font-semibold">{streak?.longest || 0} days</span>
            </div>
            {streak?.bonusMultiplier > 1 && (
              <div className="flex justify-between">
                <span className="text-text2">Bonus</span>
                <span className="text-orange-500 font-semibold">{streak.bonusMultiplier}x XP</span>
              </div>
            )}
            {streak?.nextMilestone && (
              <div className="flex justify-between">
                <span className="text-text2">Next Milestone</span>
                <span className="text-text font-semibold">{streak.nextMilestone} days {streak.daysToMilestone > 0 && <span className="text-text2 font-normal">({streak.daysToMilestone} away)</span>}</span>
              </div>
            )}
          </div>
          {streak?.status === 'active' && (
            <div className="mt-4 pt-4 border-t border-border flex items-center gap-2 text-base text-green-500">
              <Zap className="w-4 h-4" />
              <span className="font-medium">Active</span>
            </div>
          )}
        </div>

        {/* Rank */}
        <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-yellow-400 to-amber-600 flex items-center justify-center shadow-md">
                <Medal className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-semibold text-text2 uppercase tracking-wider">Rank</p>
                <p className="text-3xl font-bold text-text">#{rank?.position || '-'}</p>
              </div>
            </div>
          </div>
          <div className="space-y-2 text-base">
            <div className="flex justify-between">
              <span className="text-text2">Total Learners</span>
              <span className="text-text font-semibold">{rank?.total || 0}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-text2">Percentile</span>
              <span className="text-text font-semibold">Top {rank?.percentile || 0}%</span>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-border">
            <div className="w-full bg-bg3 rounded-full h-2 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-yellow-400 to-amber-500 rounded-full"
                style={{ width: `${Math.min(100, rank?.percentile ? 100 - rank.percentile : 0)}%` }}
              />
            </div>
            <p className="text-sm text-text2 mt-1">Ahead of {rank?.percentile ? (100 - rank.percentile).toFixed(0) : 0}% of learners</p>
          </div>
        </div>
      </div>

      {/* Badges Section */}
      <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Award className="w-5 h-5 text-purple-500" />
            <h2 className="text-lg font-display font-bold text-text">Badges</h2>
          </div>
          <span className="text-base text-text2">
            <span className="text-text font-semibold">{badges.filter(b => b.earned).length}</span> / {badges.length} earned
          </span>
        </div>

        {badges.length === 0 ? (
          <div className="text-center py-12">
            <Award className="w-16 h-16 text-text2 mx-auto mb-3 opacity-40" />
            <p className="text-text2 font-medium">No badges available</p>
          </div>
        ) : (
          <div className="overflow-hidden relative w-full py-2">
            <style>{`
              @keyframes badges-marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
              .badges-marquee-track { animation: badges-marquee 40s linear infinite; will-change: transform; display: flex; width: max-content; }
              .badges-marquee-track:hover { animation-play-state: paused; }
            `}</style>
            <div className="badges-marquee-track gap-4">
              {[...badges, ...badges].map((badge, idx) => (
                <div
                  key={`${badge.id}-${idx}`}
                  className={`w-40 md:w-48 shrink-0 flex flex-col items-center text-center p-4 rounded-xl border transition-all group ${
                    badge.earned 
                      ? 'bg-bg border-border hover:border-purple-500/40 hover:shadow-md' 
                      : 'bg-bg/50 border-transparent opacity-50 grayscale hover:grayscale-0 hover:opacity-100'
                  }`}
                >
                  <div className={`text-4xl mb-2 transition-transform ${badge.earned ? 'group-hover:scale-110' : ''}`}>{badge.icon || '🏅'}</div>
                  <p className={`text-base font-semibold leading-tight ${badge.earned ? 'text-text' : 'text-text2'}`}>{badge.name || badge.badge_id}</p>
                  <p className="text-sm text-text2 mt-1 line-clamp-2">{badge.description || ''}</p>
                  {badge.earned && badge.earned_at ? (
                    <p className="text-xs text-purple-500 mt-2 font-medium">
                      {new Date(badge.earned_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  ) : (
                    <p className="text-xs text-text3 mt-2 font-medium uppercase tracking-wider">Locked</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Daily Quest */}
      {dailyQuest && (
        <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Target className="w-5 h-5 text-indigo-500" />
              <h2 className="text-lg font-display font-bold text-text">Today's Quest</h2>
            </div>
            {dailyQuest.completed && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold bg-green-500/10 text-green-500">
                <Star className="w-3 h-3" />
                Completed
              </span>
            )}
          </div>
          <div className="flex items-center gap-4">
            <span className="text-3xl">{dailyQuest.quest.icon || '🎯'}</span>
            <div className="flex-1">
              <p className="text-text font-semibold">{dailyQuest.quest.description}</p>
              <div className="flex items-center gap-2 mt-1">
                <div className="flex-1 bg-bg3 rounded-full h-2.5 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${dailyQuest.completed ? 'bg-green-500' : 'bg-gradient-to-r from-indigo-500 to-purple-500'}`}
                    style={{ width: `${Math.min(100, (dailyQuest.progress.current / dailyQuest.progress.target) * 100)}%` }}
                  />
                </div>
                <span className="text-sm text-text2 font-medium whitespace-nowrap">
                  {Math.min(dailyQuest.progress.current, dailyQuest.progress.target)} / {dailyQuest.progress.target}
                </span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-text2">Reward</p>
              <p className="text-lg font-bold text-purple-500">+{dailyQuest.quest.reward} XP</p>
            </div>
          </div>
        </div>
      )}

      {/* Leaderboard Top 5 */}
      {leaderboard.length > 0 && (
        <div className="bg-bg2 rounded-2xl p-6 border border-border shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <Crown className="w-5 h-5 text-yellow-500" />
            <h2 className="text-lg font-display font-bold text-text">Leaderboard</h2>
          </div>
          <div className="space-y-2">
            {leaderboard.map((entry) => (
              <div
                key={entry.id}
                className={`flex items-center gap-4 p-3 rounded-xl transition-all ${entry.isTop3 ? 'bg-bg border border-border' : 'bg-bg'}`}
              >
                <span className={`w-8 h-8 rounded-full flex items-center justify-center text-base font-bold ${
                  entry.rank === 1 ? 'bg-yellow-500/20 text-yellow-500' :
                  entry.rank === 2 ? 'bg-gray-400/20 text-gray-400' :
                  entry.rank === 3 ? 'bg-amber-700/20 text-amber-700' :
                  'bg-bg3 text-text2'
                }`}>
                  {entry.rank}
                </span>
                <img
                  src={entry.avatar_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg'}
                  alt={entry.full_name}
                  className="w-10 h-10 rounded-full border-2 border-border object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-text font-semibold text-base truncate">
                    {entry.full_name}
                    {entry.id === user?.id && <span className="text-text2 font-normal ml-1">(you)</span>}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-text2">
                    {entry.tier && <span>{entry.tier.icon} {entry.tier.name}</span>}
                    {entry.streak_days > 0 && <span>🔥 {entry.streak_days}d</span>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-text font-bold">{entry.xp_points?.toLocaleString()}</p>
                  <p className="text-xs text-text2 uppercase">Level {entry.level || 1}</p>
                </div>
              </div>
            ))}
          </div>
          {rank && !leaderboard.some(e => e.id === user?.id) && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex items-center gap-4 p-3 rounded-xl bg-accent-soft/50">
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-base font-bold bg-purple-500/20 text-purple-500">
                  #{rank.position}
                </span>
                <img
                  src={user?.avatar_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg'}
                  alt={user?.full_name}
                  className="w-10 h-10 rounded-full border-2 border-purple-500/30 object-cover"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-text font-semibold text-base truncate">{user?.full_name} <span className="text-text2 font-normal">(you)</span></p>
                  <p className="text-sm text-text2">Top {rank.percentile}% · {rank.total} learners</p>
                </div>
                <div className="text-right">
                  <p className="text-text font-bold">{profile?.xp_points?.toLocaleString() || 0}</p>
                  <p className="text-xs text-text2 uppercase">Level {profile?.level || 1}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AchievementsPage;
