# Vision métier et contrats invariants

## Mission

Batipro est un ERP pour piloter une entreprise de rénovation : relation commerciale, devis, chantier, préparation des moyens, exécution terrain, achats, documents et analyse de rentabilité. L'objectif est de **préparer correctement le travail**, **enregistrer ce qui est réellement exécuté**, puis **améliorer les estimations futures**.

## Flux central approuvé — désignation → tâche → architecture/intervenants → réel

```text
Projet / client
  → devis / lignes vendues (« désignations »)
    → tâche(s) technique(s) liée(s) à la bibliothèque
      → architecture optionnelle : bâtiment → niveau/étage → pièce
      → intervenants affectés, accès, moyens et ressources
        → Préparer : ratios théoriques / moyens / commandes / affectations
        → Produire : heures, quantités exécutées, consommations et retours
          → comparer prévisionnel/réel → proposer des améliorations des ratios
```

**Une seule prestation vendue est le fil conducteur dans les vues Préparer et Produire.** Les tâches techniques sont les références opérationnelles qui portent méthodes, besoins, temps et coûts. Le cas d'une désignation avec plusieurs tâches techniques est permis, mais ne doit pas introduire des listes ou un parcours doublon.

### Contrat DESIGNATION

- Objet : ce que le client achète, **pas** la méthode de production.
- Source commerciale : lignes de devis (notamment `devis_lignes` via `src/services/devis.service.ts`).
- Attributs : libellé, quantité, unité, prix de vente HT.
- L'import de devis ne doit pas créer automatiquement des tâches techniques prétendument fiables.
- Modifier le modèle technique n'altère ni libellé ni prix de vente commercial.
- Ne jamais extraire un coût métier fiable d'une simple description IA ou d'un ancien champ importé.

### Contrat TACHE TECHNIQUE

- Objet : travail à réaliser, référence opérationnelle provenant de la bibliothèque.
- Relation : `chantier_tasks.devis_ligne_id` rattache une tâche à sa désignation ; une désignation peut avoir plusieurs tâches.
- Besoins : temps par unité, ratios de matériaux/consommables, moyens matériels, conditions techniques et coûts unitaires.
- Une tâche issue d'un ancien import dont le lien modèle est incohérent doit être **non chiffrée** jusqu'à vérification explicite.

### Contrat ARCHITECTURE

- Bâtiment → niveau/étage → pièce ; sélection facultative de zones, mais l'architecture complète doit rester gérable.
- Une sélection parent peut couvrir ses pièces descendantes ; ne pas aplatir définitivement les zones dans une simple liste.
- Services identifiés : `chantierZones.service.ts`, `chantierTaskZones.service.ts`.

### Contrat INTERVENANTS ET PLANNING

- Affectation = qui peut accéder/participer à une tâche ; elle n'est pas une saisie de dates de chantier.
- Dates, créneaux, charge et disponibilités relèvent du planning général.
- Une affectation à une tâche n'est pas automatiquement la preuve d'une synchronisation du planning : **vérifier le mécanisme de calendrier** avant de l'affirmer.

### Contrat CALCUL ET RENTABILITE

- **Prévisionnel** = quantité réellement prévue × besoins unitaires du modèle technique (MO, matériaux, consommables, équipement et frais selon le moteur).
- Éviter les frais indirects/amortissements calculés deux fois.
- Si coût unitaire ou taux est manquant, afficher « non calculé », pas un faux zéro ni une marge trompeuse.
- **Réel** = pointages/quantités exécutées/consommations effectivement imputés ; les commandes ne sont pas des consommations.
- Les ratios observés peuvent donner lieu à une **proposition**, jamais à une modification silencieuse des modèles de référence.
- Le budget chantier et la rentabilité globale doivent utiliser des définitions compatibles, sans additionner factures, achats et sorties de stock redondants.

### Contrat UX

- Une désignation = une fiche de travail avec deux contextes : Préparer et Produire.
- Affichage initial **compact** ; détails avancés repliables, sans listes répétées.
- Éviter les systèmes de priorité/retard/alerte qui encombrent sans être demandés.
- Se référer à `docs/charte-ux-batipro.md` pour les composants et validations visuelles.

### Contrat AUTORISATIONS

- Vérifier les permissions et la RLS côté Supabase pour tout accès intervenant ; masquer un bouton ne constitue pas un contrôle d'accès.
- Les changements touchant aux droits, identités, RLS ou données financières nécessitent une revue sécurité indépendante.
