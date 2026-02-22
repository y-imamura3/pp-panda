import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Admin access required' }, { status: 403 });
    }

    const { bookingId, amount, reason } = await req.json();

    if (!bookingId) {
      return Response.json({ error: 'Booking ID required' }, { status: 400 });
    }

    // Get booking and payment info
    const booking = await base44.asServiceRole.entities.Booking.get(bookingId);
    if (!booking) {
      return Response.json({ error: 'Booking not found' }, { status: 404 });
    }

    if (!booking.stripe_payment_intent_id) {
      return Response.json({ error: 'No payment intent found' }, { status: 400 });
    }

    // Process refund on Stripe
    const refundAmount = amount ? Math.round(amount * 100) : undefined;
    const refund = await stripe.refunds.create({
      payment_intent: booking.stripe_payment_intent_id,
      amount: refundAmount,
      reason: reason || 'requested_by_customer',
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        booking_id: bookingId,
      },
    });

    // Update payment record
    const payments = await base44.asServiceRole.entities.Payment.filter({
      booking_id: bookingId,
    });

    if (payments.length > 0) {
      const isFullRefund = !amount || amount >= booking.total_price;
      await base44.asServiceRole.entities.Payment.update(payments[0].id, {
        refund_amount: amount || booking.total_price,
        refund_reason: reason,
        refund_status: isFullRefund ? 'full' : 'partial',
        stripe_refund_id: refund.id,
        status: isFullRefund ? 'refunded' : 'partially_refunded',
      });
    }

    // Update booking payment status
    const isFullRefund = !amount || amount >= booking.total_price;
    await base44.asServiceRole.entities.Booking.update(bookingId, {
      payment_status: isFullRefund ? 'refunded' : 'partially_refunded',
      notes: `${isFullRefund ? '全額' : '一部'}払い戻し処理完了: ${reason || '顧客要望'}`,
    });

    // Send refund notification email
    if (booking.customer_email) {
      await base44.integrations.Core.SendEmail({
        to: booking.customer_email,
        subject: '【確認】払い戻し処理が完了しました - ぽっちゃりパンダ',
        body: `${booking.customer_name}様\n\nいつもご利用ありがとうございます。\nご要望いただいた払い戻し処理が完了いたしました。\n\n【払い戻し内容】\n━━━━━━━━━━━━━━━━━━━━\n払い戻し金額: ¥${(amount || booking.total_price).toLocaleString()}\n理由: ${reason || '顧客要望'}\n\nお支払い方法に応じて、通常3～5営業日でご返金されます。\n\nご不明な点やご質問がございましたら、\nお気軽にお店までご連絡ください。\n\nぽっちゃりパンダ一同より`,
      });
    }

    return Response.json({ refund, success: true });
  } catch (error) {
    console.error('Refund processing error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});