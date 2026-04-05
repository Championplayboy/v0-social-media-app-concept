'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';

interface Post {
  id: string;
  storage_url: string;
  content_type: 'image' | 'video';
  uploaded_at: string;
}

export function ReelFeed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(true);
  const feedRef = useRef<HTMLDivElement>(null);
  const touchStartY = useRef(0);

  useEffect(() => {
    fetchPosts(0);
  }, []);

  const fetchPosts = async (offset: number) => {
    try {
      setLoading(true);
      const response = await fetch(`/api/posts?offset=${offset}&limit=20`);
      const data = await response.json();
      
      if (offset === 0) {
        setPosts(data.posts);
      } else {
        setPosts((prev) => [...prev, ...data.posts]);
      }
      
      setHasMore(data.hasMore);
    } catch (error) {
      console.error('Failed to fetch posts:', error);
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
      <div className="relative h-full w-full">
        {currentPost.content_type === 'image' ? (
          <Image
            src={currentPost.storage_url}
            alt="Reel"
            fill
            className="object-cover"
            priority
          />
        ) : (
          <video
            src={currentPost.storage_url}
            className="h-full w-full object-cover"
            autoPlay
            loop
            muted
          />
        )}
      </div>

      {/* Navigation indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex gap-2">
        {posts.map((_, index) => (
          <div
            key={index}
            className={`h-1 rounded-full transition-all ${
              index === currentIndex ? 'w-8 bg-white' : 'w-1 bg-gray-500'
            }`}
          />
        ))}
      </div>

      {/* Swipe hint */}
      {currentIndex === 0 && (
        <div className="absolute bottom-20 right-4 text-white text-sm opacity-70 animate-bounce">
          <p>Swipe up to view more</p>
        </div>
      )}
    </div>
  );
}
