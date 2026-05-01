"use client";

import { useState, useEffect } from "react";
import { apiRequest } from "../../src/lib/api";

interface AdminStats {
  totalRevenue: number;
  topProducts: TopProduct[];
  topSellers: TopSeller[];
  recentOrders: RecentOrder[];
}

interface TopProduct {
  productId: number;
  productName: string;
  totalSold: number;
  revenue: number;
}

interface TopSeller {
  sellerId: number;
  sellerName: string;
  boutiqueName: string;
  totalSold: number;
  revenue: number;
}

interface RecentOrder {
  orderId: number;
  customerName: string;
  totalAmount: number;
  status: string;
  orderDate: string;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [statsError, setStatsError] = useState("");

  // Check if already logged in as admin
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    const role = localStorage.getItem("user_role");
    if (token && role === "ADMIN") {
      setIsAuthenticated(true);
      fetchStats();
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError("");

    try {
      const data = await apiRequest("/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, motDePasse: password, roleRequested: "ADMIN" }),
      });

      if (data.accessToken) localStorage.setItem("access_token", data.accessToken);
      if (data.refreshToken) localStorage.setItem("refresh_token", data.refreshToken);
      if (data.name) localStorage.setItem("user_name", data.name);
      if (data.userId) localStorage.setItem("user_id", data.userId);
      if (data.role) localStorage.setItem("user_role", data.role);

      if (data.role !== "ADMIN") {
        throw new Error("Accès refusé : vous n'êtes pas administrateur.");
      }

      setIsAuthenticated(true);
      fetchStats();
    } catch (err: any) {
      setLoginError(err.message || "Échec de l'authentification.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const fetchStats = async () => {
    setIsLoadingStats(true);
    setStatsError("");
    try {
      const data = await apiRequest("/admin/stats", { method: "GET" });
      setStats(data);
    } catch (err: any) {
      setStatsError(err.message || "Impossible de charger les statistiques.");
    } finally {
      setIsLoadingStats(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_role");
    setIsAuthenticated(false);
    setStats(null);
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("fr-TN", { style: "currency", currency: "TND" }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // If not authenticated, show login form
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black p-4">
        <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-6">
          <div className="text-center mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Administration</h1>
            <p className="text-sm text-gray-500 mt-1">Connectez-vous avec vos identifiants admin</p>
          </div>

          {loginError && (
            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">{loginError}</div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:border-zinc-700"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mot de passe</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-zinc-800 dark:border-zinc-700"
                required
              />
            </div>
            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {isLoggingIn ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-6">
            Accès réservé aux administrateurs
          </p>
        </div>
      </div>
    );
  }

  // Authenticated – show admin dashboard
  if (isLoadingStats) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-black dark:text-white">
        Chargement des statistiques...
      </div>
    );
  }

  if (statsError) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 dark:bg-black">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center">
          <p className="font-bold">{statsError}</p>
          <button onClick={fetchStats} className="mt-3 text-sm text-blue-600 hover:underline">
            Réessayer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Tableau de bord Admin
          </h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
          >
            Déconnexion
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Total Revenue */}
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-6 text-white">
            <h3 className="text-sm font-bold uppercase tracking-wider opacity-90">Chiffre d'affaires global</h3>
            <p className="text-3xl font-extrabold mt-2">{formatCurrency(stats?.totalRevenue || 0)}</p>
          </div>
          {/* You can add more summary cards here if needed */}
        </div>

        {/* Top Products & Top Sellers */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Products */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-zinc-800">
              <h2 className="text-lg font-bold">Top Produits</h2>
            </div>
            <div className="p-4">
              {stats?.topProducts.length === 0 ? (
                <p className="text-gray-400 text-sm">Aucune donnée</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b dark:border-zinc-700">
                      <th className="text-left py-2 font-semibold">Produit</th>
                      <th className="text-right py-2 font-semibold">Vendus</th>
                      <th className="text-right py-2 font-semibold">CA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.topProducts.map((product) => (
                      <tr key={product.productId} className="border-b dark:border-zinc-800">
                        <td className="py-2">{product.productName}</td>
                        <td className="text-right py-2">{product.totalSold}</td>
                        <td className="text-right py-2">{formatCurrency(product.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          {/* Top Sellers */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
            <div className="p-4 border-b border-gray-100 dark:border-zinc-800">
              <h2 className="text-lg font-bold">Top Vendeurs</h2>
            </div>
            <div className="p-4">
              {stats?.topSellers.length === 0 ? (
                <p className="text-gray-400 text-sm">Aucune donnée</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b dark:border-zinc-700">
                      <th className="text-left py-2 font-semibold">Vendeur</th>
                      <th className="text-left py-2 font-semibold">Boutique</th>
                      <th className="text-right py-2 font-semibold">CA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats?.topSellers.map((seller) => (
                      <tr key={seller.sellerId} className="border-b dark:border-zinc-800">
                        <td className="py-2">{seller.sellerName}</td>
                        <td className="py-2">{seller.boutiqueName}</td>
                        <td className="text-right py-2">{formatCurrency(seller.revenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="p-4 border-b border-gray-100 dark:border-zinc-800">
            <h2 className="text-lg font-bold">Commandes récentes</h2>
          </div>
          <div className="p-4 overflow-x-auto">
            {stats?.recentOrders.length === 0 ? (
              <p className="text-gray-400 text-sm">Aucune commande</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b dark:border-zinc-700">
                    <th className="text-left py-2">Commande n°</th>
                    <th className="text-left py-2">Client</th>
                    <th className="text-left py-2">Date</th>
                    <th className="text-right py-2">Montant</th>
                    <th className="text-left py-2">Statut</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.recentOrders.map((order) => (
                    <tr key={order.orderId} className="border-b dark:border-zinc-800">
                      <td className="py-2">#{order.orderId}</td>
                      <td className="py-2">{order.customerName}</td>
                      <td className="py-2">{formatDate(order.orderDate)}</td>
                      <td className="text-right py-2">{formatCurrency(order.totalAmount)}</td>
                      <td className="py-2">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          order.status === "DELIVERED" ? "bg-green-100 text-green-700" :
                          order.status === "PENDING" ? "bg-yellow-100 text-yellow-700" :
                          order.status === "SHIPPED" ? "bg-blue-100 text-blue-700" :
                          "bg-gray-100 text-gray-700"
                        }`}>
                          {order.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}