const crypto = require('crypto');

/**
 * Verifies Telegram WebApp initData according to:
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 */
function verifyTelegramInitData(initData, botToken) {
  if (!initData || !botToken) {
    return { valid: false, reason: 'missing_params', user: null };
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) {
    return { valid: false, reason: 'missing_hash', user: null };
  }

  const entries = [];
  for (const [key, value] of params.entries()) {
    if (key !== 'hash') {
      entries.push(`${key}=${value}`);
    }
  }
  entries.sort();
  const dataCheckString = entries.join('\n');

  const secretKey = crypto
    .createHmac('sha256', 'WebAppData')
    .update(botToken)
    .digest();

  const computedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  const valid = computedHash === hash;
  let user = null;
  if (valid && params.get('user')) {
    try {
      user = JSON.parse(params.get('user'));
    } catch {
      user = null;
    }
  }

  return {
    valid,
    reason: valid ? null : 'hash_mismatch',
    user
  };
}

module.exports = { verifyTelegramInitData };
