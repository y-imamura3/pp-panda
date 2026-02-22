import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    const { castId } = await req.json();

    if (!castId) {
      return Response.json({ error: 'castId is required' }, { status: 400 });
    }

    // Get cast info
    const casts = await base44.asServiceRole.entities.Cast.list();
    const cast = casts.find(c => c.id === castId);

    if (!cast) {
      return Response.json({ error: 'Cast not found' }, { status: 404 });
    }

    // Get all users who favorited this cast
    const favorites = await base44.asServiceRole.entities.Favorite.filter({
      cast_id: castId
    });

    let notificationsSent = 0;

    for (const favorite of favorites) {
      // Create notification
      await base44.asServiceRole.entities.Notification.create({
        user_email: favorite.user_email,
        type: 'booking_reminder',
        title: `${cast.name}が予約可能です`,
        message: `お気に入りの${cast.name}が予約可能になりました。今すぐ予約しましょう！`,
        action_url: `/booking?cast=${castId}`,
        icon: 'bell',
        is_read: false
      });

      notificationsSent++;
    }

    return Response.json({
      success: true,
      message: `${notificationsSent}人のユーザーに通知を送信しました`,
      cast_name: cast.name
    });
  } catch (error) {
    console.error('Error notifying favorite cast available:', error);
    return Response.json({ 
      error: 'Failed to send notifications',
      details: error.message 
    }, { status: 500 });
  }
});