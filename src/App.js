import React from 'react';
import ChatBot from './components/ChatBot';

function App() {
  return (
    <div className="App">
      {/* Your main website content goes here */}
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100">
        <header className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-6">
              <div className="flex items-center">
                <h1 className="text-2xl font-bold text-blue-800">
                  Maha Jal Samadhan
                </h1>
                <span className="ml-2 text-sm text-gray-600">
                  Water Supply & Sanitation Dept, Maharashtra
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Welcome to Maha Jal Samadhan
            </h2>
            <p className="mt-4 text-xl text-gray-600">
              Your comprehensive platform for water supply and sanitation services
            </p>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-blue-800">
                  Register Complaints
                </h3>
                <p className="mt-2 text-gray-600">
                  Report water supply issues and track resolution status
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-blue-800">
                  Jal Jeevan Mission
                </h3>
                <p className="mt-2 text-gray-600">
                  Learn about household tap connections initiative
                </p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h3 className="text-lg font-semibold text-blue-800">
                  Government Schemes
                </h3>
                <p className="mt-2 text-gray-600">
                  Explore available water and sanitation programs
                </p>
              </div>
            </div>
          </div>
        </main>
      </div>
      
      {/* ChatBot Component */}
      <ChatBot />
    </div>
  );
}

export default App;
