// ========================================
// VERSION BRUTE - CODE INTENTIONNELLEMENT "SALE"
// ========================================
// Ce code contient de nombreux "code smells" :
// - Une seule classe géante
// - Variables mal nommées (a, b, temp, x)
// - Logique de remise codée en dur
// - Duplication de code
// - Méthodes trop longues
// - Couplage fort
// - Aucune séparation des responsabilités

class S {
    constructor() {
        this.a = [];
        this.b = 0;
        this.x = "normal";
        this.temp = [];
        this.obs = [];
    }

    // Méthode géante qui fait TOUT
    addP(n, p, q, c) {
        // Validation codée en dur
        if (!n || !p || !q) {
            console.log("Erreur!");
            return;
        }
        
        // Logique de catégorie codée en dur
        let d = 0;
        if (c === "electronique") {
            d = 0.1;
        } else if (c === "vetement") {
            d = 0.15;
        } else if (c === "alimentaire") {
            d = 0.05;
        }
        
        // Calcul de prix avec remise codée en dur
        let pp = p;
        if (this.x === "vip") {
            pp = p - (p * 0.2);
        } else if (this.x === "noel") {
            pp = p - (p * 0.25);
        } else if (this.x === "black_friday") {
            pp = p - (p * 0.4);
        }
        
        // Ajout au panier
        this.a.push({
            n: n,
            p: p,
            q: q,
            c: c,
            d: d,
            pp: pp
        });
        
        // Calcul du total (duplication!)
        this.b = 0;
        for (let i = 0; i < this.a.length; i++) {
            let item = this.a[i];
            let itemP = item.pp;
            if (item.d > 0) {
                itemP = itemP - (itemP * item.d);
            }
            this.b += itemP * item.q;
        }
        
        console.log("Produit ajouté: " + n + " - Prix: " + pp + " - Qté: " + q);
    }

    // Autre méthode géante avec duplication
    removeP(n) {
        for (let i = 0; i < this.a.length; i++) {
            if (this.a[i].n === n) {
                this.a.splice(i, 1);
                break;
            }
        }
        
        // Recalcul du total (DUPLICATION!)
        this.b = 0;
        for (let i = 0; i < this.a.length; i++) {
            let item = this.a[i];
            let itemP = item.pp;
            if (item.d > 0) {
                itemP = itemP - (itemP * item.d);
            }
            this.b += itemP * item.q;
        }
        
        console.log("Produit retiré: " + n);
    }

    // Méthode avec logique complexe et dupliquée
    updateQ(n, newQ) {
        for (let i = 0; i < this.a.length; i++) {
            if (this.a[i].n === n) {
                this.a[i].q = newQ;
                break;
            }
        }
        
        // Encore le même calcul de total (DUPLICATION x3!)
        this.b = 0;
        for (let i = 0; i < this.a.length; i++) {
            let item = this.a[i];
            let itemP = item.pp;
            if (item.d > 0) {
                itemP = itemP - (itemP * item.d);
            }
            this.b += itemP * item.q;
        }
    }

    // Méthode pour changer le type de client (couplage fort)
    changeT(type) {
        this.x = type;
        
        // Recalcul de tous les prix (inefficace!)
        for (let i = 0; i < this.a.length; i++) {
            let item = this.a[i];
            let p = item.p;
            
            // Logique DUPLIQUÉE depuis addP!
            if (this.x === "vip") {
                item.pp = p - (p * 0.2);
            } else if (this.x === "noel") {
                item.pp = p - (p * 0.25);
            } else if (this.x === "black_friday") {
                item.pp = p - (p * 0.4);
            } else {
                item.pp = p;
            }
        }
        
        // Recalcul du total (DUPLICATION x4!)
        this.b = 0;
        for (let i = 0; i < this.a.length; i++) {
            let item = this.a[i];
            let itemP = item.pp;
            if (item.d > 0) {
                itemP = itemP - (itemP * item.d);
            }
            this.b += itemP * item.q;
        }
    }

    // Méthode pour afficher tout
    show() {
        console.log("=== PANIER ===");
        console.log("Type client: " + this.x);
        for (let i = 0; i < this.a.length; i++) {
            let item = this.a[i];
            console.log(item.n + " - " + item.q + " x " + item.pp + "Fcfa");
        }
        console.log("TOTAL: " + this.b + "Fcfa");
    }

    // Méthode pour notifier (mal implémentée)
    notify(produit, oldP, newP) {
        for (let i = 0; i < this.obs.length; i++) {
            console.log("NOTIFICATION: " + produit + " prix changé de " + oldP + " à " + newP);
        }
    }

    // Méthode pour s'abonner (sans vraie utilité)
    sub(o) {
        this.obs.push(o);
    }
}

// ========================================
// EXEMPLE D'UTILISATION (sans tests propres)
// ========================================

console.log("\n=== TEST DU CODE BRUT ===\n");

let s = new S();

s.addP("Laptop", 1000, 1, "electronique");
s.addP("T-shirt", 20, 3, "vetement");
s.addP("Pommes", 5, 2, "alimentaire");

s.show();

console.log("\n--- Changement en client VIP ---");
s.changeT("vip");
s.show();

console.log("\n--- Mise à jour quantité ---");
s.updateQ("T-shirt", 5);
s.show();

console.log("\n--- Suppression produit ---");
s.removeP("Pommes");
s.show();
