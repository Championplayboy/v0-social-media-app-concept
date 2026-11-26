import type { Metadata } from 'next';
import { SocialPage } from '@/components/social-page';

export const metadata: Metadata = {
  title: 'Free Social Page — Championbandwagon',
  description: 'Share thoughts and photos, react to posts, and join the Championbandwagon community conversation for free.',
};

export default function SocialRoute() {
  return <SocialPage />;
}
