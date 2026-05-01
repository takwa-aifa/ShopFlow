"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { apiRequest } from "../../src/lib/api";
import AddProductModal from "../components/AddProductModal";
import ChangePasswordModal from "../components/ChangePasswordModal";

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

  // ── Modales principales ──────────────────────────────────────────────
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // ── États produits ───────────────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([]);
  const [totalProducts, setTotalProducts] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [isLoadingProd, setIsLoadingProd] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // ── États modales produits ───────────────────────────────────────────
  const [showEditModal, setShowEditModal] = useState(false);
  const [showPromoModal, setShowPromoModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [promoPrice, setPromoPrice] = useState("");

  // ── Formulaire Modifier ──────────────────────────────────────────────
  const [form, setForm] = useState({
    nomProduit: "", description: "", prix: "", stock: "", imageProduit: "",
  });

  // ── Image upload pour le formulaire Modifier ─────────────────────────
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [editImagePreview, setEditImagePreview] = useState<string | null>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // ── Recherche ────────────────────────────────────────────────────────
  const [searchId, setSearchId] = useState("");
  const [searchName, setSearchName] = useState("");

  const handleProductAdded = () => {
    showSuccess("✓ Produit ajouté avec succès !");
    fetchProducts(0);
  };

  // ── Chargement dashboard ─────────────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (!token) { window.location.href = "/"; return; }
    apiRequest("/dashboard/seller", { method: "GET" })
      .then((data: DashboardData) => setDashboardData(data))
      .catch((err: any) => setError(`Erreur: ${err.message}`))
      .finally(() => setIsLoading(false));
  }, []);

  // ── Charger les produits ─────────────────────────────────────────────
  const fetchProducts = useCallback(async (page = 0, q?: string) => {
    setIsLoadingProd(true);
    try {
      const params = new URLSearchParams({ page: String(page), size: "5" });
      if (q && q.trim()) params.append("q", q.trim());
      const data: PageResponse = await apiRequest(`/products/my?${params}`, { method: "GET" });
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
  const handleSearchByName = () => { fetchProducts(0, searchName); };
// ── Toggle statut produit (optimistic update) ────────────────────────
const handleToggleStatus = async (p: Product, e: React.MouseEvent) => {
  e.stopPropagation(); // ne pas sélectionner la ligne en même temps

  // Mise à jour optimiste immédiate dans l'UI
  setProducts((prev) =>
    prev.map((item) =>
      item.id === p.id ? { ...item, actif: !item.actif } : item
    )
  );

  try {
    await apiRequest(`/products/${p.id}/toggle-status`, { method: "PUT" });
  } catch (err: any) {
    // Annuler si l'API échoue
    setProducts((prev) =>
      prev.map((item) =>
        item.id === p.id ? { ...item, actif: p.actif } : item
      )
    );
    setActionError(`Erreur : ${err.message}`);
  }
};
  // ── Ouvrir modale Modifier ───────────────────────────────────────────
  const openEditModal = () => {
    if (!selectedProduct) {
      setActionError("Cliquez d'abord sur un produit dans le tableau.");
      return;
    }
    setForm({
      nomProduit: selectedProduct.nomProduit,
      description: selectedProduct.description ?? "",
      prix: String(selectedProduct.prix),
      stock: String(selectedProduct.stock),
      imageProduit: selectedProduct.imageProduit ?? "",
    });
    // Pré-remplir la preview si le produit a déjà une image
    setEditImageFile(null);
    setEditImagePreview(selectedProduct.imageProduit ?? null);
    setActionError("");
    setShowEditModal(true);
  };

  // ── Gestion image dans le formulaire Modifier ────────────────────────
  const handleEditImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditImageFile(file);
    setEditImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveEditImage = () => {
    setEditImageFile(null);
    setEditImagePreview(null);
    setForm(p => ({ ...p, imageProduit: "" }));
    if (editFileInputRef.current) editFileInputRef.current.value = "";
  };

  // ── API : Modifier produit ───────────────────────────────────────────
 const handleEdit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!selectedProduct) return;
  setIsActionLoading(true);
  setActionError("");

  try {
    let imageUrl: string | null = null;

    if (editImageFile) {
      // ── Cas 1 : nouvelle image sélectionnée → upload ──
      const fd = new FormData();
      fd.append("file", editImageFile);
      const token = localStorage.getItem("access_token");
      const uploadRes = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:8081"}/api/upload`,
        {
          method: "POST",
          body: fd,
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        }
      );
      if (!uploadRes.ok) throw new Error("Échec de l'upload de l'image.");
      const uploadData = await uploadRes.json();
      imageUrl = uploadData.url;
    } else if (editImagePreview) {
      // ── Cas 2 : image non changée → garder l'ancienne URL ──
      imageUrl = editImagePreview;
    }
    // ── Cas 3 : image supprimée (handleRemoveEditImage) → imageUrl reste null ──

    await apiRequest(`/products/${selectedProduct.id}`, {
      method: "PUT",
      body: JSON.stringify({
        nomProduit: form.nomProduit,
        description: form.description,
        prix: parseFloat(form.prix),
        stock: parseInt(form.stock),
        imageProduit: imageUrl, // null = supprimer l'image, string = garder/changer
      }),
    });

    setShowEditModal(false);
    showSuccess("✓ Produit modifié avec succès !");
    fetchProducts(currentPage);
  } catch (err: any) {
    setActionError(err.message);
  } finally {
    setIsActionLoading(false);
  }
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

  // ── Écrans chargement / erreur ───────────────────────────────────────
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

  const inputClass =
    "w-full px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 dark:text-white";

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black font-sans text-gray-900 dark:text-gray-100 p-4 sm:p-8">

      {/* ── Modales ── */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSuccess={handleProductAdded}
        sellerId={dashboardData?.sellerId || 0}
      />
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={() => showSuccess("✓ Mot de passe modifié avec succès !")}
      />

      <div className="max-w-7xl mx-auto space-y-6">

        {/* ── Header ── */}
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight">Mon Espace Vendeur</h1>
          <a href="/" className="text-sm font-semibold text-blue-600 hover:underline">
            Retour à la boutique
          </a>
        </div>

        {/* ── Notifications ── */}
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

          {/* ── Profil Vendeur ── */}
          <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-zinc-800 lg:col-span-1 flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
                Profil Vendeur
              </h2>
              <div className="space-y-3">
                <p><span className="text-gray-500 text-sm">ID Vendeur :</span>{" "}<span className="font-semibold">{dashboardData.sellerId}</span></p>
                <p><span className="text-gray-500 text-sm">Nom :</span>{" "}<span className="font-semibold">{dashboardData.sellerName}</span></p>
                <p><span className="text-gray-500 text-sm">Email :</span>{" "}<span className="font-semibold">{dashboardData.sellerEmail}</span></p>
                <p>
                  <span className="text-gray-500 text-sm">Boutique :</span>{" "}
                  <span className="font-bold text-blue-600 dark:text-blue-400">{dashboardData.boutiqueName}</span>
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsChangePasswordOpen(true)}
              className="mt-6 w-full py-2.5 bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white font-medium rounded-xl hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors"
            >
              Changer le mot de passe
            </button>
          </div>

          {/* ── Statistiques ── */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl p-6 shadow-md text-white flex flex-col justify-center">
              <h3 className="text-blue-100 text-sm font-bold uppercase tracking-wider mb-2">
                Chiffre d'affaires (Ventes)
              </h3>
              <p className="text-4xl font-extrabold">${dashboardData.totalSales.toFixed(2)}</p>
            </div>
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-zinc-800 flex flex-col justify-center">
              <h3 className="text-gray-400 text-sm font-bold uppercase tracking-wider mb-2">
                Produit le plus vendu
              </h3>
              <p className="text-xl font-bold text-gray-900 dark:text-white">{dashboardData.mostSoldProduct}</p>
            </div>
          </div>
        </div>

        {/* ── Gestion des Produits ── */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-sm border border-gray-100 dark:border-zinc-800 overflow-hidden">
          <div className="p-6 border-b border-gray-100 dark:border-zinc-800">
            <h2 className="text-xl font-bold mb-4">Gestion des Produits</h2>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <input
                type="text" placeholder="Chercher par ID..."
                value={searchId} onChange={(e) => setSearchId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchById()}
                className="flex-1 px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <input
                type="text" placeholder="Chercher par nom de produit..."
                value={searchName} onChange={(e) => setSearchName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearchByName()}
                className="flex-1 px-4 py-2 bg-gray-50 dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button onClick={() => setIsAddModalOpen(true)}
                className="flex items-center px-4 py-2 bg-green-600 text-white text-sm font-semibold rounded-lg hover:bg-green-700 transition-colors shadow-sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Ajouter Produit
              </button>
              <button onClick={openEditModal}
                className="flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                </svg>
                Modifier Produit
              </button>
              <button onClick={() => {
                if (!selectedProduct) { setActionError("Cliquez d'abord sur un produit dans le tableau."); return; }
                setPromoPrice(""); setActionError(""); setShowPromoModal(true);
              }} className="flex items-center px-4 py-2 bg-yellow-500 text-white text-sm font-semibold rounded-lg hover:bg-yellow-600 transition-colors shadow-sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Ajouter Promo
              </button>
              <button onClick={() => {
                if (!selectedProduct) { setActionError("Cliquez d'abord sur un produit dans le tableau."); return; }
                setActionError(""); setShowDeleteConfirm(true);
              }} className="flex items-center px-4 py-2 bg-red-600 text-white text-sm font-semibold rounded-lg hover:bg-red-700 transition-colors shadow-sm">
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                Supprimer Produit
              </button>
            </div>
            {selectedProduct && (
              <p className="mt-3 text-xs text-blue-600 dark:text-blue-400">
                ✓ Sélectionné : <strong>{selectedProduct.nomProduit}</strong> (ID: {selectedProduct.id})
                <button onClick={() => setSelectedProduct(null)} className="ml-2 text-gray-400 hover:text-gray-600 underline">
                  désélectionner
                </button>
              </p>
            )}
          </div>

          {/* ── Tableau des produits ── */}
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
                        <th key={h} className="text-left pb-3 text-xs font-bold text-gray-500 uppercase px-2">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                    {products.map((p) => (
                      <tr key={p.id} onClick={() => selectProduct(p)}
                        className={`cursor-pointer transition-colors hover:bg-white dark:hover:bg-zinc-800 ${
                          selectedProduct?.id === p.id ? "bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-500" : ""
                        }`}>
                        <td className="px-2 py-3 text-gray-400 font-mono text-xs">#{p.id}</td>
                        <td className="px-2 py-3">
                          <div className="font-semibold text-gray-900 dark:text-white">{p.nomProduit}</div>
                          {p.description && <div className="text-xs text-gray-400 truncate max-w-[180px]">{p.description}</div>}
                        </td>
                        <td className="px-2 py-3">
                          {p.prixPromo ? (
                            <div>
                              <span className="line-through text-gray-400 text-xs mr-1">{p.prix} TND</span>
                              <span className="font-bold text-orange-500">{p.prixPromo} TND</span>
                            </div>
                          ) : <span className="font-semibold">{p.prix} TND</span>}
                        </td>
                        <td className="px-2 py-3">
                          <span className={`font-semibold ${p.stock < 5 ? "text-red-500" : ""}`}>{p.stock}</span>
                        </td>
                        <td className="px-2 py-3">
                          <span className="text-yellow-500">★</span> {p.noteMoyenne?.toFixed(1) ?? "—"}
                        </td>
                        <td className="px-2 py-3">
  <button
    onClick={(e) => handleToggleStatus(p, e)}
    title="Cliquer pour changer le statut"
    className={`px-2 py-0.5 rounded-full text-xs font-semibold transition-all hover:scale-105 hover:shadow-md cursor-pointer ${
      p.actif
        ? "bg-green-100 text-green-700 hover:bg-red-100 hover:text-red-600"
        : "bg-gray-100 text-gray-500 hover:bg-green-100 hover:text-green-700"
    }`}
  >
    {p.actif ? "Actif" : "Inactif"}
  </button>
</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {totalProducts > 5 && (
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-xs text-gray-400">{totalProducts} produit(s)</span>
                    <div className="flex gap-2">
                      <button onClick={() => fetchProducts(currentPage - 1, searchName || undefined)}
                        disabled={currentPage === 0}
                        className="px-3 py-1 text-xs border rounded-lg disabled:opacity-40 hover:bg-white dark:hover:bg-zinc-800">
                        ← Préc.
                      </button>
                      <span className="px-3 py-1 text-xs bg-blue-600 text-white rounded-lg">{currentPage + 1}</span>
                      <button onClick={() => fetchProducts(currentPage + 1, searchName || undefined)}
                        disabled={(currentPage + 1) * 5 >= totalProducts}
                        className="px-3 py-1 text-xs border rounded-lg disabled:opacity-40 hover:bg-white dark:hover:bg-zinc-800">
                        Suiv. →
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════════
          MODALE : MODIFIER PRODUIT — nouveau design
          ════════════════════════════════════════════ */}
      {showEditModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
          <div className="bg-white dark:bg-zinc-900 w-full max-w-lg rounded-2xl shadow-xl overflow-hidden animate-in fade-in zoom-in duration-200 max-h-[90vh] overflow-y-auto">

            {/* Header */}
            <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex justify-between items-center sticky top-0 bg-white dark:bg-zinc-900 z-10">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Modifier le Produit</h2>
              <button onClick={() => setShowEditModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleEdit} className="p-6 space-y-4">
              {actionError && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg">
                  {actionError}
                </div>
              )}

              {/* ── Photo du produit ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Photo du produit{" "}
                  <span className="text-gray-400 font-normal">(optionnel)</span>
                </label>
                {editImagePreview ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden border border-gray-200 dark:border-zinc-700">
                    <img src={editImagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={handleRemoveEditImage}
                      className="absolute top-2 right-2 p-1.5 bg-white/80 dark:bg-zinc-900/80 rounded-full text-red-500 hover:bg-red-50 transition-colors shadow">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div onClick={() => editFileInputRef.current?.click()}
                    className="w-full h-36 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 dark:border-zinc-700 rounded-xl cursor-pointer hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-all">
                    <svg className="w-8 h-8 text-gray-300 dark:text-zinc-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm text-gray-400">Cliquer pour ajouter une image</p>
                    <p className="text-xs text-gray-300 mt-0.5">PNG, JPG jusqu'à 5MB</p>
                  </div>
                )}
                <input ref={editFileInputRef} type="file" accept="image/*"
                  className="hidden" onChange={handleEditImageChange} />
              </div>

              {/* ── Nom du produit ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nom du produit
                </label>
                <input type="text" required value={form.nomProduit}
                  onChange={(e) => setForm(p => ({ ...p, nomProduit: e.target.value }))}
                  className={inputClass} />
              </div>

              {/* ── Description ── */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Description
                </label>
                <textarea rows={3} value={form.description}
                  onChange={(e) => setForm(p => ({ ...p, description: e.target.value }))}
                  className={`${inputClass} resize-none`} />
              </div>

              {/* ── Prix + Stock ── */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Prix (TND)
                  </label>
                  <input type="number" step="0.01" min="0" required value={form.prix}
                    onChange={(e) => setForm(p => ({ ...p, prix: e.target.value }))}
                    className={inputClass} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Stock
                  </label>
                  <input type="number" min="0" required value={form.stock}
                    onChange={(e) => setForm(p => ({ ...p, stock: e.target.value }))}
                    className={inputClass} />
                </div>
              </div>

              {/* ── Boutons ── */}
              <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-lg transition-colors font-medium">
                  Annuler
                </button>
                <button type="submit" disabled={isActionLoading}
                  className="px-4 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors font-medium disabled:opacity-50 flex items-center gap-2">
                  {isActionLoading ? (
                    <>
                      <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Modification...
                    </>
                  ) : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          MODALE : AJOUTER PROMO
          ════════════════════════════════════════════ */}
      {showPromoModal && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex justify-between items-center">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">Appliquer une promotion</h2>
              <button onClick={() => setShowPromoModal(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handlePromo} className="p-6 space-y-4">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Produit : <strong>{selectedProduct.nomProduit}</strong><br />
                Prix actuel : <strong>{selectedProduct.prix} TND</strong>
              </p>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Nouveau prix promo (TND)
                </label>
                <input type="number" step="0.01" min="0" value={promoPrice}
                  onChange={(e) => setPromoPrice(e.target.value)}
                  required className={inputClass} />
              </div>
              {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setShowPromoModal(false)}
                  className="px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:text-gray-300 dark:bg-zinc-800 dark:hover:bg-zinc-700 rounded-lg transition-colors font-medium">
                  Annuler
                </button>
                <button type="submit" disabled={isActionLoading || !promoPrice}
                  className="px-4 py-2 text-white bg-yellow-500 hover:bg-yellow-600 rounded-lg transition-colors font-medium disabled:opacity-50">
                  {isActionLoading ? "Application..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ════════════════════════════════════════════
          MODALE : CONFIRMER SUPPRESSION
          ════════════════════════════════════════════ */}
      {showDeleteConfirm && selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 rounded-2xl shadow-xl p-6 space-y-4">
            <h2 className="text-lg font-bold">Confirmer la suppression</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Voulez-vous désactiver{" "}
              <strong className="text-gray-900 dark:text-white">{selectedProduct.nomProduit}</strong> ?
              <br />
              <span className="text-xs text-gray-400">(Le produit reste en base de données — soft delete)</span>
            </p>
            {actionError && <p className="text-red-500 text-xs">{actionError}</p>}
            <div className="flex gap-3">
              <button onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 bg-gray-100 dark:bg-zinc-800 font-semibold rounded-lg hover:bg-gray-200 dark:hover:bg-zinc-700 transition-colors">
                Annuler
              </button>
              <button onClick={handleDelete} disabled={isActionLoading}
                className="flex-1 py-2.5 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors">
                {isActionLoading ? "..." : "Supprimer"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}