// ========================================
// ITÉRATION 3 - PATTERN OBSERVATEUR (OBSERVER)
// ========================================
// Améliorations apportées :
// ✅ Implémentation complète du pattern Observateur
// ✅ Notification des clients lors de changements de prix
// ✅ Support de multiples observateurs
// ✅ Découplage entre le sujet (Produit) et les observateurs

// ========================================
// PATTERN OBSERVATEUR (OBSERVER)
// ========================================

// Interface pour les observateurs
class Observateur {
    notifier(sujet, evenement) {
        throw new Error('La méthode notifier doit être implémentée');
    }
}

// Observateur concret : Client qui suit les prix
class ClientObservateur extends Observateur {
    constructor(nom, email) {
        super();
        this.nom = nom;
        this.email = email;
    }

    notifier(produit, evenement) {
        if (evenement.type === 'baisse_prix') {
            console.log(`📧 Email envoyé à ${this.nom} (${this.email})`);
            console.log(`   🎉 Bonne nouvelle ! Le prix de "${produit.nom}" a baissé !`);
            console.log(`   💰 Ancien prix : ${evenement.ancien_prix.toFixed(2)}Fcfa`);
            console.log(`   ✨ Nouveau prix : ${evenement.nouveau_prix.toFixed(2)}Fcfa`);
            console.log(`   📉 Économie : ${(evenement.ancien_prix - evenement.nouveau_prix).toFixed(2)}Fcfa\n`);
        } else if (evenement.type === 'rupture_stock') {
            console.log(`📧 Email envoyé à ${this.nom} (${this.email})`);
            console.log(`   ⚠️  "${produit.nom}" est en rupture de stock\n`);
        }
    }
}

// Observateur concret : Système de logs
class LogObservateur extends Observateur {
    notifier(produit, evenement) {
        const timestamp = new Date().toISOString();
        console.log(`[LOG ${timestamp}] Produit: ${produit.nom}, Événement: ${evenement.type}`);
    }
}

// Sujet observable (Produit qui peut être observé)
class ProduitObservable {
    constructor(nom, prix, categorie) {
        this.validerProduit(nom, prix, categorie);
        this.nom = nom;
        this.prix = prix;
        this.categorie = categorie;
        this.observateurs = [];
    }

    validerProduit(nom, prix, categorie) {
        if (!nom || typeof nom !== 'string') {
            throw new Error('Le nom du produit est invalide');
        }
        if (prix === undefined || prix < 0) {
            throw new Error('Le prix doit être positif ou zéro');
        }
        if (!categorie || typeof categorie !== 'string') {
            throw new Error('La catégorie est invalide');
        }
    }

    // Ajouter un observateur
    ajouterObservateur(observateur) {
        if (!(observateur instanceof Observateur)) {
            throw new Error('L\'observateur doit hériter de la classe Observateur');
        }
        this.observateurs.push(observateur);
        console.log(`✓ Observateur ajouté pour "${this.nom}"`);
    }

    // Retirer un observateur
    retirerObservateur(observateur) {
        const index = this.observateurs.indexOf(observateur);
        if (index > -1) {
            this.observateurs.splice(index, 1);
            console.log(`✓ Observateur retiré pour "${this.nom}"`);
        }
    }

    // Notifier tous les observateurs
    notifierObservateurs(evenement) {
        this.observateurs.forEach(observateur => {
            observateur.notifier(this, evenement);
        });
    }

    // Modifier le prix (avec notification si baisse)
    modifierPrix(nouveau_prix) {
        if (nouveau_prix < 0) {
            throw new Error('Le prix ne peut pas être négatif');
        }

        const ancien_prix = this.prix;
        this.prix = nouveau_prix;

        if (nouveau_prix < ancien_prix) {
            // Baisse de prix : notifier les observateurs
            this.notifierObservateurs({
                type: 'baisse_prix',
                ancien_prix: ancien_prix,
                nouveau_prix: nouveau_prix
            });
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
// STRATÉGIES DE REMISE
// ========================================

class StrategieRemise {
    calculerRemise(prix) {
        throw new Error('La méthode calculerRemise doit être implémentée');
    }

    obtenirNom() {
        throw new Error('La méthode obtenirNom doit être implémentée');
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

class FabriqueStrategieRemise {
    static creerStrategie(type) {
        const strategies = {
            'normal': RemiseNormale,
            'vip': RemiseVIP
        };

        const ClasseStrategie = strategies[type];
        if (!ClasseStrategie) {
            throw new Error(`Type de remise inconnu : ${type}`);
        }

        return new ClasseStrategie();
    }
}

// ========================================
// CLASSES MÉTIER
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
        this.strategie_remise = new RemiseNormale();
    }

    _trouverArticle(nom_produit) {
        return this.articles.find(article => article.produit.nom === nom_produit);
    }

    _calculerTotal() {
        return this.articles.reduce((total, article) => {
            return total + article.calculerSousTotal(this.strategie_remise);
        }, 0);
    }

    ajouterProduit(produit, qte) {
        const article = new ArticlePanier(produit, qte);
        this.articles.push(article);
        console.log(`✓ Produit ajouté : ${produit.nom} - ${qte} x ${produit.prix}Fcfa`);
    }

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
// TESTS DU PATTERN OBSERVATEUR
// ========================================

console.log('\n╔═══════════════════════════════════════════════╗');
console.log('║  ITÉRATION 3 - PATTERN OBSERVATEUR           ║');
console.log('╚═══════════════════════════════════════════════╝\n');

try {
    console.log('--- Test 1 : Création de produits observables ---\n');
    const laptop = new ProduitObservable('Laptop Dell XPS', 1200, 'electronique');
    const smartphone = new ProduitObservable('iPhone 15', 999, 'electronique');
    const casque = new ProduitObservable('Casque Sony', 250, 'electronique');

    console.log('\n--- Test 2 : Création d\'observateurs (clients) ---\n');
    const alice = new ClientObservateur('Alice Dupont', 'alice@email.com');
    const bob = new ClientObservateur('Bob Martin', 'bob@email.com');
    const logger = new LogObservateur();

    console.log('\n--- Test 3 : Abonnement aux notifications ---\n');
    laptop.ajouterObservateur(alice);
    laptop.ajouterObservateur(bob);
    laptop.ajouterObservateur(logger);

    smartphone.ajouterObservateur(alice);
    smartphone.ajouterObservateur(logger);

    casque.ajouterObservateur(bob);

    console.log('\n--- Test 4 : Baisse de prix du Laptop (notifie Alice, Bob et Logger) ---\n');
    laptop.modifierPrix(999); // Baisse de 1200Fcfa à 999Fcfa

    console.log('\n--- Test 5 : Baisse de prix du Smartphone (notifie Alice et Logger) ---\n');
    smartphone.modifierPrix(799); // Baisse de 999Fcfa à 799Fcfa

    console.log('\n--- Test 6 : Baisse de prix du Casque (notifie Bob uniquement) ---\n');
    casque.modifierPrix(199); // Baisse de 250Fcfa à 199Fcfa

    console.log('\n--- Test 7 : Hausse de prix (pas de notification) ---\n');
    console.log('Augmentation du prix du Laptop à 1100Fcfa...');
    laptop.modifierPrix(1100); // Pas de notification (hausse)
    console.log('✓ Aucune notification envoyée (hausse de prix)\n');

    console.log('\n--- Test 8 : Utilisation dans un panier ---\n');
    const panier = new Panier();
    panier.ajouterProduit(laptop, 1);
    panier.ajouterProduit(smartphone, 1);
    panier.afficher();

} catch (erreur) {
    console.error('❌ Erreur :', erreur.message);
}

console.log('\n✅ ITÉRATION 3 TERMINÉE - Pattern Observateur implémenté');
console.log('📝 Bénéfices : Notification automatique des clients lors de baisses de prix');
console.log('🔔 Découplage total entre les produits et les observateurs');
