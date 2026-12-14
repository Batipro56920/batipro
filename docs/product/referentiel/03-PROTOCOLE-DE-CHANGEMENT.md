# Protocole anti-régression — agents et développeurs

## Comment décider ce qu'une IA a le droit de changer

**La demande explicite est le périmètre de travail. Le référentiel est un cadre de cohérence, pas une autorisation de réécrire tout le produit.**

Trois catégories doivent être séparées dans l'analyse d'impact :

| Catégorie | Exemple | Autorisation |
|---|---|---|
| **Demandé** | « Rendre la désignation modifiable » | Modifier uniquement la désignation, les services indispensables et les tests associés. |
| **Indispensable et directement lié** | Corriger la persistance du champ si le bouton ne peut pas fonctionner sans cela | Réaliser une correction technique minimale, documenter son effet et prouver qu'elle ne casse rien. |
| **Amélioration annexe / règle à faire évoluer** | Refaire toute la navigation, ajouter un statut, changer le modèle des coûts | **Ne pas appliquer**. Décrire la proposition séparément et demander un accord explicite. |

### Hiérarchie de décision

1. **Règle de sécurité et intégrité des données** : ne jamais les enfreindre ; signaler toute contradiction.
2. **Demande actuelle** : définir l'objectif et les limites précises.
3. **Décisions métier du référentiel administrateur** : préserver ce qui est acté dans les autres domaines.
4. **Code réellement observé** : vérifier les dépendances, ne pas inventer ce qui existe.
5. **Suggestions de l'IA** : seulement des propositions tant qu'elles ne sont pas explicitement acceptées.

### Une règle peut évoluer

Les référentiels sont des décisions **révisables**, pas des prescriptions éternelles. En présence d'un besoin qui les contredit, l'agent doit :
- citer la règle actuelle et l'écart constaté ;
- proposer un nouveau libellé et expliquer les conséquences ;
- préciser si l'évolution touche d'autres écrans, données, permissions ou calculs ;
- demander validation de la décision avant toute modification du comportement hors périmètre ;
- après validation, inscrire la décision datée dans « Écarts et décisions », actualiser la fiche correspondante et **seulement ensuite** coder le changement autorisé.

Une IA ne doit **jamais** modifier discrètement une règle du référentiel pour rendre son implémentation conforme. Une correction éditoriale évidente (orthographe, lien cassé, titre) peut être proposée sans changer la substance d'une règle.

### Contrat de non-régression

Pour chaque modification, rédiger :
- **Je change** : composants, champs, comportement demandé.
- **Je préserve** : données et flux hors demande.
- **Je propose mais ne change pas** : pistes connexes, divergences identifiées.
- **J'ai vérifié** : tests, scénarios métier et comparatif avant/après.

Un effet secondaire **indispensable** à la demande peut être implémenté si sa nécessité est démontrée et s'il respecte les invariants. « Tant qu'à faire » ou « plus cohérent selon l'IA » ne sont pas des raisons suffisantes.

## Avant de toucher un fichier

Écrire dans la PR :
1. **But métier** : qui utilise quoi, pourquoi, et quel résultat doit être obtenu ?
2. **Objets touchés** : désignation, tâche, personne, zone, consommation, facture, etc.
3. **Source de vérité** (table/contrat de service) : identifier précisément.
4. **Chemin complet** : qui crée, modifie, lit et consomme ces données ?
5. **Impacts croisés** : Préparer / Produire / Planning / Portail / Budget / Bibliothèque / permissions.
6. **Comportements à préserver** : écrans et données non concernés.
7. **Scénarios prévus/réels** : exemple métier réaliste avec quantité, unité et prix.
8. **Risque** : sécurité, migration, doublons, coûts erronés, historiques.

## Exigences de revue

- Lire `AGENTS.md` et toutes les fiches du référentiel actif, y compris « Visuel / Graphique ».
- Consulter les sources de code et schémas **courants** ; si la documentation est contredite par le code, documenter l'écart avant de modifier.
- Faire une **revue indépendante** des modifications transversales par un agent distinct du développeur.
- Revoir le diff fichier par fichier, notamment suppression d'actions, changements de colonnes, permis d'accès et valeurs par défaut.
- Vérifier les impacts du calcul : frais généraux, temps, consommables, amortissement et dédoublement de dépenses.
- Ne pas déclarer une fonctionnalité « terminée » sur la seule base d'un build TypeScript.

## Porte de validation

- [ ] `git diff --check` et marqueurs de conflits absents.
- [ ] TypeScript + ESLint ciblé + build.
- [ ] Tests unitaires / intégration ciblés sur les règles modifiées.
- [ ] Parcours utilisateur réel (mobile et desktop) ; captures avant/après, conforme à l'UX validée.
- [ ] Tests de permissions et RLS pour tout changement des accès.
- [ ] Réconciliation de données existantes + compatibilité migrations si nécessaire.
- [ ] Mise à jour du référentiel **dans la même PR** si règles, flux ou tables changent.
- [ ] Relecture par une personne du métier avant fusion d'un changement majeur.
- [ ] Accord explicite avant fusion `main`, migrations ou déploiement production.

## Ce qui ne doit pas arriver

- Une IA résout « modifier une fiche » en ajoutant un deuxième bouton ou un deuxième écran.
- Une IA introduit une priorité ou un statut « valide » non demandé.
- Un coût estimé historiquement importé remplace le calcul du modèle technique.
- Le titre commercial change quand on choisit une tâche bibliothèque.
- Les affectations et dates du planning deviennent deux calendriers indépendants.
- Une création de document ou une commande devient automatiquement une consommation réelle.
- Une donnée supposée vraie par un modèle IA est injectée dans Supabase sans validation.

## Sortie obligatoire de toute intervention

Résumé : objectif, contrats vérifiés, fichiers et tables modifiés, effets sur modules voisins, tests exécutés (avec résultats), risques connus, écarts ouverts, état exact (branche / PR / main / Vercel / Supabase).
