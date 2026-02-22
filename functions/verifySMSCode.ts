import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { code } = await req.json();

    if (!code) {
      return Response.json({ error: '認証コードが必要です' }, { status: 400 });
    }

    // ユーザー情報から認証コードと有効期限を確認
    if (!user.sms_verification_code) {
      return Response.json({ error: '認証コードが送信されていません' }, { status: 400 });
    }

    // 有効期限チェック
    const expiresAt = new Date(user.sms_verification_expires);
    if (expiresAt < new Date()) {
      return Response.json({ error: '認証コードの有効期限が切れています' }, { status: 400 });
    }

    // コード照合
    if (user.sms_verification_code !== code) {
      return Response.json({ error: '認証コードが正しくありません' }, { status: 400 });
    }

    // 認証成功 - フラグを更新
    await base44.auth.updateMe({
      phone_verified: true,
      sms_verification_code: null,
      sms_verification_expires: null,
    });

    return Response.json({ 
      success: true, 
      message: '電話番号の認証が完了しました' 
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});