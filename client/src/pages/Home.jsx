import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="min-h-screen bg-green-50 flex flex-col items-center justify-center">
      <h1 className="text-6xl font-bold text-green-700">EcoTrack</h1>

      <p className="mt-4 text-xl text-gray-600">
        Smart Environmental Pollution Management
      </p>

      <Link
        to="/dashboard"
        className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg"
      >
        Get Started
      </Link>
    </div>
  );
}

export default Home;
