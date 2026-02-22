import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { bookingId, status, rejectReason } = await req.json();

    if (!bookingId || !status) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Fetch the booking
    const bookings = await base44.entities.Booking.filter({ id: bookingId });
    if (!bookings.length) {
      return Response.json({ error: 'Booking not found' }, { status: 404 });
    }

    const booking = bookings[0];

    // Verify user is the cast
    const casts = await base44.entities.Cast.filter({ id: booking.cast_id });
    const cast = casts[0];

    // Update booking status
    await base44.asServiceRole.entities.Booking.update(bookingId, {
      status: status,
      notes: status === 'rejected' ? `Rejected: ${rejectReason || 'No reason provided'}` : '',
    });

    // Send notification emails
    let emailSubject = '';
    let emailBody = '';

    if (status === 'confirmed') {
      emailSubject = '【確認】ご予約が承認されました - ぽっちゃりパンダ';
      emailBody = `${booking.customer_name}様\n\nいつもご利用ありがとうございます。\n\nキャスト${cast.name}がご予約を承認いたしました！\n\n【ご予約内容】\n━━━━━━━━━━━━━━━━━━━━\nキャスト: ${cast.name}\n予約日時: ${booking.booking_date} ${booking.booking_time}\n合計金額: ¥${booking.total_price.toLocaleString()}\n\nご質問やご変更がございましたら、\nお気軽にお店までご連絡ください。\n\nぽっちゃりパンダ一同より`;
    } else if (status === 'rejected') {
      emailSubject = '【お知らせ】ご予約がキャンセルとなりました - ぽっちゃりパンダ';
      emailBody = `${booking.customer_name}様\n\nご予約いただきありがとうございました。\n\n大変申し訳ございませんが、キャスト${cast.name}の都合により\nご予約をお受けできなくなってしまいました。\n\n${rejectReason ? `理由: ${rejectReason}\n\n` : ''}\nご迷惑をおかけして申し訳ございません。\nお気軽にお店までご連絡ください。\n\nぽっちゃりパンダ一同より`;
    }

    if (emailSubject && booking.customer_email) {
      await base44.integrations.Core.SendEmail({
        to: booking.customer_email,
        subject: emailSubject,
        body: emailBody,
      });

      // Create notification for customer
      const notificationType = status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected';
      const notificationIcon = status === 'confirmed' ? 'check' : 'x';
      const notificationTitle = status === 'confirmed' ? '予約が確定しました！' : '予約がキャンセルされました';
      
      await base44.asServiceRole.functions.invoke('createNotification', {
        user_email: booking.customer_email,
        type: notificationType,
        title: notificationTitle,
        message: status === 'confirmed' 
          ? `${cast.name}との予約が確定しました。${booking.booking_date} ${booking.booking_time}にお待ちしています！`
          : `申し訳ございませんが、${cast.name}との予約がキャンセルされました。${rejectReason || ''}`,
        booking_id: bookingId,
        action_url: '/booking-success?session_id=' + booking.stripe_session_id,
        icon: notificationIcon,
      });
    }

    return Response.json({ success: true, status: status });
  } catch (error) {
    console.error('Booking status update error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});