import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';
import Stripe from 'npm:stripe@16.11.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const url = new URL(req.url);
    const sessionId = url.searchParams.get('session_id');

    if (!sessionId) {
      return Response.json({ error: 'No session ID' }, { status: 400 });
    }

    // Retrieve checkout session
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status !== 'paid') {
      return Response.json({ error: 'Payment not completed' }, { status: 400 });
    }

    const userEmail = session.metadata.user_email;
    const points = parseInt(session.metadata.points, 10);

    // Get or create PPPoint record
    const existing = await base44.asServiceRole.entities.PPPoint.filter({ user_email: userEmail });
    const ppPoint = existing[0];

    if (ppPoint) {
      // Update existing
      await base44.asServiceRole.entities.PPPoint.update(ppPoint.id, {
        balance: ppPoint.balance + points,
        total_charged: (ppPoint.total_charged || 0) + points,
      });
    } else {
      // Create new
      await base44.asServiceRole.entities.PPPoint.create({
        user_email: userEmail,
        balance: points,
        total_charged: points,
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    console.error('Complete charge error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});