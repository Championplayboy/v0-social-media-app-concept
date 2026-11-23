'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';

const INTRO_IMAGES = [
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260524_080400-YZFSb6FmTTtIPdMSOW30bImTR7ZEM8.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_a2e92cf4-bba5-4fa0-b4ed-09deb7b1a1fb-UxhcPyQYwiRqyzdxxHXqeDEWNGpkcD.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_0fbf0777-4502-4424-b5ac-d411f6322756-mJzHi0PvwPwJ9tL38rnduUFI6K797q.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik__the-style-is-candid-image-photography-with-natural__96786_1744364354-G3zkjeElbkaS4QfKvh1YRabGhqKYAR.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_dd9183b3-d55f-415d-9dd2-f53dd723eec4-WEz1U5NBanCpP0Qn800Sjd2xfai6Hm.webp',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_d6d4aa8f-e37f-4a5b-b96d-60d850748d71-qcL2BNrrIVtP91LkG90gr2Dn0V0720.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_bfp__by_jermaineraines_dmpwzw6-fullview-K1JKwUlLL71DmsbSEpnPFCNNRmiZMz.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/aeef4e2f683afe3459f799a91e8574f9-7GS68M5rBc9f0zqkSZXVqV4r8fZU3e.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik__the-style-is-candid-image-photography-with-natural__96785_1744364353-vBe6qWrG51qcasAfLLWEeBin8SAHTT.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_jermaine__by_jermaineraines_dmi6o08-375w-YBrwr5alNnu6G8cHDiwJwNV1Lu5wtf.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/tribalcheif_body__by_jermaineraines_dmmqg0o-375w-HcaoWRgIpKen8uT7sL4YzNVny0Ccsr.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260922_014956-cffJ8nbwiHVookBZWXgvVLXdahlUIe.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/HE1tRkjbQAAgkx5-95jRq6Q9XTP29wdB1m5jBHHXSbiBqf.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20261102_001318-hr6GNl5ZUf39ctORHgyUb6TsaQKWRW.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GPtZ0x2acAAY1cE-24TVC85F5EAT3mYtSW7onzcNU06Ybz.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260924_031604-81Pc1vHsCYs8weJGCrr7nrwctSZdFE.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/untitled_by_girlspark_dk0iphh-414w-m3YQnC0SXgnFKFfFU12rOEeeI9mbUA.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/dk1go9s-25c85078-8ed9-42b5-8073-ea3718c985b6%20%281%29-E9NGkUTuHPOlGMAWjDXrAIkTPyoDbM.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/unifiedchampion-of-bigo-tangolive-bfp-champion-v0-mcldn0j9hf7f1%20%284%29-EtvfTBI7GDjThC7vWugIBs4GwHdxeC.png',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260915_193949-CoPVcBzxcMkCmVekDXoEimlvXth2fo.jpg',
  'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260825_020848-CViM9sjnfNkCMNtlkoEaC3DXpQSV0o.jpg',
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
      <button onClick={finishIntro} className="absolute left-3 top-3 z-10 rounded-full border border-white/50 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-black/75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white sm:left-5 sm:top-5" aria-label="Skip intro and view payment instructions">Skip intro</button>
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-center px-4 pb-4 text-xs text-white/80" aria-live="polite">{imageIndex + 1} / {INTRO_IMAGES.length}</div>
      <audio ref={audioRef} src={AUDIO_URL} preload="auto" loop />
    </main>
  );
}
