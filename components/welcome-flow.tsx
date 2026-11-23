'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

const INTRO_IMAGES = [
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260915_021456-xyBxl2bOUYnvvgzCzbb1d7bcbCjCd0.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260920_131225-KB2JJRaXex8MAblEWWnnEUhOrC8uGx.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260919_212226-BRQ0duJgCyig0GSVxejSIm0aqYcGEV.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260924_025731-qMkDEwPn36MWb8AauyqDdR0RZI6b9z.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_btp-championship-belt-big_iGdG7ed3uK-QtwRg62bm09XzGjHn51JgUs5aMoZtq.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260926_023622-nnHtwaBLp2ZdQCU6gMk6NE5mns8sSB.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260919_230321-qLQpG7qAmd52t1vyfpRlWzzVRtVyUT.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261024_235416-K3JkFtN71FjbrHTyX46576nY5OIXTI.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260919_230552-JSDYy2vbr8T18wKahw64gwnLuAix6R.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific_magnificimg20260906061325_1l6Sfvxr4r-44GIpO99AeRQl6rypEAatVFWeGl8eV.jpeg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261101_133527-GMT5zafRRuN7SrEQwTKXI9FX2jwMtH.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261101_133541-ZqbYcgQyTiAgB7jhZHtdnJWSZeDMIc.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__these-2-together-side-by-side-watching-planet-eart__82226-yBcajiRTuNDNGwdwixIDt5XhKs2U9I.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot_20261011-203233-KWLeISCKeFFgWRUsz2HxtsdTI76LJg.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Screenshot_20261011-203226-cCIov8mpSDC7QM3EBGH8zZETz5kgc9.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261016_212159-gvj4WrPxFr804k91UmpQHZDxv6zZ5C.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__img20260427193718__54868-NiXpkZSsUNTjoCXDb4i4qhylh4SzSR.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/magnific__upload-reference__74885-6kErDWWWlBaoFLEivgdLdUHLjA9v1P.jpeg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261016_212659-7B94nE7dlKtfzBsr2zh4pvPDZmEAnU.jpg',
];

const AUDIO_URL = 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/the_floaters_-_float_on_-_j-vtg0Dnxx3zeUNkxi7uGWO2VT8lEEba.mp3';

export function WelcomeFlow() {
  const [stage, setStage] = useState<'intro' | 'payment'>('intro');
  const [imageIndex, setImageIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const finishIntro = useCallback(() => {
    setStage('payment');
    audioRef.current?.pause();
  }, []);

  useEffect(() => {
    if (stage !== 'intro') return;
    const audio = audioRef.current;
    if (audio) {
      audio.volume = 1;
      void audio.play().catch(() => undefined);
    }
    const titleTimeout = window.setTimeout(() => {
      document.getElementById('welcome-title')?.classList.add('opacity-0');
    }, 5000);
    const slideInterval = window.setInterval(() => {
      setImageIndex((current) => {
        if (current >= INTRO_IMAGES.length - 1) {
          window.clearInterval(slideInterval);
          window.setTimeout(finishIntro, 5000);
          return current;
        }
        return current + 1;
      });
    }, 5000);
    return () => {
      window.clearTimeout(titleTimeout);
      window.clearInterval(slideInterval);
    };
  }, [finishIntro, stage]);

  if (stage === 'payment') {
    return (
      <main className="fixed inset-0 z-[60] flex min-h-[100dvh] items-center justify-center overflow-y-auto bg-[#f6f4ef] px-5 py-10 text-zinc-900">
        <section className="w-full max-w-lg rounded-3xl border border-zinc-200 bg-white p-7 shadow-xl sm:p-10" aria-labelledby="payment-title">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-800">Championbandwagon</p>
          <h1 id="payment-title" className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">Unlock full platform access</h1>
          <p className="mt-3 text-zinc-600">One-time access fee</p>
          <p className="mt-1 text-5xl font-bold tracking-tight">$100.00</p>
          <div className="mt-8 rounded-2xl bg-zinc-50 p-5">
            <p className="text-sm font-medium text-zinc-500">Send payment with Cash App</p>
            <a className="mt-2 inline-flex text-2xl font-bold text-emerald-800 underline decoration-emerald-300 underline-offset-4" href="https://cash.app/$Coffeetownburough" target="_blank" rel="noreferrer">$Coffeetownburough</a>
            <p className="mt-3 text-sm leading-6 text-zinc-600">Use the Cash App link to send the one-time payment. Cash App does not send this site a verified payment confirmation, so access is not unlocked automatically. Contact the site owner after payment to arrange access.</p>
          </div>
          <p className="mt-6 text-xs leading-5 text-zinc-500">This page provides payment instructions only. Do not send payment details or account credentials through this site.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="fixed inset-0 z-[60] h-[100dvh] w-full overflow-hidden bg-black" aria-label="Championbandwagon title sequence">
      <Image src={INTRO_IMAGES[imageIndex]} alt="Championbandwagon community photo" fill priority unoptimized sizes="100vw" className="object-contain" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/55" aria-hidden="true" />
      <div id="welcome-title" className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 text-center transition-opacity duration-1000">
        <h1 className="max-w-4xl text-3xl font-black leading-tight tracking-tight text-white drop-shadow-[0_3px_20px_rgba(0,0,0,0.9)] sm:text-5xl md:text-7xl">Welcome to Championbandwagon social media</h1>
      </div>
      <button onClick={finishIntro} className="absolute right-3 top-3 z-10 rounded-full border border-white/50 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:right-5 sm:top-5" aria-label="Skip intro and view payment instructions">Skip intro</button>
      <audio ref={audioRef} src={AUDIO_URL} preload="auto" loop />
    </main>
  );
}
