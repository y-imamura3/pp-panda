import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { phone } = await req.json();

    if (!phone) {
      return Response.json({ error: '電話番号が必要です' }, { status: 400 });
    }

    // 電話番号を日本の国際番号形式（+81）に正規化
    let normalizedPhone = phone.replace(/[^\d+]/g, ''); // ハイフンやスペースを削除
    
    if (normalizedPhone.startsWith('0')) {
      // 0で始まる場合は0を削除して+81を付ける
      normalizedPhone = '+81' + normalizedPhone.substring(1);
    } else if (!normalizedPhone.startsWith('+')) {
      // +がない場合は+81を付ける
      normalizedPhone = '+81' + normalizedPhone;
    }

    // 4桁の認証コード生成
    const verificationCode = Math.floor(1000 + Math.random() * 9000).toString();
    
    // 有効期限を10分後に設定
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    // ユーザー情報を更新
    await base44.auth.updateMe({
      phone: normalizedPhone,
      sms_verification_code: verificationCode,
      sms_verification_expires: expiresAt,
      phone_verified: false,
    });

    // Twilio設定チェック
    const accountSid = Deno.env.get('TWILIO_ACCOUNT_SID');
    const authToken = Deno.env.get('TWILIO_AUTH_TOKEN');
    const twilioPhone = Deno.env.get('TWILIO_PHONE_NUMBER');

    if (!accountSid || !authToken || !twilioPhone) {
      // Twilio未設定の場合はコードを返す（開発用）
      console.log('Twilio未設定。認証コード:', verificationCode);
      return Response.json({ 
        success: true, 
        message: 'SMSを送信しました',
        // 開発用：実際の運用では削除してください
        debug_code: verificationCode 
      });
    }

    // Twilio APIでSMS送信
    const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
    const twilioAuth = btoa(`${accountSid}:${authToken}`);

    const formData = new URLSearchParams();
    formData.append('To', normalizedPhone);
    formData.append('From', twilioPhone);
    formData.append('Body', `ぽっちゃりパンダの認証コード: ${verificationCode}\n10分以内に入力してください。`);

    const twilioResponse = await fetch(twilioUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${twilioAuth}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: formData.toString(),
    });

    if (!twilioResponse.ok) {
      const error = await twilioResponse.text();
      console.error('Twilio error:', error);
      return Response.json({ error: 'SMS送信に失敗しました' }, { status: 500 });
    }

    return Response.json({ 
      success: true, 
      message: 'SMSを送信しました。10分以内に認証コードを入力してください。' 
    });

  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});