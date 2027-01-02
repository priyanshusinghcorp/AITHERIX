import { escapeHtmlServer } from './utils.js';

export function isBrevoConfigured(env) {
  return Boolean(env.BREVO_API_KEY && (env.BREVO_FROM_EMAIL || env.ADMIN_NOTIFICATION_EMAIL));
}

function isRealEmail(email) {
  const e = String(email || '').trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && !e.endsWith('.local');
}

// Format timestamps in Indian Standard Time (Asia/Kolkata, UTC+05:30).
export function formatIstTime(date = new Date()) {
  try {
    const formatted = new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
    return `${formatted} IST`;
  } catch {
    return `${date.toISOString()} (UTC)`;
  }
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
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    const errText = await response.text().catch(() => '');
    throw new Error(`Brevo email failed (${response.status}): ${errText.slice(0, 200)}`);
  }
  return response.json().catch(() => ({ ok: true }));
}

function wrapEmailLayout(title, bodyHtml) {
  return `<!doctype html>
<html>
<body style="margin:0;padding:24px 16px;background:#000000;color:#e6e9f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:520px;margin:0 auto;background:#0e1015;border:1px solid #222630;border-radius:16px;overflow:hidden;">
    <tr>
      <td style="padding:26px 28px 0;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td style="width:34px;height:34px;background:#ffffff;border:1px solid #e5e7eb;border-radius:9px;text-align:center;vertical-align:middle;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:17px;font-weight:800;color:#000000;line-height:34px;">A</td>
            <td style="padding-left:10px;vertical-align:middle;">
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;font-weight:700;letter-spacing:0.14em;color:#ffffff;line-height:1.1;">AITHERIX</div>
              <div style="font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:9px;letter-spacing:0.14em;color:#68707e;margin-top:2px;">ONE CONVERSATION</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 28px 26px;">
        <h1 style="margin:0 0 12px;font-size:20px;font-weight:600;color:#ffffff;letter-spacing:-0.02em;">${escapeHtmlServer(title)}</h1>
        ${bodyHtml}
        <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#68707e;border-top:1px solid #1d212b;padding-top:14px;">If you didn't request this, you can safely ignore this email or review your security settings.<br>&copy; ${new Date().getFullYear()} Priyanshu Singh</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendOtpEmail(env, to, code, purpose = 'login_otp') {
  const isVerify = purpose === 'verify_email';
  const subject = isVerify ? 'Verify your AITHERIX email' : `Your AITHERIX sign-in code: ${code}`;
  const title = isVerify ? 'Verify your email address' : 'Your one-time sign-in code';
  const html = wrapEmailLayout(title, `
    <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#cbd2df;">Use the code below to continue. It expires in 10 minutes and can only be used once.</p>
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:30px;letter-spacing:0.25em;font-weight:700;color:#ffffff;background:#050608;border:1px solid #2c3342;border-radius:10px;padding:16px;text-align:center;">${escapeHtmlServer(code)}</div>
  `);
  const text = `${title}\n\nYour code: ${code}\n\nIt expires in 10 minutes and can only be used once.`;
  return sendBrevoEmail(env, { to, subject, html, text });
}

export async function sendPasswordResetEmail(env, to, code, resetUrl) {
  const subject = 'Reset your AITHERIX password';
  const html = wrapEmailLayout('Reset your password', `
    <p style="margin:0 0 14px;font-size:14px;line-height:1.5;color:#cbd2df;">Enter this 6-digit code in AITHERIX to set a new password (valid for 15 minutes):</p>
    <div style="font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:28px;letter-spacing:0.24em;font-weight:700;color:#ffffff;background:#050608;border:1px solid #2c3342;border-radius:10px;padding:14px;text-align:center;margin-bottom:16px;">${escapeHtmlServer(code)}</div>
    ${resetUrl ? `<p style="margin:0;font-size:13px;color:#9aa3b2;">Or open: <a href="${escapeHtmlServer(resetUrl)}" style="color:#60a5fa;text-decoration:none;">${escapeHtmlServer(resetUrl)}</a></p>` : ''}
  `);
  const text = `Reset your AITHERIX password\n\nCode: ${code} (expires in 15 minutes)${resetUrl ? `\nLink: ${resetUrl}` : ''}`;
  return sendBrevoEmail(env, { to, subject, html, text });
}

// Sends a login confirmation email to the signed-in user in IST.
// Failures are logged silently and never block authentication.
export function notifyUserLoginSuccess(env, ctx, { eventType = 'login', user, method, userAgent }) {
  if (!isBrevoConfigured(env) || !isRealEmail(user?.email)) return;

  const isNew = eventType === 'signup';
  const whenIst = formatIstTime(new Date());
  const safeMethod = String(method || 'unknown').replace(/_/g, ' ');
  const safeName = user?.name || user?.email?.split('@')[0] || 'there';
  const safeUa = String(userAgent || 'Unknown device').slice(0, 180);

  const subject = isNew ? 'Welcome to AITHERIX — Account created' : 'New sign-in to your AITHERIX account';
  const title = isNew ? `Welcome, ${safeName}` : 'Login successful';
  const intro = isNew
    ? 'Your AITHERIX account has been created and you are now signed in.'
    : 'A new sign-in to your AITHERIX account was just completed.';

  const html = wrapEmailLayout(title, `
    <p style="margin:0 0 16px;font-size:14px;line-height:1.5;color:#cbd2df;">${escapeHtmlServer(intro)}</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#050608;border:1px solid #1d212b;border-radius:10px;font-size:13px;color:#d5dae2;">
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;width:90px;">Email</td><td style="padding:10px 14px;border-bottom:1px solid #161922;word-break:break-word;">${escapeHtmlServer(user.email)}</td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;width:90px;">Method</td><td style="padding:10px 14px;border-bottom:1px solid #161922;text-transform:capitalize;">${escapeHtmlServer(safeMethod)}</td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;">Time</td><td style="padding:10px 14px;border-bottom:1px solid #161922;">${escapeHtmlServer(whenIst)}</td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;">Device</td><td style="padding:10px 14px;word-break:break-word;">${escapeHtmlServer(safeUa)}</td></tr>
    </table>
    <p style="margin:14px 0 0;font-size:12.5px;line-height:1.5;color:#939ba8;">If this wasn't you, open <strong>Settings &rarr; Security</strong> to revoke active sessions and update your password right away.</p>
  `);
  const text = `${title}\n\n${intro}\nEmail: ${user.email}\nMethod: ${safeMethod}\nTime: ${whenIst}\nDevice: ${safeUa}\n\nIf this wasn't you, revoke your sessions under Settings > Security.`;

  const task = sendBrevoEmail(env, { to: user.email, subject, html, text }).catch(err => {
    console.error('User login email failed:', err?.message || err);
  });
  if (ctx?.waitUntil) ctx.waitUntil(task);
}

// Sends a background notification to the configured admin email on user signup or login.
// Failures are logged silently and never block authentication.
export function notifyAdminLoginEvent(env, ctx, { eventType, user, method, userAgent, oauthEmail = '' }) {
  const adminEmail = env.ADMIN_NOTIFICATION_EMAIL || env.OWNER_EMAIL;
  if (!adminEmail || !env.BREVO_API_KEY) return;

  const isNew = eventType === 'signup';
  const label = isNew ? 'New user registered' : 'User signed in';
  const whenIst = formatIstTime(new Date());
  const safeMethod = String(method || 'unknown').replace(/_/g, ' ');
  const safeName = user?.name || user?.email || 'Unknown';
  const safeEmail = user?.email || oauthEmail || 'N/A';
  const cleanOauthEmail = String(oauthEmail || '').trim().toLowerCase();
  const showOauthEmail = cleanOauthEmail && cleanOauthEmail !== String(safeEmail).trim().toLowerCase();
  const safeUa = String(userAgent || 'Unknown').slice(0, 180);

  const subject = `[AITHERIX] ${label}: ${safeEmail}`;
  const html = wrapEmailLayout(label, `
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#050608;border:1px solid #1d212b;border-radius:10px;font-size:13px;color:#d5dae2;">
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;width:90px;">Event</td><td style="padding:10px 14px;border-bottom:1px solid #161922;"><strong>${escapeHtmlServer(label)}</strong></td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;">Name</td><td style="padding:10px 14px;border-bottom:1px solid #161922;">${escapeHtmlServer(safeName)}</td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;">Email</td><td style="padding:10px 14px;border-bottom:1px solid #161922;word-break:break-word;">${escapeHtmlServer(safeEmail)}</td></tr>
      ${showOauthEmail ? `<tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;">OAuth Email</td><td style="padding:10px 14px;border-bottom:1px solid #161922;word-break:break-word;">${escapeHtmlServer(cleanOauthEmail)}</td></tr>` : ''}
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;">Method</td><td style="padding:10px 14px;border-bottom:1px solid #161922;text-transform:capitalize;">${escapeHtmlServer(safeMethod)}</td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;border-bottom:1px solid #161922;">Time</td><td style="padding:10px 14px;border-bottom:1px solid #161922;">${escapeHtmlServer(whenIst)}</td></tr>
      <tr><td style="padding:10px 14px;color:#8e97a8;">Device</td><td style="padding:10px 14px;word-break:break-word;">${escapeHtmlServer(safeUa)}</td></tr>
    </table>
  `);
  const text = `${label}\nName: ${safeName}\nEmail: ${safeEmail}${showOauthEmail ? `\nOAuth Email: ${cleanOauthEmail}` : ''}\nMethod: ${safeMethod}\nTime: ${whenIst}\nDevice: ${safeUa}`;

  const task = sendBrevoEmail(env, { to: adminEmail, subject, html, text }).catch(err => {
    console.error('Admin notification email failed:', err?.message || err);
  });
  if (ctx?.waitUntil) ctx.waitUntil(task);
}
