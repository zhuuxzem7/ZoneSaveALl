export interface BugReportPayload {
  targetUrl?: string;
  platform?: string;
  description?: string;
  reporterEmail?: string;
  reporterName?: string;
}

export interface BugReportDeliveryResult {
  reportId: string;
  forwardedToTelegram: boolean;
  receivedAt: string;
}

export async function processBugReportSubmission(
  payload: BugReportPayload
): Promise<BugReportDeliveryResult> {
  const targetUrl = typeof payload.targetUrl === 'string' ? payload.targetUrl.trim().slice(0, 500) : '';
  const platform =
    typeof payload.platform === 'string' && payload.platform.trim()
      ? payload.platform.trim().slice(0, 32)
      : 'umum';
  const rawDescription =
    typeof payload.description === 'string' ? payload.description.trim().slice(0, 600) : '';

  if (!rawDescription && !targetUrl) {
    throw new Error('Isi tautan media atau jelaskan kendala singkat terlebih dahulu.');
  }

  const description = rawDescription || 'Tautan media bermasalah / gagal diunduh';
  const reporterName =
    typeof payload.reporterName === 'string' ? payload.reporterName.trim().slice(0, 80) : '';
  const reporterEmail =
    typeof payload.reporterEmail === 'string' ? payload.reporterEmail.trim().slice(0, 120) : '';

  const reportId = `rep_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const receivedAt = new Date().toISOString();

  console.info(
    '[ZoneSaveALL BugReport]',
    JSON.stringify({
      reportId,
      platform,
      targetUrl: targetUrl || '-',
      description,
      reporter: reporterEmail || reporterName || 'guest',
      receivedAt,
    })
  );

  let forwardedToTelegram = false;
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();

  if (botToken && chatId) {
    const messageText = [
      `Laporan Kendala ZoneSaveALL (${reportId})`,
      `Platform: ${platform}`,
      `Tautan: ${targetUrl || '-'}`,
      `Kendala: ${description}`,
      reporterEmail || reporterName
        ? `Pelapor: ${reporterName || '-'} (${reporterEmail || '-'})`
        : 'Pelapor: Pengguna Tamu',
      `Waktu: ${receivedAt}`,
    ].join('\n');

    try {
      const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text: messageText,
          disable_web_page_preview: true,
        }),
        signal: AbortSignal.timeout(6000),
      });
      forwardedToTelegram = tgRes.ok;
    } catch {
      forwardedToTelegram = false;
    }
  }

  return {
    reportId,
    forwardedToTelegram,
    receivedAt,
  };
}
