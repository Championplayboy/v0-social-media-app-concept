'use client';

import { useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ImagePlus, LoaderCircle, MessageCircle } from 'lucide-react';
import { useSWRConfig } from 'swr';
import { CommunityFeed } from '@/components/community-feed';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function SocialPage() {
  const [composerOpen, setComposerOpen] = useState(false);
  const [thought, setThought] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const { mutate } = useSWRConfig();

  function resetComposer() {
    setThought('');
    setDisplayName('');
    setImage(null);
    setError(null);
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const caption = thought.trim();
    if (!caption) {
      setError('Write a thought before sharing.');
      return;
    }
    if (image && (!['image/jpeg', 'image/png', 'image/webp'].includes(image.type) || image.size > 4 * 1024 * 1024)) {
      setError('Choose a JPG, PNG, or WebP photo that is 4 MB or smaller.');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    const formData = new FormData();
    formData.set('caption', caption);
    formData.set('displayName', displayName.trim());
    if (image) formData.set('image', image);

    try {
      const response = await fetch('/api/social/posts', { method: 'POST', body: formData });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result?.post) throw new Error(result?.error ?? 'Could not publish your post.');
      await mutate((key) => typeof key === 'string' && key.startsWith('/api/social/posts?'));
      resetComposer();
      setComposerOpen(false);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Could not publish your post.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="min-h-[100dvh] bg-[#f6f7f5] text-zinc-950">
      <header className="sticky top-0 z-20 border-b border-emerald-950/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div>
            <Link href="/" className="text-sm font-bold tracking-tight text-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">Championbandwagon</Link>
            <p className="text-xs text-zinc-500">Free community</p>
          </div>
          <nav aria-label="Main navigation" className="flex items-center gap-2 text-sm">
            <span aria-current="page" className="rounded-full bg-emerald-50 px-3 py-2 font-semibold text-emerald-900">Social</span>
            <Link href="/" className="rounded-full px-3 py-2 font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700">Videos</Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-2xl px-4 pb-2 pt-8 sm:px-8 sm:pt-12" aria-labelledby="social-title">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">Open to everyone</p>
        <h1 id="social-title" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">The social page</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-600">Share a thought or a photo, and join the conversation. No membership PIN needed.</p>
        <button type="button" onClick={() => setComposerOpen(true)} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2">
          <MessageCircle className="size-4" aria-hidden="true" /> Share a thought
        </button>
      </section>

      <CommunityFeed publicSocial onCreatePost={() => setComposerOpen(true)} />

      <Dialog open={composerOpen} onOpenChange={(open) => { setComposerOpen(open); if (!open && !isSubmitting) setError(null); }}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto border-zinc-200 bg-white text-zinc-950 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold">Share with the community</DialogTitle>
            <DialogDescription className="text-sm text-zinc-600">Write a thought, or add a photo. Your post will be public on this social page.</DialogDescription>
          </DialogHeader>
          <form onSubmit={(event) => void handleSubmit(event)} className="flex flex-col gap-4">
            <div>
              <label htmlFor="social-thought" className="mb-1.5 block text-sm font-medium">Your thought</label>
              <textarea id="social-thought" value={thought} onChange={(event) => setThought(event.target.value)} maxLength={2200} rows={5} required placeholder="What would you like to share?" className="w-full resize-y rounded-xl border border-zinc-300 bg-white px-3.5 py-3 text-sm leading-6 outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
              <p className="mt-1 text-right text-xs text-zinc-500">{thought.length}/2200</p>
            </div>
            <div>
              <label htmlFor="social-display-name" className="mb-1.5 block text-sm font-medium">Display name <span className="font-normal text-zinc-500">(optional)</span></label>
              <input id="social-display-name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={40} placeholder="Your name" className="w-full rounded-xl border border-zinc-300 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-zinc-400 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15" />
            </div>
            <div>
              <label htmlFor="social-image" className="mb-1.5 block text-sm font-medium">Add a photo <span className="font-normal text-zinc-500">(optional)</span></label>
              <input ref={imageInputRef} id="social-image" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" onChange={(event) => { setImage(event.currentTarget.files?.[0] ?? null); setError(null); }} className="block w-full cursor-pointer rounded-xl border border-zinc-300 bg-white text-sm text-zinc-700 file:mr-4 file:border-0 file:bg-emerald-50 file:px-4 file:py-3 file:font-semibold file:text-emerald-900 hover:file:bg-emerald-100" aria-describedby="social-image-help" />
              <p id="social-image-help" className="mt-1 text-xs text-zinc-500">JPG, PNG, or WebP · up to 4 MB</p>
            </div>
            {image && <p className="text-xs text-zinc-600">Selected: {image.name} · {(image.size / (1024 * 1024)).toFixed(1)} MB</p>}
            {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800">{error}</p>}
            <div className="flex gap-3 pt-1">
              <Button type="button" variant="outline" onClick={() => setComposerOpen(false)} disabled={isSubmitting} className="flex-1 rounded-full">Cancel</Button>
              <Button type="submit" disabled={!thought.trim() || isSubmitting} className="flex-1 rounded-full bg-emerald-800 text-white hover:bg-emerald-900 disabled:opacity-50">
                {isSubmitting ? <><LoaderCircle className="mr-2 size-4 animate-spin" aria-hidden="true" />Sharing...</> : <><ImagePlus className="mr-2 size-4" aria-hidden="true" />Share post</>}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
