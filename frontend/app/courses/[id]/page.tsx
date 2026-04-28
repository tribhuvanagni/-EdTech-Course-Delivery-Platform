"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";

export default function CourseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [course, setCourse] = useState<any>(null);
  const [lessons, setLessons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);

  useEffect(() => {
    const loadCourse = async () => {
      try {
        const res = await fetchApi(`/courses/${params.id}`);
        setCourse(res.data);
        
        // Load lessons (this might return limited data if not enrolled)
        try {
          const lessonRes = await fetchApi(`/lessons/course/${params.id}`);
          setLessons(lessonRes.data);
        } catch (e) {
          // Might be unauthorized if not logged in, ignore for public view
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadCourse();
  }, [params.id]);

  const handleEnroll = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/login");
      return;
    }
    setEnrolling(true);
    try {
      const res = await fetchApi(`/payments/checkout`, {
        method: "POST",
        body: JSON.stringify({ courseId: parseInt(params.id as string), amount: parseFloat(course.price) }),
      });
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (e: any) {
      alert("Error: " + e.message);
    } finally {
      setEnrolling(false);
    }
  };

  if (loading) return <div className="p-10 text-center">Loading course details...</div>;
  if (!course) return <div className="p-10 text-center">Course not found.</div>;

  return (
    <div className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="lg:grid lg:grid-cols-2 lg:gap-x-8 xl:gap-x-12">
          {/* Details */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{course.title}</h1>
            <div className="mt-4">
              <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-sm font-medium text-blue-700 ring-1 ring-inset ring-blue-700/10">
                {course.category}
              </span>
            </div>
            <p className="mt-6 text-base text-gray-500 whitespace-pre-line">{course.description}</p>
            <div className="mt-10">
              <h2 className="text-lg font-medium text-gray-900 mb-4">Course Curriculum</h2>
              <ul className="divide-y divide-gray-200 border-t border-b border-gray-200">
                {lessons.length > 0 ? lessons.map((lesson, idx) => (
                  <li key={lesson.id} className="py-4 flex items-center justify-between">
                    <div className="flex items-center">
                      <span className="text-gray-400 mr-4 font-mono text-sm">{idx + 1}.</span>
                      <span className="text-sm font-medium text-gray-900">{lesson.title}</span>
                    </div>
                    {lesson.isFree && (
                      <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        Preview
                      </span>
                    )}
                  </li>
                )) : (
                  <li className="py-4 text-sm text-gray-500">Sign in to view curriculum details.</li>
                )}
              </ul>
            </div>
          </div>

          {/* Checkout Card */}
          <div className="mt-10 lg:mt-0">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-6 shadow-sm">
              {course.thumbnailUrl ? (
                <img src={course.thumbnailUrl} alt={course.title} className="w-full rounded-md mb-6 object-cover h-64" />
              ) : (
                <div className="w-full rounded-md mb-6 h-64 bg-gray-200 flex items-center justify-center text-gray-400">No Image</div>
              )}
              
              <div className="flex items-center justify-between mb-6">
                <span className="text-3xl font-bold text-gray-900">${course.price}</span>
              </div>
              
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="w-full bg-blue-600 border border-transparent rounded-md shadow-sm py-3 px-4 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {enrolling ? "Processing..." : "Enroll Now"}
              </button>
              
              <p className="mt-4 text-sm text-gray-500 text-center">30-day money-back guarantee.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
