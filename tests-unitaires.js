// ========================================
// SUITE DE TESTS UNITAIRES
// ========================================
// Framework de test simple (sans dépendances externes)

class TestRunner {
    constructor() {
        this.tests_reussis = 0;
        this.tests_echoues = 0;
        this.suite_courante = '';
    }

    suite(nom, callback) {
        console.log(`\n╔${'═'.repeat(60)}╗`);
        console.log(`║  ${nom.padEnd(58)}║`);
        console.log(`╚${'═'.repeat(60)}╝\n`);
        this.suite_courante = nom;
        callback();
    }

    test(description, callback) {
        try {
            callback();
            this.tests_reussis++;
            console.log(`✅ ${description}`);
        } catch (erreur) {
            this.tests_echoues++;
            console.log(`❌ ${description}`);
            console.log(`   Erreur: ${erreur.message}`);
        }
    }

    assert(condition, message) {
        if (!condition) {
            throw new Error(message || 'Assertion échouée');
        }
    }

    assertEquals(actual, expected, message) {
        if (actual !== expected) {
            throw new Error(message || `Attendu: ${expected}, Reçu: ${actual}`);
        }
    }

    assertThrows(callback, message) {
        let erreur_lancee = false;
        try {
            callback();
        } catch (e) {
            erreur_lancee = true;
        }
        if (!erreur_lancee) {
            throw new Error(message || 'Aucune erreur n\'a été lancée');
        }
    }

    rapport() {
        const total = this.tests_reussis + this.tests_echoues;
        const pourcentage = ((this.tests_reussis / total) * 100).toFixed(1);
        
        console.log(`\n${'═'.repeat(70)}`);
        console.log(`RAPPORT DE TESTS`);
        console.log(`${'═'.repeat(70)}`);
        console.log(`✅ Tests réussis   : ${this.tests_reussis}`);
        console.log(`❌ Tests échoués   : ${this.tests_echoues}`);
        console.log(`📊 Total          : ${total}`);
        console.log(`📈 Taux de réussite: ${pourcentage}%`);
        console.log(`${'═'.repeat(70)}\n`);
    }
}

// ========================================
// IMPORT DES CLASSES (simulé - en pratique utiliser des modules)
// ========================================

// Classes de stratégies
class StrategieRemise {
    calculerRemise(prix) { throw new Error('Méthode abstraite'); }
    obtenirNom() { throw new Error('Méthode abstraite'); }
}

class RemiseNormale extends StrategieRemise {
    calculerRemise(prix) { return prix; }
    obtenirNom() { return 'Client Normal'; }
}

class RemiseVIP extends StrategieRemise {
    calculerRemise(prix) { return prix * 0.80; }
    obtenirNom() { return 'Client VIP (-20%)'; }
}

class RemiseBlackFriday extends StrategieRemise {
    calculerRemise(prix) { return prix * 0.60; }
    obtenirNom() { return 'Black Friday (-40%)'; }
}

// Pattern Observateur
class Observateur {
    notifier(sujet, evenement) { throw new Error('Méthode abstraite'); }
}

class ClientObservateur extends Observateur {
    constructor(nom, email) {
        super();
        this.nom = nom;
        this.email = email;
        this.notifications = [];
    }

    notifier(produit, evenement) {
        this.notifications.push({ produit: produit.nom, evenement });
    }
}

// Pattern Monteur
class Produit {
    constructor(builder) {
        this.nom = builder.nom;
        this.prix = builder.prix;
        this.categorie = builder.categorie;
        this.description = builder.description || null;
        this.marque = builder.marque || null;
        this.stock = builder.stock || 0;
        this.observateurs = [];
    }

    obtenirTauxRemiseCategorie() {
        const remises = {
            'electronique': 0.10,
            'vetement': 0.15,
            'alimentaire': 0.05
        };
        return remises[this.categorie] || 0;
    }

    ajouterObservateur(obs) {
        this.observateurs.push(obs);
    }

    modifierPrix(nouveau_prix) {
        const ancien_prix = this.prix;
        this.prix = nouveau_prix;
        if (nouveau_prix < ancien_prix) {
            this.observateurs.forEach(obs => 
                obs.notifier(this, {
                    type: 'baisse_prix',
                    ancien_prix,
                    nouveau_prix
                })
            );
        }
    }
}

class MonteurProduit {
    constructor(nom, prix, categorie) {
        if (!nom || prix <= 0 || !categorie) {
            throw new Error('Paramètres invalides');
        }
        this.nom = nom;
        this.prix = prix;
        this.categorie = categorie;
    }

    avecDescription(desc) {
        this.description = desc;
        return this;
    }

    avecMarque(marque) {
        this.marque = marque;
        return this;
    }

    avecStock(stock) {
        if (stock < 0) throw new Error('Stock invalide');
        this.stock = stock;
        return this;
    }

    construire() {
        return new Produit(this);
    }
}

class ArticlePanier {
    constructor(produit, qte) {
        if (qte <= 0) throw new Error('Quantité invalide');
        this.produit = produit;
        this.qte = qte;
    }

    calculerPrixUnitaireAvecRemise(strategie) {
        const prix_avec_remise_client = strategie.calculerRemise(this.produit.prix);
        const taux_remise_categorie = this.produit.obtenirTauxRemiseCategorie();
        return prix_avec_remise_client * (1 - taux_remise_categorie);
    }

    calculerSousTotal(strategie) {
        return this.calculerPrixUnitaireAvecRemise(strategie) * this.qte;
    }
}

class Panier {
    constructor() {
        this.articles = [];
        this.strategie_remise = new RemiseNormale();
    }

    ajouterProduit(produit, qte) {
        this.articles.push(new ArticlePanier(produit, qte));
    }

    definirStrategieRemise(strategie) {
        this.strategie_remise = strategie;
    }

    obtenirTotal() {
        return this.articles.reduce((total, article) => 
            total + article.calculerSousTotal(this.strategie_remise), 0
        );
    }

    vider() {
        this.articles = [];
    }
}

// ========================================
// TESTS
// ========================================

const runner = new TestRunner();

// ========================================
// TESTS DU PATTERN STRATÉGIE
// ========================================
runner.suite('Pattern Stratégie - Calcul de Remises', () => {
    
    runner.test('RemiseNormale ne modifie pas le prix', () => {
        const strategie = new RemiseNormale();
        runner.assertEquals(strategie.calculerRemise(100), 100);
    });

    runner.test('RemiseVIP applique 20% de réduction', () => {
        const strategie = new RemiseVIP();
        runner.assertEquals(strategie.calculerRemise(100), 80);
    });

    runner.test('RemiseBlackFriday applique 40% de réduction', () => {
        const strategie = new RemiseBlackFriday();
        runner.assertEquals(strategie.calculerRemise(100), 60);
    });

    runner.test('Toutes les stratégies ont un nom', () => {
        runner.assert(new RemiseNormale().obtenirNom().length > 0);
        runner.assert(new RemiseVIP().obtenirNom().length > 0);
        runner.assert(new RemiseBlackFriday().obtenirNom().length > 0);
    });
});

// ========================================
// TESTS DU PATTERN OBSERVATEUR
// ========================================
runner.suite('Pattern Observateur - Notifications', () => {
    
    runner.test('Un observateur peut s\'abonner à un produit', () => {
        const produit = new MonteurProduit('Test', 100, 'electronique').construire();
        const client = new ClientObservateur('Alice', 'alice@test.com');
        
        produit.ajouterObservateur(client);
        runner.assertEquals(produit.observateurs.length, 1);
    });

    runner.test('Notification envoyée lors d\'une baisse de prix', () => {
        const produit = new MonteurProduit('Laptop', 1000, 'electronique').construire();
        const client = new ClientObservateur('Bob', 'bob@test.com');
        
        produit.ajouterObservateur(client);
        produit.modifierPrix(800);
        
        runner.assertEquals(client.notifications.length, 1);
        runner.assertEquals(client.notifications[0].evenement.type, 'baisse_prix');
    });

    runner.test('Pas de notification lors d\'une hausse de prix', () => {
        const produit = new MonteurProduit('Laptop', 1000, 'electronique').construire();
        const client = new ClientObservateur('Charlie', 'charlie@test.com');
        
        produit.ajouterObservateur(client);
        produit.modifierPrix(1200);
        
        runner.assertEquals(client.notifications.length, 0);
    });

    runner.test('Plusieurs observateurs reçoivent les notifications', () => {
        const produit = new MonteurProduit('Smartphone', 500, 'electronique').construire();
        const alice = new ClientObservateur('Alice', 'alice@test.com');
        const bob = new ClientObservateur('Bob', 'bob@test.com');
        
        produit.ajouterObservateur(alice);
        produit.ajouterObservateur(bob);
        produit.modifierPrix(400);
        
        runner.assertEquals(alice.notifications.length, 1);
        runner.assertEquals(bob.notifications.length, 1);
    });
});

// ========================================
// TESTS DU PATTERN MONTEUR
// ========================================
runner.suite('Pattern Monteur - Construction de Produits', () => {
    
    runner.test('Construction d\'un produit simple', () => {
        const produit = new MonteurProduit('Stylo', 2, 'fournitures').construire();
        
        runner.assertEquals(produit.nom, 'Stylo');
        runner.assertEquals(produit.prix, 2);
        runner.assertEquals(produit.categorie, 'fournitures');
    });

    runner.test('Construction avec tous les attributs', () => {
        const produit = new MonteurProduit('Laptop', 1000, 'electronique')
            .avecMarque('Dell')
            .avecDescription('Ordinateur portable')
            .avecStock(50)
            .construire();
        
        runner.assertEquals(produit.marque, 'Dell');
        runner.assertEquals(produit.description, 'Ordinateur portable');
        runner.assertEquals(produit.stock, 50);
    });

    runner.test('Validation des paramètres obligatoires', () => {
        runner.assertThrows(() => {
            new MonteurProduit('', 100, 'test');
        }, 'Devrait rejeter un nom vide');
        
        runner.assertThrows(() => {
            new MonteurProduit('Test', 0, 'test');
        }, 'Devrait rejeter un prix de 0');
    });

    runner.test('Interface fluide fonctionne correctement', () => {
        const monteur = new MonteurProduit('Test', 100, 'test')
            .avecMarque('Brand')
            .avecDescription('Desc');
        
        // Le monteur devrait retourner lui-même pour le chaînage
        runner.assert(monteur instanceof MonteurProduit);
    });
});

// ========================================
// TESTS DU PANIER
// ========================================
runner.suite('Système de Panier d\'Achat', () => {
    
    runner.test('Ajout d\'un produit au panier', () => {
        const panier = new Panier();
        const produit = new MonteurProduit('T-shirt', 20, 'vetement').construire();
        
        panier.ajouterProduit(produit, 2);
        runner.assertEquals(panier.articles.length, 1);
    });

    runner.test('Calcul du total sans remise', () => {
        const panier = new Panier();
        const produit = new MonteurProduit('T-shirt', 20, 'vetement').construire();
        
        panier.ajouterProduit(produit, 2);
        // Prix: 20Fcfa, Qté: 2, Remise catégorie vêtement: 15%
        // Total = 2 * (20 * 0.85) = 34Fcfa
        runner.assertEquals(panier.obtenirTotal(), 34);
    });

    runner.test('Calcul du total avec remise VIP', () => {
        const panier = new Panier();
        const produit = new MonteurProduit('T-shirt', 20, 'vetement').construire();
        
        panier.ajouterProduit(produit, 2);
        panier.definirStrategieRemise(new RemiseVIP());
        
        // Prix: 20Fcfa, Remise VIP: 20%, Remise catégorie: 15%
        // Prix unitaire = 20 * 0.80 * 0.85 = 13.6Fcfa
        // Total = 2 * 13.6 = 27.2Fcfa
        runner.assertEquals(panier.obtenirTotal(), 27.2);
    });

    runner.test('Panier avec plusieurs produits', () => {
        const panier = new Panier();
        const laptop = new MonteurProduit('Laptop', 1000, 'electronique').construire();
        const tshirt = new MonteurProduit('T-shirt', 20, 'vetement').construire();
        
        panier.ajouterProduit(laptop, 1);
        panier.ajouterProduit(tshirt, 2);
        
        runner.assertEquals(panier.articles.length, 2);
    });

    runner.test('Vidage du panier', () => {
        const panier = new Panier();
        const produit = new MonteurProduit('Test', 10, 'test').construire();
        
        panier.ajouterProduit(produit, 1);
        panier.vider();
        
        runner.assertEquals(panier.articles.length, 0);
        runner.assertEquals(panier.obtenirTotal(), 0);
    });
});

// ========================================
// TESTS D'INTÉGRATION
// ========================================
runner.suite('Tests d\'Intégration - Scénario Complet', () => {
    
    runner.test('Scénario complet : Création produit + Panier + Notification', () => {
        // 1. Créer un produit avec le monteur
        const laptop = new MonteurProduit('MacBook Pro', 2000, 'electronique')
            .avecMarque('Apple')
            .avecStock(10)
            .construire();
        
        // 2. Ajouter un observateur
        const client = new ClientObservateur('Marie', 'marie@test.com');
        laptop.ajouterObservateur(client);
        
        // 3. Créer un panier et ajouter le produit
        const panier = new Panier();
        panier.ajouterProduit(laptop, 1);
        
        // 4. Appliquer une stratégie de remise
        panier.definirStrategieRemise(new RemiseVIP());
        
        // 5. Baisser le prix (doit notifier)
        laptop.modifierPrix(1800);
        
        // Vérifications
        runner.assertEquals(client.notifications.length, 1);
        runner.assert(panier.obtenirTotal() < 2000);
        runner.assertEquals(panier.articles[0].produit.prix, 1800);
    });

    runner.test('Scénario : Changement de stratégie impacte le total', () => {
        const panier = new Panier();
        const produit = new MonteurProduit('Test', 100, 'electronique').construire();
        
        panier.ajouterProduit(produit, 1);
        const total_normal = panier.obtenirTotal();
        
        panier.definirStrategieRemise(new RemiseVIP());
        const total_vip = panier.obtenirTotal();
        
        runner.assert(total_vip < total_normal);
    });
});

// ========================================
// RAPPORT FINAL
// ========================================
runner.rapport();

console.log('✅ Suite de tests terminée');
console.log('📁 Couverture : Pattern Stratégie, Observateur, Monteur, Panier\n');
