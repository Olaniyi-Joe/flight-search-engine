import React from 'react';

const TestTailwind = () => {
  return (
    <div className="p-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-blue-600 mb-4">
          Tailwind CSS + Vite Test
        </h1>
        <p className="text-gray-600">
          If you see colored boxes below, Tailwind is working!
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-blue-500 text-white rounded-lg shadow-lg">
          <h2 className="text-xl font-bold mb-2">Blue Box</h2>
          <p>This uses bg-blue-500</p>
        </div>
        
        <div className="p-6 bg-green-500 text-white rounded-lg shadow-lg">
          <h2 className="text-xl font-bold mb-2">Green Box</h2>
          <p>This uses bg-green-500</p>
        </div>
        
        <div className="p-6 bg-red-500 text-white rounded-lg shadow-lg">
          <h2 className="text-xl font-bold mb-2">Red Box</h2>
          <p>This uses bg-red-500</p>
        </div>
      </div>
      
      <div className="mt-8 p-4 bg-yellow-100 border-l-4 border-yellow-500">
        <p className="text-yellow-800">
          ✅ If all boxes have colors and proper spacing, Tailwind + Vite is working correctly!
        </p>
      </div>
    </div>
  );
};

export default TestTailwind;