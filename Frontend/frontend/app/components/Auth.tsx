"use client";

import { useState } from "react";
import { apiRequest } from "../../src/lib/api";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type Role = "CUSTOMER" | "SELLER";

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const [activeRole, setActiveRole] = useState<Role>("CUSTOMER");
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [formData, setFormData] = useState({
    prenom: "",
    nom: "",
    email: "",
    motDePasse: "",
    nomBoutique: "",
    description: "",
    logo: "",
  });

  if (!isOpen) return null;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsLoading(true);
    setErrorMsg("");

    try {
      const endpoint = isLogin
        ? "/auth/login"
        : "/auth/register";

      // This structure matches your User.java and SellerProfile.java
      const payload = isLogin
        ? { email: formData.email, motDePasse: formData.motDePasse }
        : {
<<<<<<< HEAD
          prenom: formData.prenom,
          nom: formData.nom,
          email: formData.email,
          motDePasse: formData.motDePasse,
          role: activeRole, // "CUSTOMER" or "SELLER"
          ...(activeRole === "SELLER" && {
            sellerProfile: {
              nomBoutique: formData.nomBoutique,
              description: formData.description,
              logo: formData.logo,
            },
          }),
        };
=======
            prenom: formData.prenom,
            nom: formData.nom,
            email: formData.email,
            motDePasse: formData.motDePasse,
            role: activeRole, // "CUSTOMER" or "SELLER"
            ...(activeRole === "SELLER" && {
              sellerProfile: {
                nomBoutique: formData.nomBoutique,
                description: formData.description,
                logo: formData.logo,
              },
            }),
          };
>>>>>>> 7ce395f97e89dfd97b5e8080c937b505d85cddd1

      const data = await apiRequest(endpoint, {
        method: "POST",
        body: JSON.stringify(payload),
      });

      // Save tokens (Project requirement mentions access & refresh tokens)
      localStorage.setItem("access_token", data.access_token);
      localStorage.setItem("refresh_token", data.refresh_token);

      onClose();
      window.location.reload(); // Refresh to update UI state
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="w-full sm:max-w-md bg-white dark:bg-zinc-900 rounded-t-2xl sm:rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">

        {/* Header */}

        <div className="flex justify-between items-center p-4 border-b dark:border-zinc-800">
          <h2 className="text-xl font-bold">
            {isLogin
              ? "Connexion"
              : "Inscription"}
          </h2>

          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 dark:hover:bg-zinc-800 rounded-full"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Role Switch */}

        <div className="flex border-b dark:border-zinc-800">
          {(["CUSTOMER", "SELLER"] as Role[]).map((role) => (
            <button
              key={role}
              onClick={() => setActiveRole(role)}
<<<<<<< HEAD
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeRole === role
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500"
                }`}
=======
              className={`flex-1 py-3 text-sm font-semibold transition-colors ${
                activeRole === role
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500"
              }`}
>>>>>>> 7ce395f97e89dfd97b5e8080c937b505d85cddd1
            >
              {role === "CUSTOMER" ? "Client" : "Vendeur"}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
<<<<<<< HEAD
          {/* AJOUTEZ CECI JUSTE EN DESSOUS */}
          {errorMsg && (
            <div className="p-3 text-sm text-red-600 bg-red-100 rounded-lg">
              {errorMsg}
            </div>
          )}

=======
>>>>>>> 7ce395f97e89dfd97b5e8080c937b505d85cddd1
          {/* Registration Fields [cite: 8] */}
          {!isLogin && (
            <div className="grid grid-cols-2 gap-4">
              <input
                name="prenom"
                placeholder="Prénom"
                required
                onChange={
                  handleInputChange
                }
                className="auth-input"
              />

              <input
                name="nom"
                placeholder="Nom"
                required
                onChange={
                  handleInputChange
                }
                className="auth-input"
              />
            </div>
          )}

          <input
            type="email"
            name="email"
            placeholder="Email"
            required
            onChange={
              handleInputChange
            }
            className="auth-input"
          />

          <input
            type="password"
            name="motDePasse"
            placeholder="Mot de passe"
            required
            onChange={
              handleInputChange
            }
            className="auth-input"
          />

          {!isLogin &&
            activeRole ===
              "SELLER" && (
              <div className="pt-4 space-y-4 border-t dark:border-zinc-800">
                <p className="text-xs font-bold uppercase text-gray-500">
                  Infos Boutique
                </p>

                <input
                  name="nomBoutique"
                  placeholder="Nom de la Boutique"
                  required
                  onChange={
                    handleInputChange
                  }
                  className="auth-input"
                />

                <textarea
                  name="description"
                  placeholder="Description"
                  onChange={
                    handleInputChange
                  }
                  className="auth-input h-20"
                />

                <input
                  name="logo"
                  placeholder="URL du Logo"
                  onChange={
                    handleInputChange
                  }
                  className="auth-input"
                />
              </div>
            )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
          >
            {isLoading
              ? "Chargement..."
              : isLogin
              ? "Se connecter"
              : "Créer un compte"}
          </button>

          <p className="text-center text-sm text-gray-500">
            {isLogin
              ? "Pas encore de compte ?"
              : "Déjà inscrit ?"}{" "}
            <button
              type="button"
              onClick={() =>
                setIsLogin(!isLogin)
              }
              className="text-blue-600 font-bold"
            >
              {isLogin
                ? "Créer un compte"
                : "Se connecter"}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}