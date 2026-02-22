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

    // ユーザーの役割を更新（既存の役割に "cast" を追加）
    let roles = user.role ? (Array.isArray(user.role) ? user.role : [user.role]) : [];
    if (!roles.includes('cast')) {
      roles.push('cast');
    }

    await base44.asServiceRole.entities.User.update(user.id, {
      role: roles.length === 1 ? roles[0] : roles
    });

    // 承認済みメールアドレスのステータスを更新
    await base44.asServiceRole.entities.ApprovedCastEmail.update(approvedEmails[0].id, {
      status: 'registered',
      registered_at: new Date().toISOString()
    });

    return Response.json({ 
      success: true, 
      message: 'キャスト役割を付与しました',
      user_id: user.id 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});