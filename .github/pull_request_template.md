## Objectif métier

Quelle action doit faire l'utilisateur, et pourquoi ? Lien à la règle métier/documentation dans `docs/product/referentiel/`.

## Périmètre exact demandé

- **Je change (demande explicite)** :
- **Dépendances indispensables (pourquoi)** :
- **Je préserve (hors périmètre)** :
- **Je propose mais ne change PAS (améliorations annexes)** :
- **Règle existante à reconsidérer ?** Citer l'ancienne règle, proposer la nouvelle et enregistrer l'accord métier avant d'implémenter.

Une règle métier ne peut pas être changée silencieusement pour faciliter la PR.

## Étude d'impact avant de coder

- Objets métier modifiés :
- Source de vérité Supabase / services :
- Écrans concernés (Préparer, Produire, Planning, Portail, Rentabilité, Bibliothèque…) :
- Dépendances et fonctionnalités à préserver :
- Données existantes / RLS / sécurité :
- Décisions confirmées et hypothèses non vérifiées :

## Preuve de validation

- [ ] Référentiel lu et fiches mises à jour lorsque la règle ou le flux change
- [ ] TypeScript, lint ciblé, build
- [ ] Tests métier ciblés et parcours réel, mobile + desktop si UX
- [ ] Coûts, ratios et doublons vérifiés s'ils sont concernés
- [ ] Revue indépendante (changement transversal ou sensible)
- [ ] Captures ou démonstration de la nouvelle UX si interface modifiée
- [ ] Aucun changement de production ou Supabase effectué sans approbation explicite

## Résultat

Ce qui est maintenant vérifié, ce qui reste à faire et ce qui **n'est pas certifié**.
