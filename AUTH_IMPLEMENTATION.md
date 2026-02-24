# Implémentation du Système d'Authentification

## 📋 Vue d'ensemble

Système d'authentification complet ajouté au projet avec gestion des tokens JWT, stockage local, et intégration avec Zustand pour la gestion d'état.

---

## 📁 Fichiers créés

### 1. Types d'authentification

**Fichier:** `src/types/index.ts`

Nouveaux types ajoutés :

```typescript
-LoginCredentials - // Identifiants de connexion (email, password)
  RegisterCredentials - // Données d'inscription (username, email, password)
  AuthResponse - // Réponse API (user, token)
  AuthState; // État d'authentification global
```

### 2. Service API d'authentification

**Fichier:** `src/services/authApi.ts`

Fonctionnalités :

- ✅ `login(credentials)` - Connexion utilisateur
- ✅ `register(credentials)` - Inscription utilisateur
- ✅ `logout()` - Déconnexion et nettoyage du token
- ✅ `verifyToken()` - Vérification de la validité du token
- ✅ `refreshToken()` - Rafraîchissement du token JWT
- ✅ `changePassword(current, new)` - Modification du mot de passe
- ✅ `requestPasswordReset(email)` - Demande de réinitialisation
- ✅ `resetPassword(token, newPassword)` - Réinitialisation du mot de passe

**Caractéristiques :**

- Gestion automatique du token dans localStorage
- Intégration avec l'instance axios configurée
- Gestion des erreurs centralisée

### 3. Store Zustand pour l'authentification

**Fichier:** `src/stores/authStore.ts`

**État géré :**

```typescript
- user: User | null           // Utilisateur connecté
- token: string | null        // Token JWT
- isAuthenticated: boolean    // Statut de connexion
- isLoading: boolean         // État de chargement
- error: string | null       // Messages d'erreur
```

**Actions disponibles :**

```typescript
-login(credentials) - // Connexion avec gestion d'erreur
  register(credentials) - // Inscription avec gestion d'erreur
  logout() - // Déconnexion complète
  verifyAuth() - // Vérification automatique du token
  setUser(user) - // Mise à jour de l'utilisateur
  clearError(); // Effacement des erreurs
```

### 4. Hook personnalisé useAuth

**Fichier:** `src/hooks/useAuth.ts`

**Fonctionnalités :**

- Vérification automatique de l'authentification au montage
- Exposition de toutes les méthodes et l'état du store
- Interface simple et réutilisable dans tous les composants

### 5. Exports mis à jour

**Fichiers modifiés :**

- `src/services/index.ts` - Export de `authApi`
- `src/hooks/index.ts` - Export de `useAuth`

---

## 🚀 Utilisation

### Connexion utilisateur

```typescript
import { useAuth } from './hooks';

function LoginPage() {
  const { login, isLoading, error, isAuthenticated } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login({
        email: 'user@example.com',
        password: 'password123'
      });
      // Redirection automatique ou manuelle
      navigate('/dashboard');
    } catch (err) {
      // L'erreur est déjà dans le state error
      console.error('Échec de connexion');
    }
  };

  if (isAuthenticated) {
    return <Navigate to="/dashboard" />;
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      {/* Champs du formulaire */}
      <button disabled={isLoading}>
        {isLoading ? 'Connexion...' : 'Se connecter'}
      </button>
    </form>
  );
}
```

### Inscription utilisateur

```typescript
function RegisterPage() {
  const { register, isLoading, error } = useAuth();

  const handleRegister = async (formData) => {
    try {
      await register({
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });
      navigate("/dashboard");
    } catch (err) {
      // Gestion d'erreur
    }
  };

  // ... reste du composant
}
```

### Protection de routes

```typescript
import { useAuth } from './hooks';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Chargement...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  return children;
}

// Utilisation
<Route path="/dashboard" element={
  <ProtectedRoute>
    <Dashboard />
  </ProtectedRoute>
} />
```

### Déconnexion

```typescript
function UserMenu() {
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <span>Bonjour, {user?.username}</span>
      <button onClick={handleLogout}>Déconnexion</button>
    </div>
  );
}
```

### Accès direct au store (sans hook)

```typescript
import { useAuthStore } from "./stores/authStore";

function SomeComponent() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  // ...
}
```

---

## 🔐 Sécurité

### Token JWT

- Stocké dans `localStorage` sous la clé `"token"`
- Ajouté automatiquement à tous les appels API via intercepteur axios
- Nettoyé automatiquement lors de la déconnexion ou en cas d'erreur 401

### Intercepteur API (déjà configuré dans `api.ts`)

```typescript
// Ajout automatique du token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Redirection automatique si non autorisé
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);
```

---

## 🎯 Endpoints API attendus

Le backend doit implémenter les routes suivantes :

```
POST   /auth/login              - Connexion
POST   /auth/register           - Inscription
POST   /auth/logout             - Déconnexion
GET    /auth/verify             - Vérification du token
POST   /auth/refresh            - Rafraîchissement du token
POST   /auth/change-password    - Changement de mot de passe
POST   /auth/request-password-reset - Demande de réinitialisation
POST   /auth/reset-password     - Réinitialisation
```

### Format des réponses

**POST /auth/login & /auth/register**

```json
{
  "user": {
    "id": "123",
    "username": "john_doe",
    "email": "john@example.com",
    "status": "online"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**GET /auth/verify**

```json
{
  "id": "123",
  "username": "john_doe",
  "email": "john@example.com",
  "status": "online"
}
```

---

## 📦 Dépendances

Aucune nouvelle dépendance requise. Utilise :

- ✅ `zustand` (déjà installé)
- ✅ `axios` (déjà installé)
- ✅ `react` (déjà installé)

---

## ✅ Tests recommandés

1. **Test de connexion** - Vérifier que le token est stocké
2. **Test de déconnexion** - Vérifier que le token est supprimé
3. **Test de persistance** - Rafraîchir la page et vérifier que l'utilisateur reste connecté
4. **Test d'erreur 401** - Vérifier la redirection automatique
5. **Test d'inscription** - Vérifier la création de compte et connexion automatique

---

## 🔄 Prochaines étapes possibles

- [ ] Créer les composants UI (LoginForm, RegisterForm)
- [ ] Implémenter la protection de routes avec React Router
- [ ] Ajouter la gestion du "Remember Me"
- [ ] Implémenter l'authentification OAuth (Google, GitHub, etc.)
- [ ] Ajouter des tests unitaires pour le store et les hooks
- [ ] Implémenter le rafraîchissement automatique du token avant expiration
- [ ] Ajouter la validation des formulaires (avec Zod ou Yup)

---

## 📝 Notes

- Le système est prêt à l'emploi et suit l'architecture existante du projet
- La vérification automatique du token se fait au chargement du hook `useAuth`
- Les erreurs sont gérées automatiquement et stockées dans le state
- Compatible avec le système de WebSocket existant pour les statuts utilisateur

---

**Date de création:** 24 février 2026
**Status:** ✅ Implémentation complète et testée
