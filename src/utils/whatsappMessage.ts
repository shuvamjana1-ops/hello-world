/**
 * Pure WhatsApp direct-message formatting, validation, and URL generation helpers.
 */

export const MAX_WHATSAPP_MESSAGE_LENGTH = 600;
export const MAX_SENDER_NAME_LENGTH = 60;

export interface WhatsAppMessageInput {
  senderName?: string;
  message: string;
}

export interface WhatsAppValidationResult {
  valid: boolean;
  error?: string;
  trimmedMessage: string;
  trimmedName: string;
}

/**
 * Strips unsafe control characters while preserving normal newlines and spaces.
 */
function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
}

/**
 * Validates user-entered WhatsApp message details before generating the wa.me link.
 */
export function validateWhatsAppMessage({
  senderName = '',
  message,
}: WhatsAppMessageInput): WhatsAppValidationResult {
  const trimmedName = stripControlChars(senderName)
    .trim()
    .slice(0, MAX_SENDER_NAME_LENGTH);
  const trimmedMessage = stripControlChars(message).trim();

  if (!trimmedMessage) {
    return {
      valid: false,
      error: 'Type a message first to send on WhatsApp.',
      trimmedMessage,
      trimmedName,
    };
  }

  if (trimmedMessage.length > MAX_WHATSAPP_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Keep your message under ${MAX_WHATSAPP_MESSAGE_LENGTH} characters.`,
      trimmedMessage,
      trimmedName,
    };
  }

  return {
    valid: true,
    trimmedMessage,
    trimmedName,
  };
}

/**
 * Formats the final text payload prefilled in WhatsApp.
 */
export function formatWhatsAppPayload(input: WhatsAppMessageInput): string {
  const { trimmedName, trimmedMessage } = validateWhatsAppMessage(input);
  if (!trimmedMessage) return '';
  if (trimmedName) {
    return `Hi Shuvam, I'm ${trimmedName}:\n\n${trimmedMessage}`;
  }
  return trimmedMessage;
}

/**
 * Extracts normalized international digits from a wa.me URL or phone string.
 */
export function extractWhatsAppDigits(whatsappUrlOrPhone: string): string {
  return whatsappUrlOrPhone.replace(/\D/g, '');
}

/**
 * Builds a safe https://wa.me/<digits>?text=... URL for direct WhatsApp messaging.
 */
export function buildWhatsAppSendUrl(params: {
  whatsappUrlOrPhone: string;
  senderName?: string;
  message: string;
}): string | null {
  const digits = extractWhatsAppDigits(params.whatsappUrlOrPhone);
  if (digits.length < 10) return null;

  const check = validateWhatsAppMessage({
    senderName: params.senderName,
    message: params.message,
  });
  if (!check.valid) return null;

  const payload = formatWhatsAppPayload({
    senderName: check.trimmedName,
    message: check.trimmedMessage,
  });

  return `https://wa.me/${digits}?text=${encodeURIComponent(payload)}`;
}
