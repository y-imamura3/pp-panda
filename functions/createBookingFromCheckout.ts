import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { sessionId } = await req.json();

    if (!sessionId) {
      return Response.json({ error: 'Session ID required' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return Response.json({ error: 'Payment not completed' }, { status: 400 });
    }

    const metadata = session.metadata;

    // Create the booking with 'pending' status (awaiting cast confirmation)
    const booking = await base44.asServiceRole.entities.Booking.create({
      cast_id: metadata.cast_id,
      booking_date: metadata.booking_date,
      booking_time: metadata.booking_time,
      plan_id: metadata.plan_id,
      customer_name: metadata.customer_name,
      customer_phone: metadata.customer_phone,
      customer_email: metadata.customer_email,
      customer_message: metadata.customer_message,
      total_price: session.amount_total / 100,
      original_price: parseFloat(metadata.original_price) || session.amount_total / 100,
      discount_amount: parseFloat(metadata.discount_amount) || 0,
      status: 'pending',
      payment_status: 'succeeded',
      stripe_session_id: sessionId,
      stripe_payment_intent_id: session.payment_intent,
    });

    // Send payment confirmation email to customer
    if (metadata.customer_email) {
      await base44.integrations.Core.SendEmail({
        to: metadata.customer_email,
        subject: '【確認】ご予約リクエストが受け付けられました - ぽっちゃりパンダ',
        body: `${metadata.customer_name}様\n\nいつもご利用ありがとうございます。\nお支払いが完了いたしました。\n\n【ご予約内容】\n━━━━━━━━━━━━━━━━━━━━\nキャスト: ${metadata.cast_name}\n予約日時: ${metadata.booking_date} ${metadata.booking_time}\nコース: ${metadata.plan_name} (${metadata.duration}分)\n合計金額: ¥${(session.amount_total / 100).toLocaleString()}\n\n【お客様情報】\nお名前: ${metadata.customer_name}\n電話番号: ${metadata.customer_phone}\n${metadata.customer_message ? `\nご要望: ${metadata.customer_message}\n` : ''}\n\n━━━━━━━━━━━━━━━━━━━━\n現在、キャストが予約をレビュー中です。\n確認次第、お客様にご連絡させていただきます。\n\nご不明な点やご質問がございましたら、\nお気軽にお店までご連絡ください。\n\nぽっちゃりパンダ一同より`
      });

      // Create notification for customer
      await base44.asServiceRole.functions.invoke('createNotification', {
        user_email: metadata.user_email,
        type: 'payment_success',
        title: '支払いが完了しました',
        message: `${metadata.cast_name}の予約リクエストが受け付けられました。キャストの確認をお待ちください。`,
        booking_id: booking.id,
        action_url: '/booking-success?session_id=' + sessionId,
        icon: 'credit-card',
      });
    }

    // Create notification for cast (booking request)
    const casts = await base44.asServiceRole.entities.Cast.filter({ id: metadata.cast_id });
    if (casts.length > 0) {
      // In production, you'd notify the cast's user account
      // For now, we'll create a notification that admins can see
      await base44.asServiceRole.functions.invoke('createNotification', {
        user_email: metadata.user_email, // Replace with cast user email when cast-user mapping exists
        type: 'booking_request',
        title: '新しい予約リクエスト',
        message: `${metadata.customer_name}様から${metadata.booking_date} ${metadata.booking_time}の予約リクエストがあります。`,
        booking_id: booking.id,
        action_url: '/booking-management',
        icon: 'calendar',
      });
    }

    return Response.json({ booking, success: true });
  } catch (error) {
    console.error('Booking creation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});