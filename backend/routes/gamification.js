const express = require("express");
const router = express.Router();
const { supabaseAdmin: supabase } = require("../lib/supabase");
const { authenticate } = require("../middleware/authenticate");
const { checkBadges, getAllBadges } = require("../lib/badges");
const { createNotification } = require("../lib/notifications");

// ── XP & Level System ───────────────────────────────────────

function calculateLevel(xp) {
  // Formula: level = floor(sqrt(xp / 50)) + 1
  // Level 1: 0 XP | Level 2: 50 XP | Level 3: 200 XP | Level 4: 450 XP | Level 5: 800 XP
  return Math.floor(Math.sqrt(xp / 50)) + 1;
}

function xpForLevel(level) {
  return Math.ceil(Math.pow(level - 1, 2) * 50);
}

function getRankTier(level) {
  if (level >= 20) return { name: "Legend", color: "#FFD700", icon: "👑" };
  if (level >= 15) return { name: "Diamond", color: "#B9F2FF", icon: "💎" };
  if (level >= 10) return { name: "Platinum", color: "#E5E4E2", icon: "🏆" };
  if (level >= 7)  return { name: "Gold", color: "#FFD700", icon: "🥇" };
  if (level >= 5)  return { name: "Silver", color: "#C0C0C0", icon: "🥈" };
  if (level >= 3)  return { name: "Bronze", color: "#CD7F32", icon: "🥉" };
  return { name: "Rookie", color: "#8B4513", icon: "🌱" };
}


// ── Badge System ──────────────────────────────────────────────

// ── GET /api/gamification/badges/:userId ─────────────────────────────────
router.get("/badges/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const [allBadges, userBadgesResult] = await Promise.all([
      getAllBadges(),
      supabase.from("user_badges").select("*").eq("user_id", userId).order("earned_at", { ascending: false })
    ]);

    const { data: userBadges } = userBadgesResult;

    const badges = allBadges.map(b => {
      const earnedInfo = (userBadges || []).find(ub => ub.badge_id === b.id);
      return {
        ...b,
        earned: !!earnedInfo,
        earned_at: earnedInfo ? earnedInfo.earned_at : null
      };
    });

    // Sort earned badges first, then alphabetically
    badges.sort((a, b) => {
      if (a.earned && !b.earned) return -1;
      if (!a.earned && b.earned) return 1;
      if (a.earned && b.earned) return new Date(b.earned_at) - new Date(a.earned_at); // newest earned first
      return a.name.localeCompare(b.name);
    });

    res.json({
      status: "success",
      count: badges.filter(b => b.earned).length,
      badges
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/gamification/leaderboard ─────────────────────────────
router.get("/leaderboard", async (req, res) => {
  try {
    const { limit = 10, period = "all" } = req.query;

    let query = supabase
      .from("users")
      .select("id, full_name, xp_points, level, avatar_url")
      .order("xp_points", { ascending: false })
      .limit(parseInt(limit));

    const { data, error } = await query;
    if (error) throw error;

    // We need to fetch streak info for each user for the leaderboard if desired,
    // but to keep it efficient let's just use what's in the users table.
    // Actually, streaks are in a separate table.
    
    const userIds = (data || []).map(u => u.id);
    const { data: streaks } = await supabase
      .from("streaks")
      .select("user_id, current_streak")
      .in("user_id", userIds);

    const streakMap = Object.fromEntries((streaks || []).map(s => [s.user_id, s.current_streak]));

    const leaderboard = (data || []).map((user, index) => ({
      rank: index + 1,
      ...user,
      streak_days: streakMap[user.id] || 0,
      tier: getRankTier(user.level || 1),
      isTop3: index < 3
    }));

    res.json({
      status: "success",
      period,
      count: leaderboard.length,
      leaderboard
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/gamification/profile/:userId ─────────────────────────
router.get("/profile/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const { data: user, error } = await supabase
      .from("users")
      .select("id, full_name, xp_points, level, avatar_url")
      .eq("id", userId)
      .single();

    if (error || !user) {
      return res.status(404).json({ error: "User not found" });
    }

    const { data: streak } = await supabase
      .from("streaks")
      .select("current_streak, last_activity_date")
      .eq("user_id", userId)
      .single();

    // Get badge count
    const { count: badgeCount } = await supabase
      .from("user_badges")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Get rank position
    const { data: allUsers } = await supabase
      .from("users")
      .select("id, xp_points")
      .order("xp_points", { ascending: false });

    const rank = (allUsers || []).findIndex(u => u.id === userId) + 1;
    const totalUsers = (allUsers || []).length;

    const level = user.level || 1;
    const currentLevelXp = xpForLevel(level);
    const nextLevelXp = xpForLevel(level + 1);
    const progress = Math.min(100, Math.floor(((user.xp_points - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100));

    res.json({
      status: "success",
      profile: {
        ...user,
        streak_days: streak?.current_streak || 0,
        last_activity_date: streak?.last_activity_date,
        tier: getRankTier(level),
        badges: { earned: badgeCount || 0, total: (await getAllBadges()).length },
        rank: { position: rank, total: totalUsers, percentile: Math.floor((rank / totalUsers) * 100) },
        progress: {
          currentXp: user.xp_points,
          currentLevelXp,
          nextLevelXp,
          percentage: progress,
          remaining: nextLevelXp - user.xp_points
        }
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/gamification/daily-quest/today ──────────────────
// Returns today's quest (auto-assigns if none) + live progress from daily_tracker
router.get("/daily-quest/today", authenticate, async (req, res) => {
  try {
    const userId = req.user.id;
    const today = new Date().toISOString().split("T")[0];

    // Check for existing quest today
    const { data: existing } = await supabase
      .from("daily_quests")
      .select("*, quest_definitions!inner(*)")
      .eq("user_id", userId)
      .eq("date", today)
      .maybeSingle();

    let questRow = existing;

    if (!questRow) {
      // Auto-assign random quest
      const { data: defs } = await supabase
        .from("quest_definitions")
        .select("*");

      if (!defs || defs.length === 0) {
        return res.status(500).json({ error: "No quest definitions found" });
      }

      const picked = defs[Math.floor(Math.random() * defs.length)];

      const { data: inserted } = await supabase
        .from("daily_quests")
        .insert({
          user_id: userId,
          date: today,
          quest_id: picked.id
        })
        .select("*, quest_definitions!inner(*)")
        .single();

      questRow = inserted;

      await createNotification({
        userId,
        category: 'push',
        type: 'quest_alert',
        title: `🎯 New Daily Quest: ${picked.description}`,
        body: `Complete "${picked.description}" today to earn ${picked.reward} XP!`,
        metadata: { quest_id: picked.id, action: picked.action, reward: picked.reward },
      });

      await createNotification({
        userId,
        category: 'push',
        type: 'daily_message',
        title: '🌅 Good Morning, Reader!',
        body: 'A new day means new knowledge! Check your daily quest and keep building your streak.',
        metadata: {},
      });
    }

    // Get today's progress for this action
    const questDef = questRow.quest_definitions;
    const { data: tracker } = await supabase
      .from("daily_tracker")
      .select("count")
      .eq("user_id", userId)
      .eq("date", today)
      .eq("action", questDef.action)
      .maybeSingle();

    const currentCount = tracker?.count || 0;
    const isComplete = currentCount >= questDef.target;

    res.json({
      status: "success",
      quest: {
        id: questDef.id,
        action: questDef.action,
        description: questDef.description,
        reward: questDef.reward,
        target: questDef.target,
        icon: questDef.icon
      },
      progress: {
        current: Math.min(currentCount, questDef.target),
        target: questDef.target
      },
      completed: currentCount >= questDef.target,
      claimed: questRow.claimed
    });
  } catch (err) {
    console.error("daily-quest/today error:", err);
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/gamification/streak-info/:userId ────────────────────
router.get("/streak-info/:userId", async (req, res) => {
  try {
    const { userId } = req.params;

    const { data: streak, error } = await supabase
      .from("streaks")
      .select("current_streak, last_activity_date, longest_streak")
      .eq("user_id", userId)
      .single();

    if (error || !streak) {
      return res.status(404).json({ error: "Streak info not found" });
    }

    const today = new Date().toISOString().split("T")[0];
    const lastDate = streak.last_activity_date;

    let status = "active";
    if (lastDate) {
      const last = new Date(lastDate);
      const now = new Date(today);
      const diffDays = Math.floor((now - last) / (1000 * 60 * 60 * 24));
      if (diffDays === 0) status = "claimed_today";
      else if (diffDays > 1) status = "broken";
    } else {
      status = "new";
    }

    // Calculate next milestone
    const streakDays = streak.current_streak || 0;
    const nextMilestone = streakDays >= 3 
      ? (streakDays >= 7 ? 30 : 7) 
      : 3;
    const daysToMilestone = nextMilestone - streakDays;

    const { data: gamifyData } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'gamification')
      .single();
    const gamify = gamifyData?.value || {};
    const bonusMultiplier = streakDays >= 7
      ? (gamify.streak_bonus_7day || 1.5)
      : streakDays >= 3
        ? (gamify.streak_bonus_3day || 1.2)
        : 1.0;

    res.json({
      status: "success",
      streak: {
        current: streakDays,
        longest: streak.longest_streak || 0,
        status,
        lastActivity: lastDate,
        nextMilestone,
        daysToMilestone: Math.max(0, daysToMilestone),
        bonusMultiplier
      }
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;