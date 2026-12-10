import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { checkBackendHealth } from "../services/api";

function Dashboard() {
  const [status, setStatus] = useState("checking");

  useEffect(() => {
    checkBackendHealth()
      .then((data) => {
        setStatus(data.status === "success" ? "online" : "offline");
      })
      .catch(() => {
        setStatus("offline");
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-10">
      <h1 className="text-4xl font-bold text-green-700">Pollution Dashboard</h1>

      <p className="mt-4 text-gray-600">
        Pollution monitoring features coming soon.
      </p>

      <div className="mt-6 max-w-md rounded-xl bg-white p-6 shadow">
        <h2 className="text-xl font-semibold">System Status</h2>

        <p className="mt-3">
          Backend:{" "}
          <span
            className={
              status === "online"
                ? "font-bold text-green-600"
                : status === "offline"
                  ? "font-bold text-red-600"
                  : "font-bold text-yellow-600"
            }
          >
            {status.toUpperCase()}
          </span>
        </p>
      </div>

      <Link to="/" className="mt-6 inline-block text-green-600">
        Back to Home
      </Link>
    </div>
  );
}

export default Dashboard;
