import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (user?.role !== 'admin') {
      return Response.json({ error: 'Forbidden: Admin access required' }, { status: 403 });
    }

    // Get all confirmed bookings for tomorrow
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const bookings = await base44.asServiceRole.entities.Booking.filter({
      booking_date: tomorrowStr,
      status: 'confirmed'
    });

    let notificationsSent = 0;

    for (const booking of bookings) {
      // Create notification
      await base44.asServiceRole.entities.Notification.create({
        user_email: booking.customer_email || booking.created_by,
        type: 'booking_reminder',
        title: '明日の予約のリマインダー',
        message: `${booking.booking_date} ${booking.booking_time}の予約があります。お待ちしています！`,
        booking_id: booking.id,
        action_url: `/booking?id=${booking.id}`,
        icon: 'calendar',
        is_read: false
      });

      // Send email if customer has email
      if (booking.customer_email) {
        await base44.asServiceRole.integrations.Core.SendEmail({
          to: booking.customer_email,
          subject: '【ぽっちゃりパンダ】明日の予約のリマインダー',
          body: `
            ${booking.customer_name}様

            明日の予約のリマインダーです。

            予約日時: ${booking.booking_date} ${booking.booking_time}
            
            お待ちしております！

            ぽっちゃりパンダ
          `
        });
      }

      notificationsSent++;
    }

    return Response.json({
      success: true,
      message: `${notificationsSent}件の予約リマインダーを送信しました`,
      bookings_processed: bookings.length
    });
  } catch (error) {
    console.error('Error sending booking reminders:', error);
    return Response.json({ 
      error: 'Failed to send reminders',
      details: error.message 
    }, { status: 500 });
  }
});