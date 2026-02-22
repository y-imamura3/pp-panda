import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { email } = await req.json();

    if (!email) {
      return Response.json({ error: 'メールアドレスが必要です' }, { status: 400 });
    }

    // 承認済みメールアドレスを確認
    const approvedEmails = await base44.asServiceRole.entities.ApprovedCastEmail.filter({
      email: email.toLowerCase(),
      status: 'pending'
    });

    if (approvedEmails.length > 0) {
      return Response.json({ approved: true, email });
    } else {
      return Response.json({ approved: false, email });
    }
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});