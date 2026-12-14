# Visuel / Graphique — design et ergonomie de Batipro

**Statut : principes par défaut, évolutifs sur décision métier.** Cette fiche décrit le fonctionnement souhaité de l'interface et ses limites, pas un inventaire exhaustif du rendu courant. Une règle de présentation peut évoluer sans autoriser la modification non demandée d'autres modules.

## Objectif

Une interface de chantier immédiatement compréhensible sur ordinateur et téléphone. Le salarié doit savoir **quoi faire** et **où saisir** sans avoir à parcourir des écrans redondants. Le bureau doit pouvoir **préparer**, **exécuter** et **analyser** une même prestation. Sobriété, lisibilité, cohérence et priorité à l'action utile ; identité privilégiée bleu ciel, contraste suffisant.

## Carte visuelle de la prestation

```mermaid
flowchart TD
    A["Désignation vendue au devis"] --> B["Tâche(s) bibliothèque : besoins, temps et coûts"]
    A --> C["Architecture facultative : bâtiment / étage / pièce"]
    A --> D["Intervenants affectés"]
    B --> E["Préparer : besoins et commandes"]
    D --> E
    C --> E
    A --> F["Produire : temps, quantités et consommations réels"]
    E --> F
    F --> G["Comparer prévu / réalisé"]
    G --> H["Proposition de révision des ratios"]
    H --> I["Validation humaine avant modification du modèle"]
```

La carte décrit des **relations métier**, pas l'obligation de créer dix boutons ou dix fiches visibles. L'utilisateur garde une seule désignation comme entrée.

## Présentation et composition

- **Une seule liste de prestations** pour entrer dans le travail. Ne pas répéter toutes les tâches techniques dans une deuxième liste identique.
- **Une seule fiche compacte** par désignation ; détails affichés à la demande. Les rubriques secondaires doivent être repliables.
- En haut : désignation compréhensible et modifiable, unité, quantité, prix de vente. Ne pas mélanger le texte commercial avec les montants importés.
- Puis : modèle bibliothèque associé, temps prévisionnel et coût de revient calculés ; si les données manquent, afficher **Non calculé** et pourquoi.
- En préparation : Localisation (**Bâtiment → Étage → Pièce**, facultatif), Intervenants, Ressources/approvisionnement. **Ne pas inventer des dates dans Intervenants** ; les dates sont gérées dans le planning général.
- En production : heures, quantités réalisées, consommations et informations terrain **de la même prestation**, sans nouvel objet commercial.
- Navigation courte ; actions principales explicites, boutons secondaires non concurrents et sans niveaux successifs de « Modifier ».
- Ne pas introduire d'alertes de retard, priorités, validation/reprise ou statuts arbitraires. À faire, en cours, terminé à 100 % suffisent sauf décision contraire.
- Les commandes ne deviennent pas des consommations ; le matériel réservé ne prouve pas une utilisation réelle.
- Ne pas imposer des tableaux très larges sur mobile : cartes compactes ou colonnes adaptées, zones de clic suffisamment grandes.

## Codes d'interface et cohérence

- Couleur d'action dominante : bleu ciel / bleu, sans rose décoratif. Utiliser les variables du design system existant plutôt que de coder des couleurs différentes dans chaque écran.
- Typographie et espacements constants à travers CRM, devis, chantier, planning et portail. Reprendre les composants existants avant d'en créer d'autres.
- **Un sens par couleur** : ne pas multiplier badges, puces et encadrés colorés sans signification métier.
- Utiliser des libellés français, précis, sans jargon technique de base de données. Le bouton indique le résultat réel de l'action.
- Les formulaires doivent avoir des valeurs contrôlées par React, enregistrer clairement en Supabase et montrer une erreur exploitable si l'enregistrement échoue.
- Pour toute image, graphique, plan ou schéma : légende, unité, source et état des données. Un graphique ne remplace jamais les valeurs utiles ; ne pas inventer de chiffres.
- Schémas d'architecture : lisibles en cascade (bâtiment, niveau, pièce), sans aplatir toutes les zones dans une interminable liste de cases.
- Accessibilité : contraste, navigation clavier, labels et états de focus.

## Critères d'acceptation d'une modification graphique

1. Capture de l'écran **avant** et maquette/capture **après** pour la zone concernée.
2. Comparaison explicite avec le parcours métier approuvé, pas seulement la beauté de l'interface.
3. Vérifier ordinateur **et** téléphone, vide/chargement/erreur, et au moins un dossier réel anonymisé.
4. Aucun bouton, état, écran ou champ supplémentaire sans nécessité démontrée.
5. Les modules non concernés conservent leurs données, leurs droits et leur fonctionnement.
6. Si un changement visuel exige une modification technique transversale, l'agent doit **expliquer** le lien et demander l'autorisation avant d'étendre le périmètre.

## Exemple de décision : « simplifier la fiche Préparer »

**Autorisée** : regrouper les quatre rubriques prévues, réduire les espacements, choisir un champ compact pour les pièces, corriger une étiquette.

**Non autorisée implicitement** : supprimer l'architecture complète, déplacer la planification dans Intervenants, modifier le calcul des coûts, créer un deuxième onglet ou supprimer l'accès aux pièces.

Si le référentiel visuel contredit un besoin métier plus récent, signaler précisément le conflit et proposer la modification du référentiel ; ne pas changer arbitrairement l'un ou l'autre.

## Statut de cette fiche

Elle est consultable et modifiable par l'administrateur depuis le Référentiel Batipro. Ses changements enregistrés sont historisés ; ils ne changent pas rétroactivement les écrans. Une évolution fonctionnelle nécessite une demande et une PR séparées.
