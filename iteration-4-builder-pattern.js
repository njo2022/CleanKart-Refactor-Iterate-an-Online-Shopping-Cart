// ========================================
// ITÉRATION 4 - PATTERN MONTEUR (BUILDER)
// ========================================
// Améliorations apportées :
// ✅ Construction flexible et fluide d'objets Produit complexes
// ✅ Validation progressive lors de la construction
// ✅ Séparation entre la construction et la représentation
// ✅ Code plus lisible avec l'interface fluide

// ========================================
// PATTERN MONTEUR (BUILDER)
// ========================================

// Classe Produit finale (immutable après construction)
class Produit {
    constructor(builder) {
        this.nom = builder.nom;
        this.prix = builder.prix;
        this.categorie = builder.categorie;
        this.description = builder.description;
        this.marque = builder.marque;
        this.code_barre = builder.code_barre;
        this.poids = builder.poids;
        this.dimensions = builder.dimensions;
        this.stock = builder.stock;
        this.observateurs = [];
    }

    obtenirTauxRemiseCategorie() {
        const remises_par_categorie = {
            'electronique': 0.10,
            'vetement': 0.15,
            'alimentaire': 0.05,
            'livres': 0.08,
            'sport': 0.12
        };
        return remises_par_categorie[this.categorie] || 0;
    }

    // Méthodes pour le pattern Observateur
    ajouterObservateur(observateur) {
        this.observateurs.push(observateur);
    }

    notifierObservateurs(evenement) {
        this.observateurs.forEach(obs => obs.notifier(this, evenement));
    }

    modifierPrix(nouveau_prix) {
        const ancien_prix = this.prix;
        this.prix = nouveau_prix;
        if (nouveau_prix < ancien_prix) {
            this.notifierObservateurs({
                type: 'baisse_prix',
                ancien_prix: ancien_prix,
                nouveau_prix: nouveau_prix
            });
        }
    }

    afficherDetails() {
        console.log('\n╔════════════════════════════════════════╗');
        console.log('║        FICHE PRODUIT                  ║');
        console.log('╚════════════════════════════════════════╝');
        console.log(`Nom          : ${this.nom}`);
        console.log(`Prix         : ${this.prix}Fcfa`);
        console.log(`Catégorie    : ${this.categorie}`);
        if (this.marque) console.log(`Marque       : ${this.marque}`);
        if (this.description) console.log(`Description  : ${this.description}`);
        if (this.code_barre) console.log(`Code-barres  : ${this.code_barre}`);
        if (this.poids) console.log(`Poids        : ${this.poids}kg`);
        if (this.dimensions) console.log(`Dimensions   : ${this.dimensions}`);
        if (this.stock !== undefined) console.log(`Stock        : ${this.stock} unités`);
        console.log('════════════════════════════════════════\n');
    }
}

// Monteur de Produit (Builder)
class MonteurProduit {
    constructor(nom, prix, categorie) {
        // Propriétés obligatoires
        if (!nom || typeof nom !== 'string') {
            throw new Error('Le nom du produit est obligatoire');
        }
        if (!prix || prix <= 0) {
            throw new Error('Le prix doit être supérieur à 0');
        }
        if (!categorie || typeof categorie !== 'string') {
            throw new Error('La catégorie est obligatoire');
        }

        this.nom = nom;
        this.prix = prix;
        this.categorie = categorie;

        // Propriétés optionnelles (valeurs par défaut)
        this.description = null;
        this.marque = null;
        this.code_barre = null;
        this.poids = null;
        this.dimensions = null;
        this.stock = 0;
    }

    // Interface fluide pour la construction

    avecDescription(description) {
        this.description = description;
        return this; // Retourne le monteur pour chaînage
    }

    avecMarque(marque) {
        this.marque = marque;
        return this;
    }

    avecCodeBarre(code_barre) {
        this.code_barre = code_barre;
        return this;
    }

    avecPoids(poids) {
        if (poids <= 0) {
            throw new Error('Le poids doit être positif');
        }
        this.poids = poids;
        return this;
    }

    avecDimensions(longueur, largeur, hauteur) {
        this.dimensions = `${longueur}x${largeur}x${hauteur}cm`;
        return this;
    }

    avecStock(stock) {
        if (stock < 0 || !Number.isInteger(stock)) {
            throw new Error('Le stock doit être un entier positif ou zéro');
        }
        this.stock = stock;
        return this;
    }

    // Méthode finale pour construire le produit
    construire() {
        return new Produit(this);
    }
}

// ========================================
// STRATÉGIES DE REMISE
// ========================================

class StrategieRemise {
    calculerRemise(prix) {
        throw new Error('Méthode abstraite');
    }
    obtenirNom() {
        throw new Error('Méthode abstraite');
    }
}

class RemiseNormale extends StrategieRemise {
    calculerRemise(prix) {
        return prix;
    }
    obtenirNom() {
        return 'Client Normal';
    }
}

class RemiseVIP extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.80;
    }
    obtenirNom() {
        return 'Client VIP (-20%)';
    }
}

class RemiseBlackFriday extends StrategieRemise {
    calculerRemise(prix) {
        return prix * 0.60;
    }
    obtenirNom() {
        return 'Black Friday (-40%)';
    }
}

class FabriqueStrategieRemise {
    static creerStrategie(type) {
        const strategies = {
            'normal': RemiseNormale,
            'vip': RemiseVIP,
            'black_friday': RemiseBlackFriday
        };
        const ClasseStrategie = strategies[type];
        if (!ClasseStrategie) {
            throw new Error(`Type de remise inconnu : ${type}`);
        }
        return new ClasseStrategie();
    }
}

// ========================================
// PATTERN OBSERVATEUR
// ========================================

class Observateur {
    notifier(sujet, evenement) {
        throw new Error('Méthode abstraite');
    }
}

class ClientObservateur extends Observateur {
    constructor(nom, email) {
        super();
        this.nom = nom;
        this.email = email;
    }

    notifier(produit, evenement) {
        if (evenement.type === 'baisse_prix') {
            console.log(`📧 ${this.nom} : "${produit.nom}" est passé de ${evenement.ancien_prix}Fcfa à ${evenement.nouveau_prix}Fcfa`);
        }
    }
}

// ========================================
// CLASSES MÉTIER
// ========================================

class ArticlePanier {
    constructor(produit, qte) {
        this.produit = produit;
        this.qte = qte;
    }

    calculerPrixUnitaireAvecRemise(strategie_remise) {
        let prix_avec_remise_client = strategie_remise.calculerRemise(this.produit.prix);
        let taux_remise_categorie = this.produit.obtenirTauxRemiseCategorie();
        return prix_avec_remise_client * (1 - taux_remise_categorie);
    }

    calculerSousTotal(strategie_remise) {
        return this.calculerPrixUnitaireAvecRemise(strategie_remise) * this.qte;
    }
}

class Panier {
    constructor() {
        this.articles = [];
        this.strategie_remise = new RemiseNormale();
    }

    ajouterProduit(produit, qte) {
        const article = new ArticlePanier(produit, qte);
        this.articles.push(article);
        console.log(`✓ ${produit.nom} ajouté au panier (${qte} unités)`);
    }

    definirStrategieRemise(type_remise) {
        this.strategie_remise = FabriqueStrategieRemise.creerStrategie(type_remise);
        console.log(`✓ Stratégie : ${this.strategie_remise.obtenirNom()}`);
    }

    obtenirTotal() {
        return this.articles.reduce((total, article) => {
            return total + article.calculerSousTotal(this.strategie_remise);
        }, 0);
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
            console.log(`${article.produit.nom}`);
            console.log(`  ${article.qte} x ${prix_unitaire.toFixed(2)}Fcfa = ${sous_total.toFixed(2)}Fcfa`);
        });
        
        console.log('─────────────────────────────────────────────────');
        console.log(`TOTAL : ${this.obtenirTotal().toFixed(2)}Fcfa`);
        console.log('═════════════════════════════════════════════════\n');
    }
}

// ========================================
// TESTS DU PATTERN MONTEUR
// ========================================

console.log('\n╔═══════════════════════════════════════════════╗');
console.log('║  ITÉRATION 4 - PATTERN MONTEUR (BUILDER)    ║');
console.log('╚═══════════════════════════════════════════════╝\n');

try {
    console.log('--- Test 1 : Construction simple d\'un produit ---');
    const produit_simple = new MonteurProduit('Stylo Bic', 1.5, 'fournitures')
        .construire();
    produit_simple.afficherDetails();

    console.log('--- Test 2 : Construction complète d\'un produit électronique ---');
    const laptop = new MonteurProduit('MacBook Pro 16"', 2499, 'electronique')
        .avecMarque('Apple')
        .avecDescription('Ordinateur portable haute performance pour professionnels')
        .avecCodeBarre('194252721179')
        .avecPoids(2.1)
        .avecDimensions(35.79, 24.59, 1.68)
        .avecStock(15)
        .construire();
    laptop.afficherDetails();

    console.log('--- Test 3 : Construction d\'un vêtement ---');
    const tshirt = new MonteurProduit('T-Shirt Casual', 29.99, 'vetement')
        .avecMarque('Nike')
        .avecDescription('T-shirt en coton biologique, confortable et respirant')
        .avecPoids(0.2)
        .avecStock(250)
        .construire();
    tshirt.afficherDetails();

    console.log('--- Test 4 : Construction d\'un produit alimentaire ---');
    const pommes = new MonteurProduit('Pommes Golden', 3.5, 'alimentaire')
        .avecDescription('Pommes Golden de qualité supérieure')
        .avecPoids(1.0)
        .avecStock(500)
        .construire();
    pommes.afficherDetails();

    console.log('--- Test 5 : Utilisation dans un panier avec notifications ---');
    const client = new ClientObservateur('Marie Dubois', 'marie@email.com');
    
    laptop.ajouterObservateur(client);
    tshirt.ajouterObservateur(client);

    const panier = new Panier();
    panier.ajouterProduit(laptop, 1);
    panier.ajouterProduit(tshirt, 2);
    panier.ajouterProduit(pommes, 3);
    
    panier.afficher();

    console.log('--- Test 6 : Application de remise VIP ---');
    panier.definirStrategieRemise('vip');
    panier.afficher();

    console.log('--- Test 7 : Baisse de prix avec notification ---');
    console.log('Baisse de prix du MacBook Pro...\n');
    laptop.modifierPrix(2199); // Notification envoyée à Marie

    console.log('\nNouveau total après baisse de prix :');
    panier.afficher();

} catch (erreur) {
    console.error('❌ Erreur :', erreur.message);
}

console.log('\n✅ ITÉRATION 4 TERMINÉE - Pattern Monteur implémenté');
console.log('📝 Bénéfices : Construction flexible et lisible de produits complexes');
console.log('🔧 Interface fluide permettant un code expressif et maintenable');
