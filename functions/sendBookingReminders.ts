import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);

    // Get all confirmed bookings
    const bookings = await base44.asServiceRole.entities.Booking.filter({ status: 'confirmed' });

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    let remindersSent = 0;

    for (const booking of bookings) {
      // Check if booking is tomorrow
      if (booking.booking_date === tomorrowStr) {
        // Get cast info
        const casts = await base44.asServiceRole.entities.Cast.filter({ id: booking.cast_id });
        const cast = casts[0];

        if (booking.customer_email) {
          // Send reminder email
          await base44.integrations.Core.SendEmail({
            to: booking.customer_email,
            subject: '【リマインダー】明日のご予約について - ぽっちゃりパンダ',
            body: `${booking.customer_name}様\n\n明日のご予約のリマインダーです。\n\n【ご予約内容】\n━━━━━━━━━━━━━━━━━━━━\nキャスト: ${cast.name}\n予約日時: ${booking.booking_date} ${booking.booking_time}\n合計金額: ¥${booking.total_price.toLocaleString()}\n\nお会いできるのを楽しみにしております。\n\nぽっちゃりパンダ一同より`,
          });

          // Create notification
          await base44.asServiceRole.functions.invoke('createNotification', {
            user_email: booking.customer_email,
            type: 'booking_reminder',
            title: '明日の予約リマインダー',
            message: `${cast.name}との予約が明日 ${booking.booking_time}です。お待ちしています！`,
            booking_id: booking.id,
            action_url: '/booking-success?session_id=' + booking.stripe_session_id,
            icon: 'bell',
          });

          remindersSent++;
        }
      }
    }

    return Response.json({ 
      success: true, 
      remindersSent,
      message: `${remindersSent}件のリマインダーを送信しました` 
    });
  } catch (error) {
    console.error('Reminder sending error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});