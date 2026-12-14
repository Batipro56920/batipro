# Instructions Claude Code — Batipro

Pour toute intervention, appliquer les règles communes de [AGENTS.md](AGENTS.md).
Lire **avant de coder** l'intégralité de :

1. `docs/product/referentiel/00-LIRE-EN-PREMIER.md`
2. `docs/product/referentiel/01-VISION-ET-CONTRATS.md`
3. `docs/product/referentiel/02-CARTE-DES-MODULES.md`
4. `docs/product/referentiel/03-PROTOCOLE-DE-CHANGEMENT.md`
5. `docs/product/referentiel/04-ECARTS-ET-DECISIONS.md`
6. `docs/product/referentiel/05-AGENTS-ET-ACCES.md`
7. `docs/product/referentiel/06-VISUEL-GRAPHIQUE.md`

Ensuite, ouvrir les composants, services, migrations, tests **actuels** du flux touché ; ne jamais déduire le comportement réel de la seule documentation.

## Réponse attendue avant toute implémentation

- Pourquoi ce changement est utile pour la gestion de CB Rénovation.
- Quel objet métier et quelle source de vérité il concerne.
- Quelles autres pages le consomment (Préparer, Produire, Planning, Portail, Bibliothèque, Rentabilité...).
- Ce qui doit rester inchangé.
- Quels tests et scénarios concrets prouvent que le projet ne régresse pas.

## Périmètre et règles évolutives

Une tâche ne donne pas carte blanche : distinguer « demandé », « nécessaire » et « idée facultative ». Implémenter uniquement les deux premières catégories ; les idées facultatives restent dans le compte rendu sans code. Une règle du référentiel peut évoluer, mais seulement après accord explicite de l'administrateur responsable du métier ; une IA ne modifie pas une règle pour légitimer une refonte non demandée. Utiliser le référentiel visuel pour vérifier l'UX et ne pas supprimer des champs ou fonctionnalités adjacents.

## Livraison

Ne pas créer de second parcours ou de table concurrente pour corriger un formulaire.
Ne jamais considérer une compilation comme une validation métier ou visuelle.
Mettre à jour la documentation dans **la même PR** lorsqu'un contrat ou parcours change.
Revue indépendante obligatoire pour les changements transversaux.
Aucun déploiement, migration distante ni fusion sur main sans approbation explicite.
