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

    if (approvedEmails.length === 0) {
      return Response.json({ error: '承認されていないメールアドレスです' }, { status: 403 });
    }

    // ユーザーを取得
    const users = await base44.asServiceRole.entities.User.filter({
      email: email.toLowerCase()
    });

    if (users.length === 0) {
      return Response.json({ error: 'ユーザーが見つかりません' }, { status: 404 });
    }

    const user = users[0];

    // キャストフラグをONに設定
    await base44.asServiceRole.entities.User.update(user.id, {
      is_cast: true
    });

    const approvedEmail = approvedEmails[0];
    
    // 承認済みメールに紐づいているキャストがあれば、user_idを更新
    if (approvedEmail.cast_id) {
      await base44.asServiceRole.entities.Cast.update(approvedEmail.cast_id, {
        user_id: user.id
      });
    }

    // 承認済みメールアドレスのステータスを更新
    await base44.asServiceRole.entities.ApprovedCastEmail.update(approvedEmail.id, {
      status: 'registered',
      registered_at: new Date().toISOString()
    });

    return Response.json({ 
      success: true, 
      message: 'キャスト役割を付与しました',
      user_id: user.id,
      cast_id: approvedEmail.cast_id || null
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});