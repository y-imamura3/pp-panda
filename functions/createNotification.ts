import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    
    const { 
      user_email, 
      type, 
      title, 
      message, 
      booking_id, 
      action_url, 
      icon 
    } = await req.json();

    if (!user_email || !type || !title || !message) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Create notification
    const notification = await base44.asServiceRole.entities.Notification.create({
      user_email,
      type,
      title,
      message,
      booking_id,
      action_url,
      icon: icon || 'bell',
      is_read: false,
    });

    return Response.json({ success: true, notification });
  } catch (error) {
    console.error('Notification creation error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});