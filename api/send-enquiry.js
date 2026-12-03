const RESEND_API_KEY = process.env.RESEND_API_KEY;

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Accept');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const data = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const name = String(data.name || '').trim();
    const email = String(data.email || '').trim();
    const message = String(data.message || '').trim();
    const subjectLine = String(data.subject || '').trim() || `New Enquiry from ${name || 'Website Visitor'}`;

    if (!RESEND_API_KEY) {
      return res.status(500).json({ success: false, message: 'RESEND_API_KEY environment variable is not configured.' });
    }

    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const rows = [
      ['Name', name || 'Not provided'],
      ['Email', email],
      data.company ? ['Company', data.company] : null,
      data.phone ? ['Phone', data.phone] : null,
      data.need ? ['Service Need', data.need] : null,
      data.deadline ? ['Timeline', data.deadline] : null,
      data.budget ? ['Budget', data.budget] : null,
      data.source ? ['Discovery Source', data.source] : null,
      data.userSubject ? ['Subject', data.userSubject] : null,
      ['Message', message || 'No message provided']
    ].filter(Boolean);

    const html = `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #111;">
        <h2 style="margin-bottom: 16px;">New Buildora Tech Enquiry</h2>
        <table style="width: 100%; border-collapse: collapse;">
          ${rows.map(([k, v]) => `
            <tr>
              <td style="padding: 8px 12px; border: 1px solid #e5e7eb; font-weight: 600; width: 160px; background: #f9fafb;">${escapeHtml(k)}</td>
              <td style="padding: 8px 12px; border: 1px solid #e5e7eb; white-space: pre-wrap;">${escapeHtml(v)}</td>
            </tr>
          `).join('')}
        </table>
      </div>
    `;

    const text = `New Buildora Tech Enquiry\n\n` +
      rows.map(([k, v]) => `${k}: ${v}`).join('\n');

    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: 'Buildora Studio <onboarding@resend.dev>',
        to: ['tech.buildoraa@gmail.com'],
        reply_to: email,
        subject: subjectLine,
        text,
        html
      })
    });

    const resendJson = await resendRes.json().catch(() => ({}));
    if (!resendRes.ok) {
      return res.status(resendRes.status || 502).json({
        success: false,
        message: resendJson.message || 'Resend rejected the email request.'
      });
    }

    return res.status(200).json({ success: true, id: resendJson.id || null });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || 'Server error sending email.' });
  }
};
