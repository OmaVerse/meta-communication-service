"use client";

import { useState, useRef, useEffect } from "react";
import { Play, Pause } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAudioStore } from "@/store";

export default function AudioPlayer({
  src,
  id,
  className,
}: {
  src: string;
  id: number;
  className?: string;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const { currentlyPlaying, setCurrentlyPlaying } = useAudioStore();
  const isCurrentlyPlaying = currentlyPlaying === id;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentlyPlaying(null);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("pause", handlePause);
    audio.addEventListener("play", handlePlay);

    return () => {
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("pause", handlePause);
      audio.removeEventListener("play", handlePlay);
    };
  }, [setCurrentlyPlaying]);

  useEffect(() => {
    if (currentlyPlaying !== id && isPlaying) {
      audioRef.current?.pause();
    }
  }, [currentlyPlaying, id, isPlaying]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setCurrentlyPlaying(null);
    } else {
      setCurrentlyPlaying(id);
      audio.play();
    }
  };

  return src ? (
    <div className={className}>
      <audio ref={audioRef} src={src} preload="metadata" />
      <Button
        variant="outline"
        size="icon"
        onClick={togglePlay}
        className="rounded-full"
      >
        {isCurrentlyPlaying && isPlaying ? (
          <Pause className="h-4 w-4" />
        ) : (
          <Play className="h-4 w-4 ml-0.5" />
        )}
      </Button>
    </div>
  ) : (
    <Button variant="outline" size="icon" className="rounded-full">
      !
    </Button>
  );
}
