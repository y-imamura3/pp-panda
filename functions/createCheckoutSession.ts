import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@17.0.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { price, originalPrice, discountAmount, discounts, castName, castId, castPersonalMessage, planName, duration, bookingDate, bookingTime, customerEmail, customerName, customerPhone, customerMessage } = await req.json();

    if (!price || !castName || !planName) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      customer_email: customerEmail || user.email,
      line_items: [
        {
          price_data: {
            currency: 'jpy',
            product_data: {
              name: `${castName} - ${planName}`,
              description: `${duration}分のコース\n予約日時: ${bookingDate} ${bookingTime}`,
              metadata: {
                cast_name: castName,
                plan_name: planName,
              },
            },
            unit_amount: Math.round(price),
          },
          quantity: 1,
        },
      ],
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        customer_name: customerName,
        customer_phone: customerPhone,
        customer_email: customerEmail || user.email,
        customer_message: customerMessage || '',
        booking_date: bookingDate,
        booking_time: bookingTime,
        cast_id: castId,
        cast_name: castName,
        cast_personal_message: castPersonalMessage || '',
        plan_name: planName,
        duration: duration,
        original_price: originalPrice || price,
        discount_amount: discountAmount || 0,
        discounts: JSON.stringify(discounts || []),
        user_email: user.email,
      },
      success_url: `${req.headers.get('origin')}/booking-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.headers.get('origin')}/booking?step=4`,
    });

    return Response.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Checkout session creation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});