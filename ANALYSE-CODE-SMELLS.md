# Analyse des Code Smells - Version Brute

## 1. Violations des Principes Clean Code

### 1.1 Noms de Variables Cryptiques
❌ **Problème identifié :**
- `S` : Nom de classe incompréhensible
- `a` : Devrait être `articles` ou `panier`
- `b` : Devrait être `prix_total` ou `total`
- `x` : Devrait être `type_client`
- `p` : Devrait être `prix`
- `q` : Devrait être `quantite` ou `qte`
- `n` : Devrait être `nom`
- `pp` : Devrait être `prix_avec_remise`
- `d` : Devrait être `taux_remise`

**Impact :** Code illisible et impossible à maintenir sans documentation.

---

### 1.2 Méthodes Trop Longues
❌ **Problème identifié :**
- `addP()` : 40+ lignes avec multiples responsabilités
  - Validation
  - Calcul de remise par catégorie
  - Calcul de remise par type client
  - Ajout au panier
  - Recalcul du total

**Impact :** Violation du principe de responsabilité unique (SRP).

---

### 1.3 Duplication de Code Massive
❌ **Problème identifié :**
Le calcul du total est dupliqué **4 fois** :
1. Dans `addP()`
2. Dans `removeP()`
3. Dans `updateQ()`
4. Dans `changeT()`

**Code dupliqué :**
```javascript
this.b = 0;
for (let i = 0; i < this.a.length; i++) {
    let item = this.a[i];
    let itemP = item.pp;
    if (item.d > 0) {
        itemP = itemP - (itemP * item.d);
    }
    this.b += itemP * item.q;
}
```

**Impact :** Si la logique de calcul change, il faut modifier 4 endroits différents.

---

### 1.4 Logique Métier Codée en Dur
❌ **Problème identifié :**

**Remises par catégorie (dupliquée 2 fois) :**
```javascript
if (c === "electronique") {
    d = 0.1;
} else if (c === "vetement") {
    d = 0.15;
} else if (c === "alimentaire") {
    d = 0.05;
}
```

**Remises par type de client (dupliquée 2 fois) :**
```javascript
if (this.x === "vip") {
    pp = p - (p * 0.2);
} else if (this.x === "noel") {
    pp = p - (p * 0.25);
} else if (this.x === "black_friday") {
    pp = p - (p * 0.4);
}
```

**Impact :** 
- Impossible d'ajouter facilement de nouvelles stratégies de remise
- Violation du principe Ouvert/Fermé (OCP)

---

### 1.5 Classe Géante (God Object)
❌ **Problème identifié :**
La classe `S` a **trop de responsabilités** :
- Gestion du panier
- Calcul des remises
- Calcul des totaux
- Notification (observateurs)
- Affichage
- Validation

**Impact :** Couplage fort, impossible à tester unitairement.

---

### 1.6 Absence de Séparation des Préoccupations
❌ **Problème identifié :**
- Logique métier mélangée avec la présentation (`console.log`)
- Aucune abstraction pour les produits
- Aucune abstraction pour les remises
- Pas de couche de service

---

### 1.7 Pas de Validation Robuste
❌ **Problème identifié :**
```javascript
if (!n || !p || !q) {
    console.log("Erreur!");
    return;
}
```
- Message d'erreur non descriptif
- Pas de gestion d'exceptions
- Pas de validation de type (prix négatif, quantité négative, etc.)

---

### 1.8 Système d'Observation Non Fonctionnel
❌ **Problème identifié :**
```javascript
notify(produit, oldP, newP) {
    for (let i = 0; i < this.obs.length; i++) {
        console.log("NOTIFICATION: " + produit + " prix changé de " + oldP + " à " + newP);
    }
}
```
- Les observateurs ne sont jamais appelés
- Pas d'interface pour les observateurs
- Code mort (`sub()` n'est pas utilisé)

---

### 1.9 Inefficacité Algorithmique
❌ **Problème identifié :**
`changeT()` recalcule **tous les prix** et le total alors qu'on pourrait recalculer à la demande.

---

### 1.10 Absence Totale de Tests
❌ **Problème identifié :**
Aucun test unitaire, seulement des `console.log` manuels.

---

## 2. Design Patterns Manquants

### 2.1 Pattern Stratégie (Strategy)
**Besoin identifié :** 
Gérer différents types de calculs de remise de manière flexible.

**Problème actuel :**
Multiples `if/else` pour les remises VIP, Noël, Black Friday.

---

### 2.2 Pattern Observateur (Observer)
**Besoin identifié :**
Notifier les utilisateurs lors d'un changement de prix.

**Problème actuel :**
Implémentation incomplète et non fonctionnelle.

---

### 2.3 Pattern Monteur (Builder)
**Besoin identifié :**
Créer des objets Produit complexes de manière flexible.

**Problème actuel :**
Les produits sont créés avec des objets littéraux anonymes.

---

## 3. Violations des Principes SOLID

| Principe | Violation | Exemple |
|----------|-----------|---------|
| **S**ingle Responsibility | ✗ | Classe `S` fait tout |
| **O**pen/Closed | ✗ | Modification requise pour ajouter une remise |
| **L**iskov Substitution | ✗ | Pas d'héritage/interfaces |
| **I**nterface Segregation | ✗ | Pas d'interfaces |
| **D**ependency Inversion | ✗ | Dépendances concrètes en dur |

---

## 4. Priorités de Refactorisation

### Phase 1 - Nettoyage Initial (Clean Code)
1. ✅ Renommer toutes les variables
2. ✅ Extraire les méthodes dupliquées
3. ✅ Créer des classes pour Produit, Article
4. ✅ Séparer les responsabilités

### Phase 2 - Design Patterns
1. ✅ Implémenter Strategy pour les remises
2. ✅ Implémenter Observer pour les notifications
3. ✅ Implémenter Builder pour les Produits

### Phase 3 - Tests et Documentation
1. ✅ Tests unitaires
2. ✅ Documentation API
3. ✅ Rapport final

---

## 5. Métriques de Complexité (Estimées)

| Métrique | Valeur Actuelle | Objectif |
|----------|----------------|----------|
| Cyclomatic Complexity | ~15 | < 5 |
| Lines per Method | ~30 | < 20 |
| Code Duplication | ~40% | < 5% |
| Test Coverage | 0% | > 80% |
| Nombre de classes | 1 | 8+ |

---

**Conclusion :** Le code nécessite une refactorisation complète pour être maintenable et extensible.
