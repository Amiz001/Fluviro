import { useNavigate } from 'react-router-dom';

export default function Unauthorized() {
  const navigate = useNavigate();

  return (
    <main className="w-screen h-screen bg-white flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-6">
          <h1 className="text-6xl font-bold bg-gradient-to-br from-[#00377F] to-[#2695EB] text-transparent bg-clip-text mb-4">403</h1>
          <h2 className="text-3xl font-bold text-gray-800 mb-3">
            Access Denied
          </h2>
          <p className="text-gray-600 text-base mb-8">
            You don't have permission to access this page. Please log in with appropriate credentials.
          </p>
        </div>

        <button
          onClick={() => navigate('/login')}
          className="bg-[#00377F] hover:bg-[#2695EB] text-white font-semibold py-3 px-8 rounded-lg transition duration-200"
        >
          Go to Login
        </button>
      </div>
    </main>
  );
}