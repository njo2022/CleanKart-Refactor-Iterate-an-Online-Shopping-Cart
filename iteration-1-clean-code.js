// ========================================
// ITÉRATION 1 - REFACTORISATION CLEAN CODE
// ========================================
// Améliorations apportées :
// ✅ Renommage de toutes les variables avec noms descriptifs en français
// ✅ Extraction de la logique dupliquée dans des méthodes privées
// ✅ Création de classes séparées (Produit, ArticlePanier)
// ✅ Séparation des responsabilités
// ✅ Validation robuste

// ========================================
// CLASSE PRODUIT
// ========================================
class Produit {
    constructor(nom, prix, categorie) {
        this.validerProduit(nom, prix, categorie);
        this.nom = nom;
        this.prix = prix;
        this.categorie = categorie;
    }

    validerProduit(nom, prix, categorie) {
        if (!nom || typeof nom !== 'string') {
            throw new Error('Le nom du produit est invalide');
        }
        if (!prix || prix <= 0) {
            throw new Error('Le prix doit être supérieur à 0');
        }
        if (!categorie || typeof categorie !== 'string') {
            throw new Error('La catégorie est invalide');
        }
    }

    obtenirTauxRemiseCategorie() {
        const remises_par_categorie = {
            'electronique': 0.10,
            'vetement': 0.15,
            'alimentaire': 0.05
        };
        return remises_par_categorie[this.categorie] || 0;
    }
}

// ========================================
// CLASSE ARTICLE PANIER
// ========================================
class ArticlePanier {
    constructor(produit, qte) {
        this.validerQuantite(qte);
        this.produit = produit;
        this.qte = qte;
    }

    validerQuantite(qte) {
        if (!qte || qte <= 0 || !Number.isInteger(qte)) {
            throw new Error('La quantité doit être un entier positif');
        }
    }

    modifierQuantite(nouvelle_qte) {
        this.validerQuantite(nouvelle_qte);
        this.qte = nouvelle_qte;
    }

    calculerPrixUnitaireAvecRemise(taux_remise_client) {
        let prix_avec_remise_client = this.produit.prix * (1 - taux_remise_client);
        let taux_remise_categorie = this.produit.obtenirTauxRemiseCategorie();
        let prix_final = prix_avec_remise_client * (1 - taux_remise_categorie);
        return prix_final;
    }

    calculerSousTotal(taux_remise_client) {
        return this.calculerPrixUnitaireAvecRemise(taux_remise_client) * this.qte;
    }
}

// ========================================
// CLASSE PANIER
// ========================================
class Panier {
    constructor() {
        this.articles = [];
        this.type_client = 'normal';
    }

    // Méthode privée pour obtenir le taux de remise selon le type de client
    _obtenirTauxRemiseClient() {
        const remises_par_type = {
            'vip': 0.20,
            'noel': 0.25,
            'black_friday': 0.40,
            'normal': 0
        };
        return remises_par_type[this.type_client] || 0;
    }

    // Méthode privée pour trouver un article dans le panier
    _trouverArticle(nom_produit) {
        return this.articles.find(article => article.produit.nom === nom_produit);
    }

    // Méthode privée pour calculer le total
    _calculerTotal() {
        const taux_remise = this._obtenirTauxRemiseClient();
        return this.articles.reduce((total, article) => {
            return total + article.calculerSousTotal(taux_remise);
        }, 0);
    }

    ajouterProduit(nom, prix, qte, categorie) {
        const produit = new Produit(nom, prix, categorie);
        const article = new ArticlePanier(produit, qte);
        this.articles.push(article);
        console.log(`✓ Produit ajouté : ${nom} - ${qte} x ${prix}Fcfa`);
    }

    retirerProduit(nom_produit) {
        const index = this.articles.findIndex(article => article.produit.nom === nom_produit);
        if (index === -1) {
            throw new Error(`Produit "${nom_produit}" non trouvé dans le panier`);
        }
        this.articles.splice(index, 1);
        console.log(`✓ Produit retiré : ${nom_produit}`);
    }

    modifierQuantite(nom_produit, nouvelle_qte) {
        const article = this._trouverArticle(nom_produit);
        if (!article) {
            throw new Error(`Produit "${nom_produit}" non trouvé dans le panier`);
        }
        article.modifierQuantite(nouvelle_qte);
        console.log(`✓ Quantité mise à jour : ${nom_produit} -> ${nouvelle_qte}`);
    }

    changerTypeClient(nouveau_type) {
        const types_valides = ['normal', 'vip', 'noel', 'black_friday'];
        if (!types_valides.includes(nouveau_type)) {
            throw new Error(`Type de client invalide : ${nouveau_type}`);
        }
        this.type_client = nouveau_type;
        console.log(`✓ Type de client changé : ${nouveau_type}`);
    }

    obtenirTotal() {
        return this._calculerTotal();
    }

    afficher() {
        console.log('\n=== DÉTAILS DU PANIER ===');
        console.log(`Type de client : ${this.type_client}`);
        console.log('─────────────────────────');
        
        const taux_remise = this._obtenirTauxRemiseClient();
        this.articles.forEach(article => {
            const prix_unitaire = article.calculerPrixUnitaireAvecRemise(taux_remise);
            const sous_total = article.calculerSousTotal(taux_remise);
            console.log(`${article.produit.nom}`);
            console.log(`  ${article.qte} x ${prix_unitaire.toFixed(2)}Fcfa = ${sous_total.toFixed(2)}Fcfa`);
        });
        
        console.log('─────────────────────────');
        console.log(`TOTAL : ${this.obtenirTotal().toFixed(2)}Fcfa`);
        console.log('═════════════════════════\n');
    }
}

// ========================================
// TESTS DE LA VERSION REFACTORISÉE
// ========================================

console.log('\n╔═══════════════════════════════════════════════╗');
console.log('║  ITÉRATION 1 - VERSION CLEAN CODE            ║');
console.log('╚═══════════════════════════════════════════════╝\n');

try {
    const panier = new Panier();

    console.log('--- Test 1 : Ajout de produits ---');
    panier.ajouterProduit('Laptop', 1000, 1, 'electronique');
    panier.ajouterProduit('T-shirt', 20, 3, 'vetement');
    panier.ajouterProduit('Pommes', 5, 2, 'alimentaire');
    panier.afficher();

    console.log('--- Test 2 : Changement en client VIP ---');
    panier.changerTypeClient('vip');
    panier.afficher();

    console.log('--- Test 3 : Mise à jour de quantité ---');
    panier.modifierQuantite('T-shirt', 5);
    panier.afficher();

    console.log('--- Test 4 : Suppression de produit ---');
    panier.retirerProduit('Pommes');
    panier.afficher();

    console.log('--- Test 5 : Validation des erreurs ---');
    try {
        panier.ajouterProduit('', -10, 0, '');
    } catch (e) {
        console.log(`✓ Erreur capturée : ${e.message}`);
    }

    try {
        panier.retirerProduit('Produit Inexistant');
    } catch (e) {
        console.log(`✓ Erreur capturée : ${e.message}`);
    }

} catch (erreur) {
    console.error('❌ Erreur :', erreur.message);
}

console.log('\n✅ ITÉRATION 1 TERMINÉE - Code propre et lisible');
