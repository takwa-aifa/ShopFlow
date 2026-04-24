"use client";

import { useState } from "react";

export default function CatNav() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const categories = [
    "Electronics",
    "Fashion / Clothes",
    "House products",
    "Beauty & Personal Care",
  ];

  return (
    <>
      {/* Mobile Toggle Button (Visible only on mobile under the header) */}
      <div className="md:hidden bg-zinc-100 dark:bg-zinc-900 border-b p-2">
        <button
          onClick={() => setIsSidebarOpen(true)}
          className="flex items-center text-sm font-medium px-3 py-2 bg-white dark:bg-zinc-800 border rounded-md shadow-sm"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          Browse Categories
        </button>
      </div>

      {/* Desktop Horizontal Nav */}
      <nav className="hidden md:flex border-b bg-white dark:bg-zinc-900 px-6 py-3 justify-center space-x-8">
        {categories.map((category, idx) => (
          <a
            key={idx}
            href="#"
            className="text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 dark:hover:text-blue-400 transition-colors"
          >
            {category}
          </a>
        ))}
      </nav>

      {/* Mobile Sidebar (Off-canvas on the left) */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-zinc-900 shadow-xl transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:hidden`}
      >
        <div className="flex justify-between items-center p-4 border-b">
          <span className="font-bold text-lg">Categories</span>
          <button onClick={() => setIsSidebarOpen(false)} className="text-gray-500 hover:text-black dark:hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <ul className="p-4 space-y-4">
          {categories.map((category, idx) => (
            <li key={idx}>
              <a
                href="#"
                className="block text-base font-medium text-gray-700 hover:text-blue-600 dark:text-gray-300"
                onClick={() => setIsSidebarOpen(false)}
              >
                {category}
              </a>
            </li>
          ))}
        </ul>
      </div>

      {/* Background Overlay for Mobile Sidebar */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </>
  );
}