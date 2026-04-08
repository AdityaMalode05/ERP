import React, { useState } from "react";

const Navbar = () => {
  const [isLoginOpen, setIsLoginOpen] = useState(false);

  const toggleLoginModal = () => {
    setIsLoginOpen(prev => !prev);
  };

  return (
    <nav className="bg-gray-800 text-white px-4 py-3 flex items-center justify-between">
      <h1 className="text-xl font-bold">InnovativSoft</h1>
      <div>
        <button onClick={toggleLoginModal} className="bg-yellow-500 px-4 py-2 rounded">
          Forgot
        </button>
      </div>
      {isLoginOpen && (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-sm w-full text-center">
            <h2 className="text-2xl font-bold mb-4">Login</h2>
            <p>Login modal content here</p>
            <button
              onClick={toggleLoginModal}
              className="mt-4 bg-red-500 px-4 py-2 text-white rounded"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
