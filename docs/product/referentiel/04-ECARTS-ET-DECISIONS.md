# Écarts connus, décisions et suivi

Ce registre commence le 14 décembre 2026 et doit évoluer au fil des PR. Il **ne constitue pas** une preuve que les bugs sont résolus. Il distingue le besoin exprimé du statut vérifié dans la codebase.

| Sujet | Objectif décidé | État de vérification / risque |
|---|---|---|
| Désignations et tâches | Désignation commerciale unique liée à une ou plusieurs tâches techniques réutilisables | Structure de liaison présente dans le code ; UX réelle à revoir selon les parcours |
| Architecture | Bâtiment → étage/niveau → pièce ; facultative par prestation | Arborescence et éditeur présents ; couverture des héritages de zones et tests réels à auditer |
| Intervenants | Affecter les personnes et contrôler leur accès, sans confondre planning | Affectations multiples présentes ; synchronisation planning complète **non certifiée** |
| Ratios prévisionnels | MO, matériaux, consommables, matériel et frais depuis bibliothèque | Services de calcul présents ; cohérence de toutes les vues / champs historiques à auditer |
| Réel et apprentissage | Pointages, quantités exécutées et consommation réellement mesurée ; retour d'expérience validé | Saisie et observation présentes ; amortissement matériel imputé à la tâche et coût réel complet **à finaliser** |
| Achats et stock | Une seule valorisation de chaque dépense ; commande ≠ consommation | Les vues distinguent certaines sources ; rapprochement automatique complet **non certifié** |
| Libellés importés | Afficher des désignations propres, sans prix/TVA répétés dans le titre | Nettoyage d'affichage présent pour certains formats ; imports historiques hétérogènes |
| UX Préparer / Produire | Une fiche métier unique, compacte, non dupliquée | Structure présente ; validation utilisateur sur écran connecté nécessaire |
| Agents IA | Comprendre l'ensemble du projet avant de changer une fonction | Ce référentiel est un **premier garde-fou** ; ingestion automatique des sources et contrôles obligatoires à construire |

## Décision du 14 décembre 2026 — édition par compte administrateur

- Le dirigeant peut consulter, éditer et réviser les référentiels depuis son interface administrateur.
- L'enregistrement utilise une table Supabase protégée par RLS et avec contrôle de version.
- Raul bureau et COCO Direction doivent utiliser les versions actives ; les agents terrain n'accèdent jamais à la documentation confidentielle.
- L'édition dans Batipro ne pousse pas automatiquement sur GitHub ; la synchronisation avec les agents de développement reste un écart documenté à traiter.

## Décision du 14 décembre 2026 — règles évolutives et périmètre des IA

- Les référentiels encadrent la cohérence générale, mais ne permettent pas aux IA de modifier des fonctionnalités non demandées.
- Chaque changement distingue le périmètre demandé, les dépendances indispensables et les améliorations facultatives.
- Une règle devenue inadaptée peut faire l'objet d'une proposition motivée : **elle ne change qu'après validation** du responsable métier.
- Une fiche « Visuel / Graphique » décrit les principes UX, les schémas et les validations visuelles. Elle est éditable depuis le compte administrateur.
- Les modifications de fond du référentiel doivent être datées, expliquées et conservées dans l'historique.

## Nouvelles décisions

Toute décision validée par l'utilisateur doit être ajoutée ici avec :
- **Date et contexte** ;
- **Règle tranchée** et conséquences ;
- **Code / tests concernés** ;
- **Validation** ;
- **Ce qui reste ouvert**.

Ne pas transformer une intention, un ancien chat ou une suggestion d'agent en règle métier sans validation.
