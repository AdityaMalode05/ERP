import React from "react";

const ErrorModal = ({ isOpen, onClose, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div
        className="relative p-8 rounded-lg shadow-lg bg-white"
        style={{ width: "320px", borderRadius: "10px" }}
      >
        <button className="absolute top-2 right-2 text-black" onClick={onClose}>
          X
        </button>
        <p className="text-red-500 text-sm">{message}</p>
      </div>
    </div>
  );
};

export default ErrorModal;
