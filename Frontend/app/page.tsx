"use client";

import { useState, useEffect } from "react";
import CatNav from "./components/cat_nav";
import AuthModal from "./components/Auth";
import { apiRequest } from "../src/lib/api"; // <-- Import the apiRequest function

export default function Home() {
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true); // Add loading state

  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userName, setUserName] = useState("");
  const [userRole, setUserRole] = useState<string | null>(null);

  const API_BASE =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081/api";
  const BACKEND_BASE = API_BASE.replace(/\/api$/, ""); // strips trailing /api to get root

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const storedName = localStorage.getItem("user_name");
    const storedRole = localStorage.getItem("user_role");

    if (token) {
      setIsLoggedIn(true);
      if (storedName) {
        setUserName(storedName);
      }
      if (storedRole) setUserRole(storedRole);
    } else {
      setIsLoggedIn(false);
      setUserName("");
      setUserRole(null);
    }
  }, []);

  // Fetch products from the backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await apiRequest("/products");
        console.log("Raw data from API:", data);

        // Check if data is a Spring Page object (has .content) or a standard Array
        if (data && data.content && Array.isArray(data.content)) {
          setProducts(data.content); // Use the content array for products
        } else if (Array.isArray(data)) {
          setProducts(data); // Fallback for the old simple list version
        } else {
          console.error("Unexpected API structure:", data);
          setProducts([]);
        }
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setProducts([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_name");
    setIsLoggedIn(false);
    setUserName("");
    setIsDropdownOpen(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-zinc-50 font-sans dark:bg-black dark:text-white">
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <header className="sticky top-0 z-30 w-full bg-white dark:bg-zinc-900 border-b px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="text-2xl font-extrabold tracking-tight text-blue-600">
          ShopFlow
        </div>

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

        <div className="flex items-center space-x-3 sm:space-x-4">
          {isLoggedIn ? (
            <div className="relative">
              <div className="relative group">
                <button
                  onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                  className="cursor-pointer flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 text-white shadow-[0_4px_15px_rgba(37,99,235,0.35)] hover:shadow-[0_8px_25px_rgba(37,99,235,0.45)] hover:scale-105 active:scale-95 transition-all duration-300 focus:outline-none ring-2 ring-white dark:ring-zinc-800"
                >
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
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </button>
                <span className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full bg-green-500 ring-2 ring-white dark:ring-zinc-900"></span>
              </div>

              {isDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsDropdownOpen(false)}
                  ></div>
                  <div className="absolute right-0 mt-4 w-60 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] py-2 border border-white/20 dark:border-zinc-700/50 z-50 transform origin-top-right transition-all animate-in fade-in zoom-in slide-in-from-top-2 duration-300">
                    <div className="px-4 py-3 border-b border-gray-100 dark:border-zinc-800 mb-2">
                      <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                        Connecté
                      </p>
                      <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                        {userName || "Utilisateur"}
                      </p>
                    </div>
                    <a
                      href={
                        userRole === "SELLER"
                          ? "/my-espace"
                          : "/my-espace-client"
                      }
                      className="group flex items-center px-4 py-3 text-sm text-gray-700 dark:text-gray-200 hover:bg-blue-600 hover:text-white transition-all duration-200 mx-2 rounded-lg"
                    >
                      <div className="bg-blue-100 dark:bg-blue-900/30 p-1.5 rounded-md mr-3 group-hover:bg-blue-500">
                        <svg
                          className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 014 0v1"
                          />
                        </svg>
                      </div>
                      My espace
                    </a>
                    <button
                      onClick={handleLogout}
                      className="group flex items-center w-[calc(100%-1rem)] text-left px-4 py-3 text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all duration-200 mx-2 rounded-lg mt-1"
                    >
                      <div className="bg-red-100 dark:bg-red-900/30 p-1.5 rounded-md mr-3 group-hover:bg-red-500 transition-colors">
                        <svg
                          className="w-4 h-4 text-red-600 group-hover:text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                          />
                        </svg>
                      </div>
                      Log out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="relative inline-flex items-center justify-center h-9 sm:h-10 px-5 py-2 overflow-hidden font-bold text-blue-600 transition-all duration-300 bg-white border-2 border-blue-600 rounded-full hover:bg-blue-600 hover:text-white group"
            >
              <span className="relative">Sign In</span>
            </button>
          )}

          <button className="relative flex items-center justify-center h-9 sm:h-10 w-9 sm:w-10 bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors shadow-sm">
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span className="absolute -top-1 -right-1 flex h-4 w-4 sm:h-5 sm:w-5 items-center justify-center rounded-full bg-white text-blue-600 text-[10px] sm:text-xs font-bold border-2 border-blue-600">
              0
            </span>
          </button>
        </div>
      </header>

      <div className="sm:hidden w-full p-3 bg-white dark:bg-zinc-900 border-b">
        <input
          type="text"
          placeholder="Search products..."
          className="w-full px-4 py-2 border rounded-full bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:border-zinc-700"
        />
      </div>

      <CatNav />

      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-xl sm:text-2xl font-bold">Discover Products</h1>
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Showing {products.length > 0 ? `1-${products.length}` : "0"}{" "}
            products
          </span>
        </div>

        {/* Dynamic Product Rendering section */}
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="text-lg font-medium text-gray-500 dark:text-gray-400 animate-pulse">
              Loading products...
            </div>
          </div>
        ) : products.length === 0 ? (
          <div className="flex justify-center items-center py-24 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50 dark:bg-zinc-900/50">
            <p className="text-xl font-medium text-gray-500 dark:text-gray-400">
              There is no product yet
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <div
                key={product.id}
                className="group flex flex-col bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all"
              >
                {/* Image */}
                <div className="aspect-square bg-gray-100 dark:bg-zinc-800 relative overflow-hidden">
                  {product.imageProduit ? (
                    <img
                      src={
                        product.imageProduit.startsWith("http")
                          ? product.imageProduit
                          : `${BACKEND_BASE}${product.imageProduit}`
                      }
                      alt={product.nomProduit}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-300 dark:text-zinc-600">
                      <svg
                        className="w-12 h-12"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                      <span className="text-xs mt-1">No image</span>
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1 justify-between">
                  <div>
                    {/* Category badge */}
                    {product.sousCategorie && (
                      <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-0.5 rounded-full mb-1.5">
                        {product.sousCategorie.nom}
                      </span>
                    )}

                    {/* Name — use nomProduit, not name */}
                    <h2 className="text-sm sm:text-base font-semibold truncate group-hover:text-blue-600 transition-colors">
                      {product.nomProduit}
                    </h2>

                    {/* Stars review (static for now) */}
                    <div className="flex items-center gap-1 mt-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                          key={star}
                          className="w-3.5 h-3.5 text-yellow-400"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                      ))}
                      <span className="text-xs text-gray-400 ml-1">(0)</span>
                    </div>

                    {/* Price — use prix, not price */}
                    <p className="mt-2 text-lg font-bold text-gray-900 dark:text-white">
                      ${Number(product.prix).toFixed(2)}
                      {product.prixPromo && (
                        <span className="ml-2 text-sm font-normal text-red-500 line-through">
                          ${Number(product.prixPromo).toFixed(2)}
                        </span>
                      )}
                    </p>
                  </div>

                  <button className="mt-4 w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 text-sm font-medium rounded-lg hover:bg-blue-600 hover:text-white hover:border-transparent transition-all">
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {products.length > 0 && (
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
              Next
            </button>
          </div>
        )}
      </main>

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
