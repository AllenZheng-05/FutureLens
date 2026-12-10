import type { Audience, CheckPostRequest, Platform } from '../types/checkPost';

// The stored value stays Public / Friends / Work; only the label follows the
// platform the post would go to, so the choices match what people see there.
const audienceLabels: Record<Platform, Record<Audience, string>> = {
  LinkedIn: { Public: 'Anyone', Friends: 'Connections', Work: 'Work' },
  Instagram: { Public: 'Public', Friends: 'Close friends', Work: 'Work' },
  Other: { Public: 'Public', Friends: 'Friends', Work: 'Work' },
};

export function audienceLabel(platform: Platform, audience: Audience): string {
  return audienceLabels[platform][audience];
}

// Platform as shown on the results: the typed name for "Other", else the enum.
export function platformLabel(request: Pick<CheckPostRequest, 'platform' | 'platformOther'>): string {
  if (request.platform !== 'Other') return request.platform;
  return request.platformOther?.trim() || 'Other';
}
