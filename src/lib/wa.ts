/** Builds a pre-filled WhatsApp link. The text is always URL-encoded, never interpreted. */
export function waLink(text: string, number = ''): string {
  const recipient = /^\d+$/.test(number) ? number : '';
  return `https://wa.me/${recipient}?text=${encodeURIComponent(text)}`;
}
