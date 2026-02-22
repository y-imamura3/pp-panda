import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

const LEVEL_THRESHOLDS = [0, 1000, 3000, 7000, 15000, 30000, 50000, 100000];

const BADGES = {
  first_gift: { pointsAdded: (data) => data.giftsCount === 1 },
  first_booking: { pointsAdded: (data) => data.bookingsCount === 1 },
  supporter_10: { pointsAdded: (data) => data.totalActions >= 10 },
  supporter_50: { pointsAdded: (data) => data.totalActions >= 50 },
  big_spender: { pointsAdded: (data) => data.totalPoints >= 10000 },
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { user_email, cast_id, points_to_add, activity_type } = await req.json();

    if (!user_email || !cast_id || !points_to_add) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Get or create fan level
    let fanLevels = await base44.asServiceRole.entities.FanLevel.filter({
      user_email,
      cast_id,
    });

    let fanLevel = fanLevels[0];
    const isNewFan = !fanLevel;

    if (!fanLevel) {
      fanLevel = await base44.asServiceRole.entities.FanLevel.create({
        user_email,
        cast_id,
        level: 1,
        total_points: 0,
        current_level_points: 0,
        badges: [],
        unlocked_benefits: [],
        last_activity_date: new Date().toISOString(),
      });
    }

    // Update points
    const newTotalPoints = fanLevel.total_points + points_to_add;
    const oldLevel = fanLevel.level;
    let newLevel = oldLevel;

    // Calculate new level
    for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
      if (newTotalPoints >= LEVEL_THRESHOLDS[i]) {
        newLevel = i + 1;
        break;
      }
    }

    const leveledUp = newLevel > oldLevel;

    // Check for new badges
    const gifts = await base44.asServiceRole.entities.Gift.filter({
      from_email: user_email,
      cast_id,
    });
    const bookings = await base44.asServiceRole.entities.Booking.filter({
      customer_email: user_email,
      cast_id,
    });

    const badgeData = {
      giftsCount: gifts.length,
      bookingsCount: bookings.length,
      totalActions: gifts.length + bookings.length,
      totalPoints: newTotalPoints,
    };

    const newBadges = [];
    for (const [badgeId, badge] of Object.entries(BADGES)) {
      if (!fanLevel.badges.includes(badgeId) && badge.pointsAdded(badgeData)) {
        newBadges.push(badgeId);
      }
    }

    // Update fan level
    const updatedFanLevel = await base44.asServiceRole.entities.FanLevel.update(fanLevel.id, {
      level: newLevel,
      total_points: newTotalPoints,
      current_level_points: newTotalPoints - LEVEL_THRESHOLDS[newLevel - 1],
      badges: [...fanLevel.badges, ...newBadges],
      last_activity_date: new Date().toISOString(),
    });

    return Response.json({
      success: true,
      leveledUp,
      oldLevel,
      newLevel,
      newBadges,
      fanLevel: updatedFanLevel,
    });
  } catch (error) {
    console.error('Error updating fan level:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});