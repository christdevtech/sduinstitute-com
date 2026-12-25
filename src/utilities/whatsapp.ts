export const DEFAULT_WHATSAPP_NUMBER = '+237670503099'

export const normalizeWhatsAppNumber = (value?: null | string): string => {
  const digits = (value || DEFAULT_WHATSAPP_NUMBER).replace(/\D/g, '')
  return digits || DEFAULT_WHATSAPP_NUMBER.replace(/\D/g, '')
}

export const getWhatsAppURL = ({
  message,
  number,
}: {
  message: string
  number?: null | string
}): string => `https://wa.me/${normalizeWhatsAppNumber(number)}?text=${encodeURIComponent(message)}`
