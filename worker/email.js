import { escapeHtmlServer } from './utils.js';

export function isBrevoConfigured(env) {
  return Boolean(env.BREVO_API_KEY && (env.BREVO_FROM_EMAIL || env.ADMIN_NOTIFICATION_EMAIL));
}

export async function sendBrevoEmail(env, { to, subject, html, text }) {
  if (!env.BREVO_API_KEY) {
    throw new Error('Email service is not configured yet (missing BREVO_API_KEY).');
  }
  const senderEmail = env.BREVO_FROM_EMAIL || env.ADMIN_NOTIFICATION_EMAIL;
  if (!senderEmail) {
    throw new Error('Email sender address is not configured (missing BREVO_FROM_EMAIL).');
  }
  const senderName = env.BREVO_FROM_NAME || env.APP_NAME || 'AITHERIX';

  const response = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'accept': 'application/json',
      'content-type': 'application/json',
      'api-key': env.BREVO_API_KEY,
    },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email: to }],
      subject,
      htmlContent: html,
      textContent: text,
    }),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Brevo email failed (${response.status}): ${errText.slice(0, 200)}`);
  }
  return response.json().catch(() => ({ ok: true }));
}

function wrapEmailLayout(title, bodyHtml) {
  return `<!doctype html>
<html><body style="margin:0;padding:24px;background:#0a0b0f;color:#e6e9f0;font-family:Inter,system-ui,-apple-system,Segoe UI,sans-serif;">
  <div style="max-width:520px;margin:0 auto;background:#12151c;border:1px solid #262b36;border-radius:14px;padding:28px;">
    <div style="font-size:13px;font-weight:700;letter-spacing:0.14em;color:#60a5fa;margin-bottom:10px;">AITHERIX</div>
    <h1 style="margin:0 0 12px;font-size:20px;color:#ffffff;">${escapeHtmlServer(title)}</h1>
    ${bodyHtml}
    <p style="margin:24px 0 0;font-size:12px;color:#7c8596;border-top:1px solid #222630;padding-top:14px;">If you didn't request this, you can safely ignore this email.</p>
  </div>
</body></html>`;
}

export async function sendOtpEmail(env, to, code, purpose = 'login_otp') {
  const isVerify = purpose === 'verify_email';
  const subject = isVerify ? 'Verify your AITHERIX email' : `Your AITHERIX sign-in code: ${code}`;
  const title = isVerify ? 'Verify your email address' : 'Your one-time sign-in code';
  const html = wrapEmailLayout(title, `
    <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#cbd2df;">Use the code below to continue. It expires in 10 minutes and can only be used once.</p>
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;letter-spacing:0.25em;font-weight:700;color:#ffffff;background:#0a0c12;border:1px solid #2c3342;border-radius:10px;padding:16px;text-align:center;">${escapeHtmlServer(code)}</div>
  `);
  const text = `${title}\n\nYour code: ${code}\n\nIt expires in 10 minutes and can only be used once.`;
  return sendBrevoEmail(env, { to, subject, html, text });
}

export async function sendPasswordResetEmail(env, to, code, resetUrl) {
  const subject = 'Reset your AITHERIX password';
  const html = wrapEmailLayout('Reset your password', `
    <p style="margin:0 0 14px;font-size:14px;line-height:1.5;color:#cbd2df;">Enter this 6-digit code in AITHERIX to set a new password (valid for 15 minutes):</p>
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:28px;letter-spacing:0.24em;font-weight:700;color:#ffffff;background:#0a0c12;border:1px solid #2c3342;border-radius:10px;padding:14px;text-align:center;margin-bottom:16px;">${escapeHtmlServer(code)}</div>
    ${resetUrl ? `<p style="margin:0;font-size:13px;color:#9aa3b2;">Or open: <a href="${escapeHtmlServer(resetUrl)}" style="color:#60a5fa;">${escapeHtmlServer(resetUrl)}</a></p>` : ''}
  `);
  const text = `Reset your AITHERIX password\n\nCode: ${code} (expires in 15 minutes)${resetUrl ? `\nLink: ${resetUrl}` : ''}`;
  return sendBrevoEmail(env, { to, subject, html, text });
}

// Sends a background notification to the configured admin email on user signup or login.
// Failures are logged silently and never block authentication.
export function notifyAdminLoginEvent(env, ctx, { eventType, user, method, userAgent }) {
  const adminEmail = env.ADMIN_NOTIFICATION_EMAIL;
  if (!adminEmail || !env.BREVO_API_KEY) return;

  const isNew = eventType === 'signup';
  const label = isNew ? 'New user registered' : 'User signed in';
  const when = new Date().toISOString();
  const safeMethod = String(method || 'unknown');
  const safeName = user?.name || user?.email || 'Unknown';
  const safeEmail = user?.email || 'N/A';
  const safeUa = String(userAgent || 'Unknown').slice(0, 180);

  const subject = `[AITHERIX] ${label}: ${safeEmail}`;
  const html = wrapEmailLayout(label, `
    <table style="width:100%;border-collapse:collapse;font-size:13px;color:#d5dae2;">
      <tr><td style="padding:6px 0;color:#8e97a8;">Event</td><td style="padding:6px 0;"><strong>${escapeHtmlServer(label)}</strong></td></tr>
      <tr><td style="padding:6px 0;color:#8e97a8;">Name</td><td style="padding:6px 0;">${escapeHtmlServer(safeName)}</td></tr>
      <tr><td style="padding:6px 0;color:#8e97a8;">Email</td><td style="padding:6px 0;">${escapeHtmlServer(safeEmail)}</td></tr>
      <tr><td style="padding:6px 0;color:#8e97a8;">Method</td><td style="padding:6px 0;">${escapeHtmlServer(safeMethod)}</td></tr>
      <tr><td style="padding:6px 0;color:#8e97a8;">Time (UTC)</td><td style="padding:6px 0;">${escapeHtmlServer(when)}</td></tr>
      <tr><td style="padding:6px 0;color:#8e97a8;">Device</td><td style="padding:6px 0;">${escapeHtmlServer(safeUa)}</td></tr>
    </table>
  `);
  const text = `${label}\nName: ${safeName}\nEmail: ${safeEmail}\nMethod: ${safeMethod}\nTime: ${when}\nDevice: ${safeUa}`;

  const task = sendBrevoEmail(env, { to: adminEmail, subject, html, text }).catch(err => {
    console.error('Admin notification email failed:', err?.message || err);
  });
  if (ctx?.waitUntil) ctx.waitUntil(task);
}
