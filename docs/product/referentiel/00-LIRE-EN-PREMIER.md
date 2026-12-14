# Référentiel Batipro — lire en premier

Statut : **référentiel initial**, documenté le 14 décembre 2026 à partir des sources GitHub. Ce n'est **pas** un audit exhaustif de tous les flux et de toutes les tables.

## Pourquoi ce référentiel existe

Batipro a accumulé des fonctions et des évolutions locales qui ont parfois rompu d'autres parcours. Le but de ce référentiel est de fixer le sens de chaque objet métier, l'emplacement de sa source de vérité, les liens entre modules, et les vérifications à faire **avant** de modifier le code.

### Ordre de lecture obligatoire pour tout agent

1. `AGENTS.md` et les instructions de la tâche.
2. **Ce référentiel** : `00-LIRE-EN-PREMIER.md`, `01-VISION-ET-CONTRATS.md`, `02-CARTE-DES-MODULES.md`, `03-PROTOCOLE-DE-CHANGEMENT.md`, `04-ECARTS-ET-DECISIONS.md`, `05-AGENTS-ET-ACCES.md`, `06-VISUEL-GRAPHIQUE.md`.
3. Le code courant sur `main` des services et des vues concernés.
4. Les migrations Supabase et les politiques RLS réellement déployées, si la modification touche aux données.
5. Les tests existants et la charte UX `docs/charte-ux-batipro.md`.

**Hiérarchie des preuves :** code/version et base réellement déployés > tests vérifiés > décision métier approuvée > documentation descriptive > ancienne proposition ou capture. Si ces sources divergent, **signaler** le conflit : ne pas inventer une cohérence.

## Gouvernance des changements

Le référentiel protège la cohérence du produit, mais **ne donne aucune autorisation autonome de refondre un module hors demande**. Les évolutions de règles doivent être proposées avec comparaison « avant/après », impacts et validation métier. La fiche `03-PROTOCOLE-DE-CHANGEMENT.md` est le mode d'emploi obligatoire ; la fiche `06-VISUEL-GRAPHIQUE.md` couvre les interfaces et graphiques.

## Règles immédiates

- **Ne pas confondre désignation vendue et tâche technique**.
- Une modification d'écran n'autorise pas une modification silencieuse du modèle métier ou du calcul.
- Ne pas dupliquer les saisies métier entre Préparer et Produire.
- Ne pas afficher un coût comme fiable si des données nécessaires manquent.
- Les prix/quantités commerciales ne doivent pas changer lorsqu'on ajuste un modèle technique.
- Pas de second état persistant concurrent de Supabase dans localStorage.
- Les données réelles (pointages, consommations) ne modifient pas automatiquement un ratio bibliothèque.
- Tout lien vers un module ou un champ doit être vérifié contre le dépôt courant avant toute intervention.
- **Les agents n'ont pas carte blanche sur la production.** Une PR revue et testée précède toute fusion sur `main`.

## Édition administrateur et versions actives

L'écran **Compte administrateur → Paramètres → Référentiel Batipro** permet de consulter et de modifier les six fiches. Les documents Markdown du dépôt restent des valeurs initiales et la documentation de travail des agents de développement. Dès qu'un chapitre est enregistré dans l'application, **Supabase devient la source de vérité de ce chapitre pour Batipro et les agents de direction autorisés** ; un historique immuable de versions est conservé.

Les modifications effectuées dans Batipro **ne créent pas automatiquement un commit GitHub** : avant une intervention de développement, exporter ou copier les versions actives et les comparer aux fichiers du dépôt, puis réconcilier la documentation dans la PR. Ne pas considérer les fichiers GitHub comme la version approuvée lorsqu'un chapitre comporte une version Supabase.

La table et ses politiques sont décrites dans `supabase/migrations/20261214160000_admin_project_reference_documents.sql` ; l'application nécessite cette migration pour permettre l'enregistrement.

## Comment maintenir ce référentiel

Toute PR qui modifie un comportement transversal, une table, une formule, une permission ou le parcours d'un module doit modifier les documents pertinents **dans la même PR**. La revue vérifie les régressions et les divergences code/documentation.

Les fiches distinguent : **Observé dans le dépôt**, **Décision métier cible**, **Non vérifié / à traiter**. « Présent dans le code » ne signifie pas « testé en situation réelle ».

## Ce que cet espace ne fait pas encore

Il ne scanne pas automatiquement les données clients, les migrations appliquées ou les modifications de chaque fichier. Il ne garantit pas qu'un agent ait lu tout le projet : il impose un point d'entrée explicite et fournit des liens de code à ouvrir. Le catalogue des modules doit être progressivement audité et complété.
