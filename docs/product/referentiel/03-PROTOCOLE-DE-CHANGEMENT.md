# Protocole anti-régression — agents et développeurs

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

- Lire `AGENTS.md` et les cinq fiches du référentiel.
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
