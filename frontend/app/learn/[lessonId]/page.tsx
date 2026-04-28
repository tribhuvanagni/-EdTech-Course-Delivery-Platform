"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";

export default function LessonPlayerPage() {
  const params = useParams();
  const router = useRouter();
  const [lesson, setLesson] = useState<any>(null);
  const [progress, setProgress] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressInterval = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          router.push("/login");
          return;
        }

        // Ideally we'd have a GET /lessons/:id, using a mock for now
        // In a real app we'd fetch the specific lesson details here.
        setLesson({ id: params.lessonId, title: "Lesson Name", videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4" });
        
        const progRes = await fetchApi(`/progress/${params.lessonId}`);
        setProgress(progRes.data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [params.lessonId, router]);

  useEffect(() => {
    if (videoRef.current && progress?.watchedSeconds) {
      videoRef.current.currentTime = progress.watchedSeconds;
    }
  }, [lesson, progress]);

  const handlePlay = () => {
    progressInterval.current = setInterval(async () => {
      if (videoRef.current) {
        const currentTime = videoRef.current.currentTime;
        try {
          await fetchApi(`/progress/${params.lessonId}`, {
            method: "PUT",
            body: JSON.stringify({ watchedSeconds: Math.floor(currentTime), isCompleted: false }),
          });
        } catch (e) {}
      }
    }, 10000); // sync every 10 seconds
  };

  const handlePause = () => {
    if (progressInterval.current) {
      clearInterval(progressInterval.current);
    }
  };

  const handleEnded = async () => {
    handlePause();
    if (videoRef.current) {
      try {
        await fetchApi(`/progress/${params.lessonId}`, {
          method: "PUT",
          body: JSON.stringify({ watchedSeconds: Math.floor(videoRef.current.currentTime), isCompleted: true }),
        });
      } catch (e) {}
    }
  };

  if (loading) return <div className="p-10 text-center">Loading player...</div>;
  if (!lesson) return <div className="p-10 text-center">Lesson not found or unauthorized.</div>;

  return (
    <div className="bg-gray-900 min-h-screen text-white pt-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-4">
          <button onClick={() => router.back()} className="text-sm text-gray-400 hover:text-white">
            &larr; Back to Course
          </button>
        </div>
        <h1 className="text-2xl font-bold mb-6">{lesson.title}</h1>
        <div className="aspect-w-16 aspect-h-9 bg-black rounded-lg overflow-hidden shadow-xl">
          {lesson.videoUrl ? (
            <video
              ref={videoRef}
              controls
              className="w-full h-full object-contain"
              src={lesson.videoUrl}
              onPlay={handlePlay}
              onPause={handlePause}
              onEnded={handleEnded}
            />
          ) : (
            <div className="flex items-center justify-center h-full w-full text-gray-500">
              Video not available. Please enroll.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
