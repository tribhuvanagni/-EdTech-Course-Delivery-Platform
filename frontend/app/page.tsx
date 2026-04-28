import Link from "next/link";

export default function Home() {
  return (
    <div className="bg-white">
      <div className="relative isolate px-6 pt-14 lg:px-8">
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80" aria-hidden="true">
          <div className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-[#ff80b5] to-[#9089fc] opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]" style={{ clipPath: "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)" }}></div>
        </div>
        <div className="mx-auto max-w-2xl py-32 sm:py-48 lg:py-56">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
              Master the Future with LearnFlow
            </h1>
            <p className="mt-6 text-lg leading-8 text-gray-600">
              Join thousands of students learning from world-class instructors. Upskill your career with interactive video lessons, quizzes, and live progress tracking.
            </p>
            <div className="mt-10 flex items-center justify-center gap-x-6 relative z-10">
              <Link href="/courses" className="rounded-md bg-blue-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
                Browse Courses
              </Link>
              <Link href="/register" className="text-sm font-semibold leading-6 text-gray-900">
                Join Now <span aria-hidden="true">→</span>
              </Link>
              <Link href="/login" className="text-sm font-semibold leading-6 text-gray-500 hover:text-gray-900">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
