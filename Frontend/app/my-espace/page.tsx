"use client";

import { useState, useEffect, useCallback } from "react";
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

interface Product {
  id: number;
  nomProduit: string;
  description: string;
  prix: number;
  prixPromo: number | null;
  stock: number;
  actif: boolean;
  imageProduit: string | null;
  noteMoyenne: number;
  totalVentes: number;
}

interface PageResponse {
  content: Product[];
  totalElements: number;
  totalPages: number;
  number: number;
}

export default function MyEspace() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  // NEW STATE: Manage Modal Visibility
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // ── États produits (API) ─────────────────────────────────────────────
  const [products, setProducts]       = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoadingProd, setIsLoadingProd] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMsg, setSuccessMsg]   = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // ── États modales (API) ──────────────────────────────────────────────
  const [showAddModal,      setShowAddModal]      = useState(false);
  const [showEditModal,     setShowEditModal]      = useState(false);
  const [showPromoModal,    setShowPromoModal]     = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [promoPrice,        setPromoPrice]         = useState("");

  // ── Formulaire Ajouter/Modifier ──────────────────────────────────────
  const [form, setForm] = useState({
    nomProduit: "", description: "", prix: "", stock: "", imageProduit: "",
  });

  const handleProductAdded = () => {
    showSuccess("✓ Produit ajouté avec succès !");
    fetchProducts(0);
  };

  // ── FIX boucle infinie : [] = une seule fois ─────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) { window.location.href = "/"; return; }

    apiRequest("/dashboard/seller", { method: "GET" })
      .then((data: DashboardData) => setDashboardData(data))
      .catch((err: any) => setError(`Erreur: ${err.message}`))
      .finally(() => setIsLoading(false));
  }, []);

  // ── Charger les produits du vendeur depuis la BD ─────────────────────
  const fetchProducts = useCallback(async (page = 0, q?: string) => {
    setIsLoadingProd(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "5" });
      if (q && q.trim()) params.append("q", q.trim());
      const data: PageResponse = await apiRequest(
        `/products/my?${params}`, { method: "GET" }
      );
      setProducts(data.content);
      setTotalProducts(data.totalElements);
      setCurrentPage(data.number);
    } catch {
      setProducts([]);
    } finally {
      setIsLoadingProd(false);
    }
  }, []);

  useEffect(() => { fetchProducts(0); }, [fetchProducts]);

  const showSuccess = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // ── Recherche par ID ─────────────────────────────────────────────────
  const [searchId, setSearchId] = useState("");
  const handleSearchById = async () => {
    if (!searchId.trim()) { fetchProducts(0); return; }
    setIsLoadingProd(true);
    try {
      const data: Product = await apiRequest(`/products/${searchId}`, { method: "GET" });
      setProducts([data]);
      setTotalProducts(1);
    } catch (err: any) {
      setActionError(`Produit introuvable : ${err.message}`);
    } finally { setIsLoadingProd(false); }
  };

  // ── Recherche par nom ────────────────────────────────────────────────
  const [searchName, setSearchName] = useState("");
  const handleSearchByName = () => {
    fetchProducts(0, searchName);
  };

  // ── Ouvrir modale Modifier (pré-remplir le form) ─────────────────────
  const openEditModal = () => {
    if (!selectedProduct) {
      setActionError("Cliquez d'abord sur un produit dans le tableau.");
      return;
    }
    setForm({
      nomProduit:   selectedProduct.nomProduit,
      description:  selectedProduct.description ?? "",
      prix:         String(selectedProduct.prix),
      stock:        String(selectedProduct.stock),
      imageProduit: selectedProduct.imageProduit ?? "",
    });
    setActionError("");
    setShowEditModal(true);
  };

  // ── API : Ajouter produit ────────────────────────────────────────────
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsActionLoading(true); setActionError("");
    try {
      await apiRequest("/products", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          prix: parseFloat(form.prix),
          stock: parseInt(form.stock),
        }),
      });
      setShowAddModal(false);
      setForm({ nomProduit: "", description: "", prix: "", stock: "", imageProduit: "" });
      showSuccess("✓ Produit ajouté avec succès !");
      fetchProducts(currentPage);
    } catch (err: any) {
      setActionError(err.message);
    } finally { setIsActionLoading(false); }
  };

  // ── API : Modifier produit ───────────────────────────────────────────
  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;
    setIsActionLoading(true); setActionError("");
    try {
      await apiRequest(`/products/${selectedProduct.id}`, {
        method: "PUT",
        body: JSON.stringify({
          ...form,
          prix: parseFloat(form.prix),
          stock: parseInt(form.stock),
        }),
      });
      setShowEditModal(false);
      showSuccess("✓ Produit modifié avec succès !");
      fetchProducts(currentPage);
    } catch (err: any) {
      setActionError(err.message);
    } finally { setIsActionLoading(false); }
  };

  // ── API : Appliquer promo ────────────────────────────────────────────
  const handlePromo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !promoPrice) return;
    setIsActionLoading(true); setActionError("");
    try {
      await apiRequest(`/products/${selectedProduct.id}/promo`, {
        method: "PUT",
        body: JSON.stringify({ prixPromo: parseFloat(promoPrice) }),
      });
      setShowPromoModal(false); setPromoPrice("");
      showSuccess("✓ Promotion appliquée !");
      fetchProducts(currentPage);
    } catch (err: any) {
      setActionError(err.message);
    } finally { setIsActionLoading(false); }
  };

  // ── API : Supprimer (soft delete) ────────────────────────────────────
  const handleDelete = async () => {
    if (!selectedProduct) return;
    setIsActionLoading(true); setActionError("");
    try {
      await apiRequest(`/products/${selectedProduct.id}`, { method: "DELETE" });
      setShowDeleteConfirm(false); setSelectedProduct(null);
      showSuccess("✓ Produit désactivé !");
      fetchProducts(currentPage);
    } catch (err: any) {
      setActionError(err.message);
    } finally { setIsActionLoading(false); }
  };

  // ── Sélectionner ligne du tableau ────────────────────────────────────
  const selectProduct = (p: Product) =>
    setSelectedProduct((prev) => (prev?.id === p.id ? null : p));

  // ── Écrans de chargement / erreur (identiques à l'original) ──────────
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
          <a href="/" className="mt-4 inline-block text-sm text-blue-600 hover:underline">
            Retour à l'accueil
          </a>
        </div>
      </div>
    );
  }

  // ── Champ de formulaire réutilisable ─────────────────────────────────
  const inputClass =
    "flex-1 px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500";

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

        {/* ── Header ── (identique original) */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight">
            Mon Espace Vendeur
          </h1>
          <a href="/" className="text-sm font-semibold text-blue-600 hover:underline">
            Retour à la boutique
          </a>
        </div>

        {/* ── Notifications API ── */}
        {successMsg && (
          <div className="p-3 bg-green-50 text-green-700 border border-green-200 rounded-xl text-sm font-medium">
            {successMsg}
          </div>
        )}
        {actionError && (
          <div className="p-3 bg-red-50 text-red-600 border border-red-200 rounded-xl text-sm">
            ✗ {actionError}
            <button onClick={() => setActionError("")} className="ml-2 underline text-xs">fermer</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* ── ZONE 1 : Profil Vendeur ── (identique original) */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-zinc-800 lg:col-span-1 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                Profil Vendeur
              </h2>
              <div className="space-y-3">
                <p>
                  <span className="text-gray-500 text-sm">ID Vendeur :</span>{" "}
                  <span className="font-semibold">{dashboardData.sellerId}</span>
                </p>
                <p>
                  <span className="text-gray-500 text-sm">Nom :</span>{" "}
                  <span className="font-semibold">{dashboardData.sellerName}</span>
                </p>
                <p>
                  <span className="text-gray-500 text-sm">Email :</span>{" "}
                  <span className="font-semibold">{dashboardData.sellerEmail}</span>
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

          {/* ── ZONE 3 : Statistiques ── (identique original) */}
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

        {/* ── ZONE 2 : Gestion des Produits ── (interface identique original) */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-zinc-800">
            <h2 className="text-xl font-bold mb-4">Gestion des Produits</h2>

            {/* Inputs de recherche — identiques original, connectés à l'API */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <input
                type="text"
                placeholder="Chercher par ID..."
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchById()}
                className={inputClass}
              />
              <input
                type="text"
                placeholder="Chercher par nom de produit..."
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchByName()}
                className={inputClass}
              />
            </div>

            {/* Boutons d'actions — identiques original, connectés à l'API */}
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

              {/* Modifier Produit */}
              <button
                onClick={openEditModal}
                className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Modifier Produit
              </button>

              {/* Ajouter Promo */}
              <button
                onClick={() => {
                  if (!selectedProduct) { setActionError("Cliquez d'abord sur un produit dans le tableau."); return; }
                  setPromoPrice(""); setActionError(""); setShowPromoModal(true);
                }}
                className="flex items-center px-4 py-2 bg-yellow-500 text-white text-sm font-semibold rounded-lg hover:bg-yellow-600 transition-colors shadow-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Ajouter Promo
              </button>

              {/* Supprimer Produit */}
              <button
                onClick={() => {
                  if (!selectedProduct) { setActionError("Cliquez d'abord sur un produit dans le tableau."); return; }
                  setActionError(""); setShowDeleteConfirm(true);
                }}
                className="flex items-center px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer Produit
              </button>
            </div>

            {/* Indication produit sélectionné */}
            {selectedProduct && (
              <p className="mt-3 text-xs text-blue-600 dark:text-blue-400">
                ✓ Sélectionné : <strong>{selectedProduct.nomProduit}</strong>
                {" "}(ID: {selectedProduct.id})
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="ml-2 text-gray-400 hover:text-gray-600 underline"
                >
                  désélectionner
                </button>
              </p>
            )}
          </div>

          {/* Tableau des produits chargés depuis la BD */}
          <div className="p-6 bg-gray-50 dark:bg-zinc-900/50 min-h-[300px]">
            {isLoadingProd ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-10 bg-gray-200 dark:bg-zinc-800 rounded animate-pulse" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="flex items-center justify-center h-[200px]">
                <p className="text-gray-400 dark:text-gray-500 text-sm">
                  Aucun produit trouvé. Cliquez sur &quot;Ajouter Produit&quot; pour commencer.
                </p>
              </div>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-zinc-700">
                      {["ID", "Nom", "Prix", "Stock", "Note", "Statut"].map((h) => (
                        <th key={h} className="text-left pb-3 text-xs font-bold text-gray-500 uppercase px-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                    {products.map((p) => (
                      <tr
                        key={p.id}
                        onClick={() => selectProduct(p)}
                        className={`cursor-pointer transition-colors hover:bg-white dark:hover:bg-zinc-800 ${
                          selectedProduct?.id === p.id
                            ? "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500"
                            : ""
                        }`}
                      >
                        <td className="px-2 py-3 text-gray-400 font-mono text-xs">#{p.id}</td>
                        <td className="px-2 py-3">
                          <div className="font-semibold text-gray-900 dark:text-white">{p.nomProduit}</div>
                          {p.description && (
                            <div className="text-xs text-gray-400 truncate max-w-[180px]">{p.description}</div>
                          )}
                        </td>
                        <td className="px-2 py-3">
                          {p.prixPromo ? (
                            <div>
                              <span className="line-through text-gray-400 text-xs mr-1">{p.prix} TND</span>
                              <span className="font-bold text-orange-500">{p.prixPromo} TND</span>
                            </div>
                          ) : (
                            <span className="font-semibold">{p.prix} TND</span>
                          )}
                        </td>
                        <td className="px-2 py-3">
                          <span className={`font-semibold ${p.stock < 5 ? "text-red-500" : ""}`}>
                            {p.stock}
                          </span>
                        </td>
                        <td className="px-2 py-3">
                          <span className="text-yellow-500">★</span>{" "}
                          {p.noteMoyenne?.toFixed(1) ?? "—"}
                        </td>
                        <td className="px-2 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            p.actif ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                          }`}>
                            {p.actif ? "Actif" : "Inactif"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {/* Pagination */}
                {totalProducts > 5 && (
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-400">{totalProducts} produit(s)</span>
                    <div className="flex gap-2">
                      <button
                        onClick={() => fetchProducts(currentPage - 1, searchName || undefined)}
                        disabled={currentPage === 0}
                        className="px-3 py-1 text-xs border rounded-lg disabled:opacity-40 hover:bg-white dark:hover:bg-zinc-800"
                      >← Préc.</button>
                      <span className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg">
                        {currentPage + 1}
                      </span>
                      <button
                        onClick={() => fetchProducts(currentPage + 1, searchName || undefined)}
                        disabled={(currentPage + 1) * 5 >= totalProducts}
                        className="px-3 py-1 text-xs border rounded-lg disabled:opacity-40 hover:bg-white dark:hover:bg-zinc-800"
                      >Suiv. →</button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════════
          MODALES — invisibles par défaut, s'ouvrent
          seulement quand le bouton correspondant est cliqué
          ════════════════════════════════════════════════ */}

      {/* Modale : Ajouter Produit */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl">
            <div className="flex justify-between items-center p-4 border-b dark:border-zinc-800">
              <h2 className="text-lg font-bold">Ajouter un produit</h2>
              <button onClick={() => setShowAddModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-3">
              <input name="nomProduit" value={form.nomProduit} onChange={(e) => setForm(p => ({ ...p, nomProduit: e.target.value }))}
                placeholder="Nom du produit *" required className={inputClass} />
              <textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Description" rows={3} className={`${inputClass} resize-none`} />
              <div className="flex gap-3">
                <input type="number" step="0.01" min="0" value={form.prix} onChange={(e) => setForm(p => ({ ...p, prix: e.target.value }))}
                  placeholder="Prix (TND) *" required className={inputClass} />
                <input type="number" min="0" value={form.stock} onChange={(e) => setForm(p => ({ ...p, stock: e.target.value }))}
                  placeholder="Stock *" required className={inputClass} />
              </div>
              <input value={form.imageProduit} onChange={(e) => setForm(p => ({ ...p, imageProduit: e.target.value }))}
                placeholder="URL image (optionnel)" className={inputClass} />
              {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
              <button type="submit" disabled={isActionLoading}
                className="w-full py-2.5 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 disabled:opacity-50">
                {isActionLoading ? "Ajout en cours..." : "Ajouter le produit"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modale : Modifier Produit */}
      {showEditModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl">
            <div className="flex justify-between items-center p-4 border-b dark:border-zinc-800">
              <h2 className="text-lg font-bold">Modifier le produit</h2>
              <button onClick={() => setShowEditModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleEdit} className="p-5 space-y-3">
              <input value={form.nomProduit} onChange={(e) => setForm(p => ({ ...p, nomProduit: e.target.value }))}
                placeholder="Nom du produit *" required className={inputClass} />
              <textarea value={form.description} onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                placeholder="Description" rows={3} className={`${inputClass} resize-none`} />
              <div className="flex gap-3">
                <input type="number" step="0.01" min="0" value={form.prix} onChange={(e) => setForm(p => ({ ...p, prix: e.target.value }))}
                  placeholder="Prix (TND) *" required className={inputClass} />
                <input type="number" min="0" value={form.stock} onChange={(e) => setForm(p => ({ ...p, stock: e.target.value }))}
                  placeholder="Stock *" required className={inputClass} />
              </div>
              <input value={form.imageProduit} onChange={(e) => setForm(p => ({ ...p, imageProduit: e.target.value }))}
                placeholder="URL image" className={inputClass} />
              {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
              <button type="submit" disabled={isActionLoading}
                className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {isActionLoading ? "Modification..." : "Enregistrer les modifications"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modale : Ajouter Promo */}
      {showPromoModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl">
            <div className="flex justify-between items-center p-4 border-b dark:border-zinc-800">
              <h2 className="text-lg font-bold">Appliquer une promotion</h2>
              <button onClick={() => setShowPromoModal(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handlePromo} className="p-5 space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Produit : <strong>{selectedProduct.nomProduit}</strong><br />
                Prix actuel : <strong>{selectedProduct.prix} TND</strong>
              </p>
              <input type="number" step="0.01" min="0" value={promoPrice}
                onChange={(e) => setPromoPrice(e.target.value)}
                placeholder="Nouveau prix promo (TND) *" required
                className={inputClass} />
              {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
              <button type="submit" disabled={isActionLoading || !promoPrice}
                className="w-full py-2.5 bg-yellow-500 text-white font-semibold rounded-lg hover:bg-yellow-600 disabled:opacity-50">
                {isActionLoading ? "Application..." : "Appliquer la promo"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modale : Confirmer Suppression */}
      {showDeleteConfirm && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-6 space-y-4">
            <h2 className="text-lg font-bold">Confirmer la suppression</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Voulez-vous désactiver{" "}
              <strong className="text-gray-900 dark:text-white">
                {selectedProduct.nomProduit}
              </strong>{" "}?
              <br />
              <span className="text-xs text-gray-400">
                (Le produit reste en base de données — soft delete)
              </span>
            </p>
            {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 bg-gray-100 dark:bg-zinc-800 font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700">
                Annuler
              </button>
              <button onClick={handleDelete} disabled={isActionLoading}
                className="flex-1 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50">
                {isActionLoading ? "..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
