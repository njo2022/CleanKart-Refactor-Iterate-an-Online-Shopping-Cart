// ========================================
// ITÉRATION 2 - PATTERN STRATÉGIE (STRATEGY)
// ========================================
// Améliorations apportées :
// ✅ Remplacement des if/else par le pattern Stratégie
// ✅ Création d'une interface pour les stratégies de remise
// ✅ Respect du principe Ouvert/Fermé (Open/Closed)
// ✅ Facilité d'ajout de nouvelles stratégies sans modifier le code existant

// ========================================
// STRATÉGIES DE REMISE (STRATEGY PATTERN)
// ========================================

// Interface de base pour les stratégies de remise
class StrategieRemise {
    calculerRemise(prix) {
        throw new Error('La méthode calculerRemise doit être implémentée');
    }

    obtenirNom() {
        throw new Error('La méthode obtenirNom doit être implémentée');
    }
}

// Stratégie : Pas de remise (client normal)
class RemiseNormale extends StrategieRemise {
    calculerRemise(prix) {
        return prix;
    }

    obtenirNom() {
        return 'Client Normal';
    }
}

// Stratégie : Remise VIP (20%)
class RemiseVIP extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.80; // 20% de réduction
    }

    obtenirNom() {
        return 'Client VIP (-20%)';
    }
}

// Stratégie : Remise de Noël (25%)
class RemiseNoel extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.75; // 25% de réduction
    }

    obtenirNom() {
        return 'Promo Noël (-25%)';
    }
}

// Stratégie : Remise Black Friday (40%)
class RemiseBlackFriday extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.60; // 40% de réduction
    }

    obtenirNom() {
        return 'Black Friday (-40%)';
    }
}

// Stratégie : Remise Étudiant (15%)
class RemiseEtudiant extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.85; // 15% de réduction
    }

    obtenirNom() {
        return 'Tarif Étudiant (-15%)';
    }
}

// Stratégie : Remise Senior (10%)
class RemiseSenior extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.90; // 10% de réduction
    }

    obtenirNom() {
        return 'Tarif Senior (-10%)';
    }
}

// ========================================
// FABRIQUE DE STRATÉGIES (FACTORY)
// ========================================
class FabriqueStrategieRemise {
    static creerStrategie(type) {
        const strategies = {
            'normal': RemiseNormale,
            'vip': RemiseVIP,
            'noel': RemiseNoel,
            'black_friday': RemiseBlackFriday,
            'etudiant': RemiseEtudiant,
            'senior': RemiseSenior
        };

        const ClasseStrategie = strategies[type];
        if (!ClasseStrategie) {
            throw new Error(`Type de remise inconnu : ${type}`);
        }

        return new ClasseStrategie();
    }

    static typesDisponibles() {
        return ['normal', 'vip', 'noel', 'black_friday', 'etudiant', 'senior'];
    }
}

// ========================================
// CLASSES MÉTIER REFACTORISÉES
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

    // Utilise la stratégie pour calculer le prix avec remise client
    calculerPrixUnitaireAvecRemise(strategie_remise) {
        let prix_avec_remise_client = strategie_remise.calculerRemise(this.produit.prix);
        let taux_remise_categorie = this.produit.obtenirTauxRemiseCategorie();
        let prix_final = prix_avec_remise_client * (1 - taux_remise_categorie);
        return prix_final;
    }

    calculerSousTotal(strategie_remise) {
        return this.calculerPrixUnitaireAvecRemise(strategie_remise) * this.qte;
    }
}

class Panier {
    constructor() {
        this.articles = [];
        this.strategie_remise = new RemiseNormale(); // Stratégie par défaut
    }

    _trouverArticle(nom_produit) {
        return this.articles.find(article => article.produit.nom === nom_produit);
    }

    _calculerTotal() {
        return this.articles.reduce((total, article) => {
            return total + article.calculerSousTotal(this.strategie_remise);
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

    // Nouvelle méthode : Définir la stratégie de remise
    definirStrategieRemise(type_remise) {
        this.strategie_remise = FabriqueStrategieRemise.creerStrategie(type_remise);
        console.log(`✓ Stratégie de remise appliquée : ${this.strategie_remise.obtenirNom()}`);
    }

    obtenirTotal() {
        return this._calculerTotal();
    }

    afficher() {
        console.log('\n╔═══════════════════════════════════════════════╗');
        console.log('║           DÉTAILS DU PANIER                  ║');
        console.log('╚═══════════════════════════════════════════════╝');
        console.log(`Stratégie : ${this.strategie_remise.obtenirNom()}`);
        console.log('─────────────────────────────────────────────────');
        
        this.articles.forEach(article => {
            const prix_unitaire = article.calculerPrixUnitaireAvecRemise(this.strategie_remise);
            const sous_total = article.calculerSousTotal(this.strategie_remise);
            console.log(`${article.produit.nom} (${article.produit.categorie})`);
            console.log(`  ${article.qte} x ${prix_unitaire.toFixed(2)}Fcfa = ${sous_total.toFixed(2)}Fcfa`);
        });
        
        console.log('─────────────────────────────────────────────────');
        console.log(`TOTAL : ${this.obtenirTotal().toFixed(2)}Fcfa`);
        console.log('═════════════════════════════════════════════════\n');
    }
}

// ========================================
// TESTS DU PATTERN STRATÉGIE
// ========================================

console.log('\n╔═══════════════════════════════════════════════╗');
console.log('║  ITÉRATION 2 - PATTERN STRATÉGIE             ║');
console.log('╚═══════════════════════════════════════════════╝\n');

try {
    const panier = new Panier();

    console.log('--- Test 1 : Ajout de produits ---');
    panier.ajouterProduit('Laptop', 1000, 1, 'electronique');
    panier.ajouterProduit('T-shirt', 20, 3, 'vetement');
    panier.ajouterProduit('Pommes', 5, 2, 'alimentaire');
    panier.afficher();

    console.log('--- Test 2 : Application de la stratégie VIP ---');
    panier.definirStrategieRemise('vip');
    panier.afficher();

    console.log('--- Test 3 : Application de la stratégie Black Friday ---');
    panier.definirStrategieRemise('black_friday');
    panier.afficher();

    console.log('--- Test 4 : Application de la stratégie Étudiant ---');
    panier.definirStrategieRemise('etudiant');
    panier.afficher();

    console.log('--- Test 5 : Retour à la stratégie normale ---');
    panier.definirStrategieRemise('normal');
    panier.afficher();

    console.log('--- Test 6 : Liste des stratégies disponibles ---');
    console.log('Stratégies disponibles :', FabriqueStrategieRemise.typesDisponibles());

} catch (erreur) {
    console.error('❌ Erreur :', erreur.message);
}

console.log('\n✅ ITÉRATION 2 TERMINÉE - Pattern Stratégie implémenté');
console.log('📝 Bénéfices : Ajout facile de nouvelles stratégies sans modifier le code existant');
