"use client";

import { useState, useEffect } from "react";
import { apiRequest } from "../../src/lib/api"; // Ajustez le chemin selon votre structure
import AddProductModal from "../components/AddProductModal"; // <-- Import the new modal

interface DashboardData {
  sellerId: number;
  sellerName: string;
  sellerEmail: string;
  boutiqueName: string;
  totalSales: number;
  mostSoldProduct: string;
}

export default function MyEspace() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  // NEW STATE: Manage Modal Visibility
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const token = localStorage.getItem("access_token");
        if (!token) {
          window.location.href = "/"; // Rediriger si non connecté
          return;
        }

        const data = await apiRequest("/dashboard/seller", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setDashboardData(data);
      } catch (err: any) {
        setError(`Erreur: ${err.message}`); // Show the real message instead of generic text
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  // Function to run after a product is successfully added
  const handleProductAdded = () => {
    alert("Produit ajouté avec succès !");
    // You can also trigger a re-fetch of the product table data here later
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-black dark:text-white">
        Chargement du tableau de bord...
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 dark:bg-black dark:text-white p-6">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl max-w-md text-center border border-red-200">
          <p className="font-bold">{error}</p>
          <a
            href="/"
            className="mt-4 inline-block text-sm text-blue-600 hover:underline"
          >
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans text-gray-900 dark:text-gray-100 p-4 sm:p-8">
      {/* ADD THE MODAL COMPONENT HERE */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleProductAdded}
        sellerId={dashboardData?.sellerId || 0} // <-- Pass the ID here!
      />
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Mon Espace Vendeur
          </h1>
          <a
            href="/"
            className="text-sm font-semibold text-blue-600 hover:underline"
          >
            Retour à la boutique
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ZONE 1 : Profile Informations */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-zinc-800 lg:col-span-1 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                Profil Vendeur
              </h2>
              <div className="space-y-3">
                <p>
                  <span className="text-gray-500 text-sm">ID Vendeur :</span>{" "}
                  <span className="font-semibold">
                    {dashboardData.sellerId}
                  </span>
                </p>
                <p>
                  <span className="text-gray-500 text-sm">Nom :</span>{" "}
                  <span className="font-semibold">
                    {dashboardData.sellerName}
                  </span>
                </p>
                <p>
                  <span className="text-gray-500 text-sm">Email :</span>{" "}
                  <span className="font-semibold">
                    {dashboardData.sellerEmail}
                  </span>
                </p>
                <p>
                  <span className="text-gray-500 text-sm">Boutique :</span>{" "}
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {dashboardData.boutiqueName}
                  </span>
                </p>
              </div>
            </div>
            <button className="mt-6 w-full py-2.5 bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors">
              Changer le mot de passe
            </button>
          </div>

          {/* ZONE 3 : Statistics (Moved up for better grid layout) */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-6 shadow-md text-white flex flex-col justify-center">
              <h3 className="text-blue-100 text-sm font-bold uppercase tracking-wider mb-2">
                Chiffre d'affaires (Ventes)
              </h3>
              <p className="text-4xl font-extrabold">
                ${dashboardData.totalSales.toFixed(2)}
              </p>
            </div>

            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-zinc-800 flex flex-col justify-center">
              <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">
                Produit le plus vendu
              </h3>
              <p className="text-xl font-bold text-gray-900 dark:text-white">
                {dashboardData.mostSoldProduct}
              </p>
            </div>
          </div>
        </div>

        {/* ZONE 2 : Product Management Table / Actions */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-zinc-800">
            <h2 className="text-xl font-bold mb-4">Gestion des Produits</h2>

            <div className="flex flex-col md:flex-row gap-4 mb-6">
              {/* Inputs de recherche */}
              <input
                type="text"
                placeholder="Chercher par ID..."
                className="flex-1 px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text"
                placeholder="Chercher par nom de produit..."
                className="flex-1 px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Boutons d'actions */}
            <div className="flex flex-wrap gap-3">
              {/* UPDATE THIS BUTTON: Add onClick handler */}
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 4v16m8-8H4"
                  ></path>
                </svg>
                Ajouter Produit
              </button>
              <button className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"
                  ></path>
                </svg>
                Modifier Produit
              </button>
              <button className="flex items-center px-4 py-2 bg-yellow-500 text-white text-sm font-semibold rounded-lg hover:bg-yellow-600 transition-colors shadow-sm">
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  ></path>
                </svg>
                Ajouter Promo
              </button>
              <button className="flex items-center px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                <svg
                  className="w-4 h-4 mr-2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  ></path>
                </svg>
                Supprimer Produit
              </button>
            </div>
          </div>

          {/* Placeholder pour la table des produits */}
          <div className="p-6 bg-gray-50 dark:bg-zinc-900/50 min-h-[300px] flex items-center justify-center">
            <p className="text-gray-400 dark:text-gray-500 text-sm">
              Zone d'affichage du tableau des produits (à implémenter)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
