"use client";

import { useState, useEffect } from "react";
import { apiRequest } from "../../src/lib/api";

// Types adapted to backend responses (French field names)
interface ClientProfile {
  clientId: number;      // from backend: clientId
  clientName: string;    // from backend: clientName
  clientEmail: string;   // from backend: clientEmail
}

interface OrderItem {
  id: number;
  productName: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  orderDate: string;
  totalAmount: number;
  status: string;        // e.g., "PENDING", "SHIPPED", "DELIVERED", "CANCELLED"
  items: OrderItem[];
}

interface Review {
  id: number;
  rating: number;
  comment: string;
  createdAt: string;
  product: {
    id: number;
    nomProduit: string;
    imageProduit?: string;
  };
}

export default function ClientEspace() {
  const [profile, setProfile] = useState<ClientProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) {
      window.location.href = "/";
      return;
    }

    const fetchClientData = async () => {
      try {
        // 1. Get client profile (correct endpoint)
        const profileData = await apiRequest("/client/profile", { method: "GET" });
        setProfile(profileData);

        // 2. Get client orders
        const ordersData = await apiRequest("/client/orders", { method: "GET" });
        setOrders(Array.isArray(ordersData) ? ordersData : ordersData.content || []);

        // 3. Get client reviews
        const reviewsData = await apiRequest("/client/reviews", { method: "GET" });
        setReviews(Array.isArray(reviewsData) ? reviewsData : reviewsData.content || []);
      } catch (err: any) {
        console.error("Failed to load client data:", err);
        setError(err.message || "Impossible de charger votre espace client.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchClientData();
  }, []);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    return new Date(dateStr).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusBadge = (status: string) => {
    const statusLower = status.toLowerCase();
    if (statusLower === "pending" || statusLower === "en attente")
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300";
    if (statusLower === "paid" || statusLower === "payée")
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300";
    if (statusLower === "processing")
      return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300";
    if (statusLower === "shipped" || statusLower === "expédiée")
      return "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300";
    if (statusLower === "delivered" || statusLower === "livrée")
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300";
    if (statusLower === "cancelled" || statusLower === "annulée")
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300";
    return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center dark:bg-black dark:text-white">
        Chargement de votre espace client...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 dark:bg-black dark:text-white">
        <div className="bg-red-50 text-red-600 p-4 rounded-xl max-w-md text-center border border-red-200">
          <p className="font-bold">{error}</p>
          <a href="/" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans text-gray-900 dark:text-gray-100 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight">Mon Espace Client</h1>
          <a href="/" className="text-sm font-semibold text-blue-600 hover:underline">
            Retour à la boutique
          </a>
        </div>

        {successMsg && (
          <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm font-medium">
            {successMsg}
          </div>
        )}

        {/* Client profile card - using French field names */}
        {profile && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-zinc-800">
            <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
              Mon profil
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <p>
                <span className="text-gray-500 text-sm">ID Client :</span>{" "}
                <span className="font-semibold">{profile.clientId}</span>
              </p>
              <p>
                <span className="text-gray-500 text-sm">Nom :</span>{" "}
                <span className="font-semibold">{profile.clientName}</span>
              </p>
              <p>
                <span className="text-gray-500 text-sm">Email :</span>{" "}
                <span className="font-semibold">{profile.clientEmail}</span>
              </p>
            </div>
          </div>
        )}

        {/* Orders section */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-zinc-800">
            <h2 className="text-xl font-bold">Mes commandes</h2>
            <p className="text-sm text-gray-500 mt-1">Suivez l'état de vos achats</p>
          </div>
          <div className="p-6 bg-gray-50 dark:bg-zinc-900/50">
            {orders.length === 0 ? (
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-gray-400 dark:text-gray-500 text-sm">
                  Aucune commande trouvée.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 p-4 shadow-sm"
                  >
                    <div className="flex flex-wrap justify-between items-start gap-2 mb-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Commande n°{order.id}</p>
                        <p className="text-xs text-gray-400">{formatDate(order.orderDate)}</p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="border-t border-gray-100 dark:border-zinc-700 my-2 pt-2">
                      {order.items && order.items.length > 0 ? (
                        <ul className="text-sm space-y-1">
                          {order.items.map((item) => (
                            <li key={item.id} className="flex justify-between">
                              <span>
                                {item.productName} × {item.quantity}
                              </span>
                              <span className="font-medium">
                                {(item.price * item.quantity).toFixed(2)} TND
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-gray-400">Aucun détail d'article</p>
                      )}
                    </div>
                    <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-100 dark:border-zinc-700">
                      <span className="font-bold text-gray-900 dark:text-white">
                        Total : {order.totalAmount.toFixed(2)} TND
                      </span>
                      <button
                        onClick={() => alert(`Suivi de la commande #${order.id} – Statut actuel : ${order.status}`)}
                        className="text-sm text-blue-600 hover:underline font-medium"
                      >
                        Suivre ma commande →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Reviews section */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-zinc-800">
            <h2 className="text-xl font-bold">Mes avis</h2>
            <p className="text-sm text-gray-500 mt-1">Les produits que vous avez évalués</p>
          </div>
          <div className="p-6 bg-gray-50 dark:bg-zinc-900/50">
            {reviews.length === 0 ? (
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-gray-400 dark:text-gray-500 text-sm">
                  Vous n'avez encore laissé aucun avis.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {reviews.map((review) => (
                  <div
                    key={review.id}
                    className="bg-white dark:bg-zinc-800 rounded-xl p-4 border border-gray-200 dark:border-zinc-700"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 flex-shrink-0 bg-gray-100 dark:bg-zinc-700 rounded-md overflow-hidden">
                        {review.product.imageProduit ? (
                          <img
                            src={
                              review.product.imageProduit.startsWith("http")
                                ? review.product.imageProduit
                                : `http://localhost:8081${review.product.imageProduit}`
                            }
                            alt={review.product.nomProduit}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex flex-wrap justify-between items-start gap-2">
                          <h3 className="font-semibold text-gray-900 dark:text-white">
                            {review.product.nomProduit}
                          </h3>
                          <span className="text-xs text-gray-400">{formatDate(review.createdAt)}</span>
                        </div>
                        <div className="flex items-center gap-1 mt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <svg
                              key={star}
                              className={`w-4 h-4 ${
                                star <= review.rating ? "text-yellow-400" : "text-gray-300 dark:text-zinc-600"
                              }`}
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                          ))}
                          <span className="text-xs text-gray-400 ml-1">({review.rating}/5)</span>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 italic">
                            « {review.comment} »
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}