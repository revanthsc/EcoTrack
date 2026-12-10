import { Link } from "react-router-dom";

function Dashboard() {
  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <h1 className="text-4xl font-bold text-green-700">Pollution Dashboard</h1>

      <p className="mt-4 text-gray-600">
        Pollution monitoring features coming soon.
      </p>

      <Link to="/" className="mt-6 inline-block text-green-600">
        Back to Home
      </Link>
    </div>
  );
}

export default Dashboard;
