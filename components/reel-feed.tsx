'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

interface Post {
  id: string;
  storage_url: string;
  content_type: 'image' | 'video';
  uploaded_at: string;
}

// Default sample content - 78 images from the Championbandwagon
const SAMPLE_POSTS: Post[] = [
  { id: '1', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231607-jHzJb8C8SppjkHwgvjNOdfni6CstTy.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '2', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_232314-OVYOMjLsB4uSoScsvsXInANALTg3gR.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '3', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_232214-tsK3DammC586pJ1Fyfou39SyCTDh8p.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '4', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_114038-NFROhmIspyRrb2nikgQmmOER6LWAfz.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '5', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_220328-fvR5jw3Rr0Wk4z9XFJBECtTe2IBE7r.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '6', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_220411-rPtF7p79cVqYFdsyyn7Xb12cAynHHG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '7', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_181034-U2V7HFPZOmcPI1g2htC1V8Nzg0w6NH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '8', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_181303-I40I8ANbC3dJtP3aV5it9bAVYfIwuV.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '9', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_154237-0dQBhRAxueY8DUJ6C3ohYchq89NSFt.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '10', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_113814-QzUxEBYsDe1IEcEhIqrLbw6YwUyPOs.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '11', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_092914-jDZTBWveGXwvNxGDI7gzOjqqYbQfsM.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '12', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231524-BQ5R0p1uvMismPkM7TITryfdfQIh1G.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '13', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_092855-PxBD6Yy1Bi4vCWrXxES21Cwz9yWACv.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '14', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_113941-G36q0vqKMonXGhrewJFX3g48BKc1LE.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '15', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231954-9oKj9l6NAvzYBuXexvob2tb7q3Abw4.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '16', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_154319-fgU2hRnk9A6HgS2wssfyIbt1k1FWqg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '17', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_181428-CLLZAdPpiHKR4Wj7ZO2Zpo7RT3RLOq.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '18', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_231721-8Ioi2GoqK8fMg41c6zyqO52XdJeAAB.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '19', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260405_162713-VeKrNkeygiWtbNtVOyIfGyONHNtdTr.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '20', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260318_011317-lKZIKzkEKE6cQrSwo7YAPsXWroVl5C.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '21', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_120634-jEEUngrDTrwrU6IfGexQsKhpXpam33.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '22', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260318_011306-QTLYjLvD13GEUGSVSNs4ZH2EgidS12.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '23', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260327_151114-JaHjc5jk2wOU5O78QCy1NpIl604DWt.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '24', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260327_151438-VP7mTAlHJLNfnukb066ux6k5I12WWG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '25', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/51LuYMkf2UkrmyTt-eyg1tWV8HugYK2KjtQHrIB1D8qhPVQ.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '26', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/k26PIQl_9LOb6Tgt%20%281%29-IFSyIcmQIBnHwD3kbkKmXAcHuFfqY0.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '27', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GcHxMqHXcAA0Mhh-k1mGiivtVULgx2bSBWB2kUhV8VcJvV.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '28', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_120604-6RQtMfg8LUoi5MbPtE2E4Qao6E5hfY.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '29', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_200501-PPee4R4eZe3EuEfUbyavHPK71ERxNT.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '30', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/muLoIHWeA_aexAPV-oy3uFGXmsgy9plZKcrFETiVoO8rsAH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '31', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260318_011157-7xtmMZQVirkkeZFpHdHcBPHWMR5oIh.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '32', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_025351-Uk57MtpgSejTe0eDLZRNhj2pvjxk61.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '33', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_025249-P5CQWHs4mOqBEn0iQ5B7jsb4JlU3Df.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '34', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/GcHxMqGXsAEGy9t-ZgYFFa61cMFXPfkEHDUQYW1uKu6BUg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '35', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_200521-sTiidVhyHUXP0QGKRvFxNga8B7FUIB.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '36', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_025320-Xx4tnjrR17iejOInTuLQLVNSM58n2E.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '37', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260403_120332-g5iZugjxsSzRDjnbcCWnCH2obFr7Lj.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '38', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/9444717_29092262_by_xdaface_dhfvik3-414w-xVSQulAeNAUHGTDMxXxhrJqWkkmCI2.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '39', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_142341-oQiMaopXqs2nviqTmFQMPbns6ZGZQG.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '40', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031040-sj4QqsNEMcDnjIWHZScHlE15jCrzOo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '41', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik_her-topless-no-shirt-or-bra-naked-online-onlyfans-playing-inside-her-pussy._0001%20%282%29-Co9j0Gm9ugtYSYOMUjONicyM7qYii4.jpeg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '42', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031234-typhBMiJs8NM9BZUmHXBzGXHCokKQF.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '43', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031530-JuIuOMiJ4w2BWV931gcMYY2myMKmo4.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '44', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030726-lCGd0J89CpodDvBUKQbWjwINeDN4Sl.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '45', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_031623-uJBxq5V9EalcZqmUAHChUCDnbruhlv.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '46', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_000422-iLxpQO8mQ9NDylN3lBqeh3aVzhBdhw.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '47', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030856-19rLnSGPNaBPjh0Rq8D0UaDbTGqPKs.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '48', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_205541-gOJ6MatIH4cZWfLdSKT1CLfdZPGIQW.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '49', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030838-y0cduVzsKeNG9W9UefAqZ01j9CuGeq.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '50', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik_her-topless-no-bra-wearing-green-thongs-smiling-by-the-door-at-this-light-skin-black-and-native-man-in-these-pictures._0001%20%281%29-vO0rYQx1HFqd7lpPhF4EddJs38CyLD.jpeg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '51', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_205753-wiRd7XnUpsR37xrgbVp17gvRrP5w0s.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '52', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_000133-xmgPpi5HwxPChol6owgEle3EYcYjaP.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '53', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_230910-LF3Ia6jZV55vJc7qpdEWZ2REVthR4Q.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '54', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260407_160241-Z0yJw32250NsKq5Ea05HlWYwYTkive.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '55', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260404_011734-OiQX2AnVBwIHWhh9yhZBFAYutzTlpN.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '56', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/freepik_her-topless-no-shirt-or-bra-naked-online-onlyfans-playing-inside-her-pussy._0001%20%281%29-WKXo77Z5YfYePepXQPIHaXRDCvYQLT.jpeg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '57', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260402_230959-ekyDRe7IsV2s9yHTWEyb598DG8PJnk.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '58', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260408_030513-RTJBk28pP1eG5f0mGu7yrpQqbVQTXO.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '59', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235533-O13visxIkYkpOPKJ5EmG1ZEB1q8jAm.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '60', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_170832-45MdtYv0YSIYBbO4mjY6pHx4NESx2o.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '61', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_200536-NCCiZUJEzzSTf0Nzcni4Sx8eUZ91xi.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '62', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_223218-cekMEvwFL2mxJbVjqsMCczBBcnxmK4.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '63', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_223218-zj08UJ5XlUU8urvb5IvjXVXYg4BG7Z.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '64', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_184848-FbAxRaAeMEZ9NFhjKk2cLgTreFeSUN.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '65', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_202337-wKuOYlmVu8aEq3ZFDMBzbLWdhIYqyo.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '66', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_001355-x7Tyd5FUHCxkKVfiJkmK1mTlAXpZRM.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '67', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_001252-Ywt0RqQGTzw1O1vUHn7PL9810PQg6j.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '68', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_184925-CZYtdxgD9CQn9kKfPOL3hjTtGXnLRi.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '69', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_150314-WnRbZLoCsl3DzjeBeCbMPzmlH5qch5.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '70', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260429_222922-aV8qspGd2cttB85v5lJ3Uj9AxkRci9.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '71', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235335-AmA5yz3h9e52dNu5VVHCtakNJ7AtOQ.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '72', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260503_235930-w4dEj6l2Wpi4bfzav8FLg1VkfBT3rF.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '73', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260501_201011-niYOvepTTg5IoL92q6O0IwL2YF3wUg.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '74', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_170858-d081pRW3HPWGxrJAuJqqEUXtUXDgub.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '75', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_170944-eV9nwmBIL9jlhAPWSOxV77eoK6NzlH.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '76', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260430_192731-B8ISlokqDUFka0lz56YR2zj9Vhum3b.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '77', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_171122-xgqCOxU6KG9hjkTruSEtVZyo9quN1v.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
  { id: '78', storage_url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/IMG_20260427_171041-Pr5Cc6Waas9E1HWPiRWSqZc46NBk2e.jpg', content_type: 'image', uploaded_at: new Date().toISOString() },
];

export function ReelFeed() {
  const [posts, setPosts] = useState<Post[]>(SAMPLE_POSTS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);

  useEffect(() => {
    // Try to fetch from API, but fallback to sample posts on error
    fetchPosts(0);
  }, []);

  const fetchPosts = async (offset: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/posts?offset=${offset}&limit=20`);
      const data = await response.json();
      
      // Check if we got valid data
      if (data.posts && Array.isArray(data.posts) && data.posts.length > 0) {
        if (offset === 0) {
          setPosts([...SAMPLE_POSTS, ...data.posts]);
        } else {
          setPosts((prev) => [...prev, ...data.posts]);
        }
        setHasMore(data.hasMore);
      }
    } catch (error) {
      console.error('Failed to fetch posts, using sample content:', error);
      // Keep using sample posts on error
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = (direction: 'up' | 'down') => {
    if (direction === 'up' && currentIndex < posts.length - 1) {
      setCurrentIndex(currentIndex + 1);
      
      // Load more posts when near the end
      if (currentIndex === posts.length - 5 && hasMore) {
        fetchPosts(posts.length);
      }
    } else if (direction === 'down' && currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;

    if (Math.abs(diff) > 50) {
      if (diff > 0) {
        handleSwipe('up');
      } else {
        handleSwipe('down');
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      handleSwipe('down');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      handleSwipe('up');
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, posts.length]);

  if (loading && posts.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black">
        <div className="text-white text-center">
          <p className="mb-4">Loading reels...</p>
          <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
        </div>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-black">
        <div className="text-white text-center">
          <p className="text-xl">No reels yet. Be the first to upload!</p>
        </div>
      </div>
    );
  }

  const currentPost = posts[currentIndex];

  return (
    <div
      ref={feedRef}
      className="h-screen w-full overflow-hidden bg-black relative"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="relative h-full w-full flex items-center justify-center bg-black">
        {currentPost.content_type === 'image' ? (
          <Image
            src={currentPost.storage_url}
            alt="Reel content"
            fill
            className="object-contain"
            priority
            unoptimized
          />
        ) : (
          <video
            src={currentPost.storage_url}
            className="h-full w-full object-contain"
            autoPlay
            loop
            muted
            playsInline
          />
        )}
      </div>

      {/* Counter */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 bg-black/50 px-4 py-2 rounded-full">
        <span className="text-white text-sm font-medium">{currentIndex + 1} / {posts.length}</span>
      </div>

      {/* Swipe hint */}
      {currentIndex === 0 && (
        <div className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-white text-sm opacity-70 animate-bounce">
          <svg className="w-6 h-6 mx-auto mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
          </svg>
          <p>Swipe up to view more</p>
        </div>
      )}
    </div>
  );
}
