# Batipro — instructions communes Codex

Application de production React 19, TypeScript, Vite, Supabase et Vercel. Utiliser le français pour les comptes rendus.

## Référentiel produit obligatoire

Avant tout travail de conception, de correction, de refonte d'écran, de calcul, de base de données ou de droits d'accès, **lire intégralement** :

- `docs/product/referentiel/00-LIRE-EN-PREMIER.md`
- `docs/product/referentiel/01-VISION-ET-CONTRATS.md`
- `docs/product/referentiel/02-CARTE-DES-MODULES.md`
- `docs/product/referentiel/03-PROTOCOLE-DE-CHANGEMENT.md`
- `docs/product/referentiel/04-ECARTS-ET-DECISIONS.md`
- `docs/product/referentiel/05-AGENTS-ET-ACCES.md`
- `docs/product/referentiel/06-VISUEL-GRAPHIQUE.md`

Cet ensemble est visible pour les administrateurs dans **Batipro → Paramètres → Référentiel Batipro**. Il décrit le contexte, mais ne remplace jamais l'inspection du code, des migrations appliquées et des tests réels.

**IMPORTANT — édition depuis Batipro :** après la migration `20261214160000_admin_project_reference_documents.sql`, les chapitres sauvegardés par l'administrateur dans `public.project_reference_documents` sont les versions métier **actives**. Les Markdown de GitHub sont des valeurs de départ, pas nécessairement les dernières décisions. Avant de coder, interroger les versions actives via une connexion Supabase **en lecture seule autorisée**, ou demander un export « Copier les sept fiches pour une IA » issu du compte admin. Ne jamais supposer que le dépôt GitHub est à jour lorsqu'il existe une révision administrateur. Ne pas utiliser de clé service_role ni contourner la RLS pour cette lecture.


**La règle :** ne pas corriger une demande ponctuelle en créant un deuxième parcours ou une source de données parallèle sans analyser le flux métier et ses dépendances.
Dans toute PR importante : documenter **but**, **objets et modules impactés**, **état réellement vérifié**, **conséquences sur les modules voisins**, **tests** et **écarts encore ouverts**.
Si l'architecture ou les règles changent, mettre les fiches du référentiel à jour dans la même PR.

## Limite de l'autonomie de l'IA

**NE PAS changer ce qui n'est pas demandé.** Distinguer modifications explicitement demandées, dépendances techniques indispensables (minimales et justifiées), et suggestions annexes (**non implémentées**). Les règles de ce référentiel peuvent évoluer : signaler une incohérence, proposer la nouvelle règle et attendre la validation avant de modifier sa portée métier. Ne jamais altérer silencieusement une règle pour faire passer son code. Pour les modifications visuelles, suivre `06-VISUEL-GRAPHIQUE.md` et montrer le comparatif avant/après.

## Avant toute intervention
- Lire ce fichier, les Skills concernés, les fichiers touchés et les conventions existantes.
- Inspecter la branche, le statut Git, les commits récents et le diff. Ne jamais travailler directement sur main.
- Définir le périmètre. Garder Supabase comme source de vérité des données métier persistantes.
- Décomposer uniquement les travaux véritablement indépendants en sous-agents. Ne pas démarrer cinq agents pour une correction simple.
- Séparer exploration/architecture/tests/revue, et attribuer la modification d'un fichier à un seul agent à la fois.

## Coordination
- Responsable principal : planifier, dispatcher, recueillir les résultats, intégrer, valider, rendre compte.
- Architecte : conception et dépendances, recommandations sans modifier le code par défaut.
- Développeur React : UI et logique métier typée, sans accès aux migrations par défaut.
- Expert Supabase : schémas, RLS, Edge Functions et migrations, sans déploiement.
- Testeur : tests ciblés, typecheck, lint, build, reproduction des régressions.
- Auditeur : revue indépendante en lecture seule, risques sécurité et intégration.
- Faire intervenir l'auditeur après les changements, en lui fournissant le diff et non les seules explications du développeur.

## Invariants
- Ne pas utiliser querySelector, recherche de libellés ou setter DOM impératif pour contourner React ; utiliser état React, props et services typés.
- Ne pas masquer les erreurs TypeScript en élargissant les types à unknown/any ou en désactivant des contrôles.
- Ne pas introduire de seconde source de vérité localStorage à côté de Supabase.
- Ne jamais réécrire une migration déjà appliquée. Créer une migration corrective, vérifier RLS et search_path des fonctions security definer.
- Ne jamais divulguer de clé service_role, secret, fichier .env ou données clients.
- Conserver les fonctionnalités de main ; résoudre les conflits en intégrant les comportements, pas en choisissant aveuglément ours/theirs.
- Ne jamais lancer de push, fusion sur main, migration distante, fonction Edge distante ni déploiement production sans accord explicite.

## Contrôles avant proposition de PR
1. git diff --check et recherche des marqueurs de conflit.
2. npx tsc --noEmit -p tsconfig.app.json (si ce tsconfig existe) ; sinon npm run build.
3. ESLint ciblé sur les fichiers modifiés.
4. npm run build.
5. Vérification des secrets dans le diff et des migrations si concernées.
6. Revue indépendante pour toute modification complexe ou sensible.
7. Vérification des contrats du référentiel et des modules voisins concernés.
8. Revue métier de l'UX pour toute modification du parcours d'un chantier, avec preuve visuelle avant la mise en production.

Ne pas prétendre avoir exécuté des contrôles si l'environnement ne le permet pas. Signaler les échecs préexistants séparément. Préférer une PR brouillon non fusionnée, et demander approbation avant toute action distante non indispensable.
