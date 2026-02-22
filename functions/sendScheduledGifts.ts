import { createClient } from 'npm:@base44/sdk@0.8.6';

const base44 = createClient();

Deno.serve(async (req) => {
  try {
    const now = new Date().toISOString();

    // Query for scheduled gifts that are due
    const { data: scheduledGifts, error } = await base44.asServiceRole.entities.Gift.filter({
      status: 'scheduled',
      delivery_date: { $lte: now },
    });

    if (error) {
      throw new Error(`Failed to fetch scheduled gifts: ${error.message}`);
    }

    if (!scheduledGifts || scheduledGifts.length === 0) {
      return new Response(JSON.stringify({ message: 'No scheduled gifts to send.' }), {
        headers: { 'Content-Type': 'application/json' },
        status: 200,
      });
    }

    const updates = scheduledGifts.map(gift => 
      base44.asServiceRole.entities.Gift.update(gift.id, { status: 'sent' })
    );
    
    // Here you could also add logic to create notifications for the user or cast

    await Promise.all(updates);

    return new Response(JSON.stringify({ message: `Successfully sent ${scheduledGifts.length} scheduled gift(s).` }), {
      headers: { 'Content-Type': 'application/json' },
      status: 200,
    });

  } catch (err) {
    console.error('Error in sendScheduledGifts function:', err);
    return new Response(JSON.stringify({ error: err.message }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500,
    });
  }
});