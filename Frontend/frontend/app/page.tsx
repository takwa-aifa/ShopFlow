"use client"; // Note: Since you need state for the modal, the parent might need to be a client component, or you can isolate the header into its own client component.

import { useState, useEffect } from "react";
import CatNav from "./components/cat_nav";

import AuthModal from "./components/Auth";

export default function Home() {
  // fenetre pour ouvrir le login formulaire
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  // Dummy data array to simulate the product list
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const dummyProducts = Array.from({ length: 8 }).map((_, i) => ({
      id: i,
      name: `Product ${i + 1}`,
      price: (Math.random() * 100 + 10).toFixed(2),
    }));
    setProducts(dummyProducts);
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 font-sans dark:bg-black dark:text-white">
      {/* Include the Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      {/* Header */}
      <header className="sticky top-0 z-30 w-full bg-white dark:bg-zinc-900 border-b px-4 sm:px-6 py-3 flex items-center justify-between">
        {/* Left: Website Name */}
        <div className="text-2xl font-extrabold tracking-tight text-blue-600">
          ShopFlow
        </div>

        {/* Middle: Search Bar (Hidden on very small screens, stretches in middle) */}
        <div className="hidden sm:flex flex-1 max-w-xl mx-8">
          <div className="relative w-full">
            <input
              type="text"
              placeholder="Search products..."
              className="w-full px-4 py-2 border rounded-full bg-gray-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:border-zinc-700 dark:focus:bg-zinc-900 transition-colors"
            />
            <button className="absolute right-3 top-2.5 text-gray-400 hover:text-blue-500">
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Right: Sign In & Panier */}
        <div className="flex items-center space-x-3 sm:space-x-6">
          <button
            onClick={() => setIsAuthModalOpen(true)}
            // Removed 'hidden sm:block' so it's always visible
            className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-blue-600 transition-colors"
          >
            Sign In
          </button>

          <button className="flex items-center px-3 py-2 sm:px-4 sm:py-2 bg-blue-600 text-white text-xs sm:text-sm font-semibold rounded-full hover:bg-blue-700 transition-colors shadow-sm">
            <span>Panier</span>
            <span className="ml-2 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-white text-blue-600 text-[10px] sm:text-xs">
              0
            </span>
          </button>
        </div>
      </header>

      {/* Mobile-only Search Bar (Displays below header on small screens) */}
      <div className="sm:hidden w-full p-3 bg-white dark:bg-zinc-900 border-b">
        <input
          type="text"
          placeholder="Search products..."
          className="w-full px-4 py-2 border rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:border-zinc-700"
        />
      </div>

      {/* Under Header: Navigation Component */}
      <CatNav />

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold">Discover Products</h1>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Showing 1-8 of 124
          </span>
        </div>

        {/* Product List Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <div
              key={product.id}
              className="group flex flex-col bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
            >
              {/* Product Image Placeholder */}
              <div className="aspect-square bg-gray-100 dark:bg-zinc-800 relative">
                <div className="absolute inset-0 flex items-center justify-center text-gray-400">
                  Image
                </div>
              </div>

              {/* Product Info */}
              <div className="p-4 flex flex-col flex-1 justify-between">
                <div>
                  <h2 className="text-sm sm:text-base font-semibold truncate group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-lg font-bold text-gray-900 dark:text-white">
                    ${product.price}
                  </p>
                </div>
                <button className="mt-4 w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-medium rounded-lg hover:bg-blue-600 hover:text-white hover:border-transparent transition-all">
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Navigation */}
        <div className="mt-12 flex justify-center items-center space-x-2">
          <button
            className="px-3 py-1.5 sm:px-4 sm:py-2 border rounded-md text-sm disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-zinc-800"
            disabled
          >
            Previous
          </button>
          <button className="px-3 py-1.5 sm:px-4 sm:py-2 border rounded-md text-sm bg-blue-600 text-white font-medium">
            1
          </button>
          <button className="px-3 py-1.5 sm:px-4 sm:py-2 border rounded-md text-sm hover:bg-gray-50 dark:hover:bg-zinc-800">
            2
          </button>
          <button className="px-3 py-1.5 sm:px-4 sm:py-2 border rounded-md text-sm hover:bg-gray-50 dark:hover:bg-zinc-800">
            3
          </button>
          <span className="px-2 text-gray-400">...</span>
          <button className="px-3 py-1.5 sm:px-4 sm:py-2 border rounded-md text-sm hover:bg-gray-50 dark:hover:bg-zinc-800">
            Next
          </button>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between text-sm text-gray-500 dark:text-gray-400">
          <p>
            &copy; {new Date().getFullYear()} ShopFlow. All rights reserved.
          </p>
          <div className="flex space-x-4 mt-4 sm:mt-0">
            <a href="#" className="hover:text-blue-600 transition-colors">
              Privacy Policy
            </a>
            <a href="#" className="hover:text-blue-600 transition-colors">
              Terms of Service
            </a>
            <a href="#" className="hover:text-blue-600 transition-colors">
              Contact Support
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
