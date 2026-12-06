import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWhatsAppSendUrl,
  extractWhatsAppDigits,
  formatWhatsAppPayload,
  MAX_WHATSAPP_MESSAGE_LENGTH,
  validateWhatsAppMessage,
} from './whatsappMessage';

test('validateWhatsAppMessage rejects blank and overly long messages and accepts valid input', () => {
  assert.equal(validateWhatsAppMessage({ message: '   ' }).valid, false);
  assert.equal(
    validateWhatsAppMessage({
      message: 'a'.repeat(MAX_WHATSAPP_MESSAGE_LENGTH + 1),
    }).valid,
    false
  );

  const ok = validateWhatsAppMessage({
    senderName: '  Rohan ',
    message: '  Hey Shuvam, loved your ASTRA-X rover build!  ',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.trimmedName, 'Rohan');
  assert.equal(ok.trimmedMessage, 'Hey Shuvam, loved your ASTRA-X rover build!');
});

test('buildWhatsAppSendUrl constructs properly encoded https://wa.me URL with Shuvam number', () => {
  assert.equal(
    extractWhatsAppDigits('https://wa.me/918513859870'),
    '918513859870'
  );

  const url = buildWhatsAppSendUrl({
    whatsappUrlOrPhone: 'https://wa.me/918513859870',
    senderName: 'Ananya',
    message: 'Let us collaborate on an IoT project!',
  });

  assert.ok(url);
  assert.ok(url.startsWith('https://wa.me/918513859870?text='));

  const decoded = decodeURIComponent(url.split('?text=')[1] ?? '');
  assert.equal(
    decoded,
    "Hi Shuvam, I'm Ananya:\n\nLet us collaborate on an IoT project!"
  );

  // Without sender name, sends message directly
  const directUrl = buildWhatsAppSendUrl({
    whatsappUrlOrPhone: 'https://wa.me/918513859870',
    message: 'Hello from your portfolio!',
  });
  assert.ok(directUrl);
  assert.equal(
    decodeURIComponent(directUrl.split('?text=')[1] ?? ''),
    'Hello from your portfolio!'
  );
  assert.equal(formatWhatsAppPayload({ message: '   ' }), '');
});
