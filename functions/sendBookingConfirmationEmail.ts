import { createClientFromRequest } from 'npm:@base44/sdk@0.8.6';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { bookingData } = await req.json();

    if (!bookingData) {
      return Response.json({ error: 'Missing booking data' }, { status: 400 });
    }

    const {
      castName,
      castPersonalMessage,
      planName,
      duration,
      bookingDate,
      bookingTime,
      customerEmail,
      customerName,
      totalPrice,
      originalPrice,
      discountAmount,
    } = bookingData;

    if (!customerEmail) {
      return Response.json({ error: 'No email provided' }, { status: 400 });
    }

    // Format the email content
    const emailBody = `
予約ありがとうございます！

${customerName}様

ご予約いただきました。以下の内容をご確認ください。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 予約詳細
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

会うパンダ: ${castName}
コース: ${planName} (${duration}分)
予約日時: ${bookingDate} ${bookingTime}

${castPersonalMessage ? `
パンダからのメッセージ:
"${castPersonalMessage}"
` : ''}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💳 お支払い
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

${discountAmount > 0 ? `
定価: ¥${originalPrice.toLocaleString('ja-JP')}
割引: -¥${discountAmount.toLocaleString('ja-JP')}
お支払い金額: ¥${totalPrice.toLocaleString('ja-JP')}

割引が適用されました！ ✨
` : `お支払い金額: ¥${totalPrice.toLocaleString('ja-JP')}`}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 次のステップ
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✓ ご予約リクエストを受け付けました
📞 お店から確認のご連絡をさせていただきます
🎋 予約当日は、お気軽にお越しください

ご不明な点がございましたら、お気軽にお問い合わせください。

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

ぽっちゃりパンダ一同より

このメールにお心当たりがない場合は、このメールを削除してください。
    `.trim();

    // Send email via Base44 integration
    const emailResponse = await base44.integrations.Core.SendEmail({
      to: customerEmail,
      subject: `予約確認: ${castName}に会う予約がお済みです 🎋`,
      body: emailBody,
      from_name: 'ぽっちゃりパンダ',
    });

    return Response.json({
      success: true,
      message: 'Confirmation email sent successfully',
      emailResponse,
    });
  } catch (error) {
    console.error('Email sending error:', error);
    return Response.json({
      success: false,
      error: error.message || 'Failed to send confirmation email',
    }, { status: 500 });
  }
});