# Agents IA : sources, accès et limites

## Séparation des rôles

| Agent / fonction | Source de contexte produit | Données métier autorisées | Écritures |
|---|---|---|---|
| Raul bureau (`raul-chatbot`) | `supabase/functions/_shared/project-context.ts`, contexte métier de la requête | Selon profil et droits Batipro | Ne pas prétendre avoir exécuté une action non autorisée |
| Raul terrain (`raul-chatbot`, scope intervenant) | **Contexte réduit** `projectContextForWorker()` | Chantier autorisé seulement, jamais coûts/marges entreprise | Pas d'écriture métier libre |
| COCO Direction (`coco-direction-assistant`) | `projectContextForBackoffice()` ajouté **même avec un prompt personnalisé** | Administrateur autorisé, données transmises en lecture seule | Propositions, validation humaine avant effet |
| Génération bibliothèque (`generate-task-template`) | `projectContextForBackoffice()` + prompt technique | Données explicitement fournies à la génération | Résultat JSON / brouillon, pas une source de coût |
| Autres fonctions IA existantes | **À auditer et adapter** selon leur autorisation spécifique | À vérifier | Ne pas présumer d'une couverture exhaustive |

## Versions administrateur et utilisation par les agents

L'écran admin est éditable. `project_reference_documents` conserve le texte actif, `project_reference_document_history` conserve les versions et permet de reprendre une ancienne rédaction comme **nouvelle version**, sans écraser l'historique.

Les points d'entrée autorisés de Raul bureau et COCO Direction chargent les chapitres pertinents de Supabase dans leur contexte. Le Raul terrain garde un contexte réduit. Le générateur de modèles sans contrôle de permission serveur suffisant conserve un contexte technique statique : il ne lit **pas** le texte privé saisi par l'administrateur.

Les agents de développement externes n'accèdent pas encore automatiquement aux révisions Supabase ; utiliser le bouton « Copier les six fiches » pour leur transmettre le contexte actuel et ouvrir une PR de synchronisation des règles approuvées.

## Source commune

Les fiches de `docs/product/referentiel/` constituent le référentiel maître des objectifs, règles et écarts.
`supabase/functions/_shared/project-context.ts` est une **projection courte et non sensible** utilisée par les prompts serveur.
Les modifications de contrats doivent actualiser **les deux** dans une même PR ; CI vérifie leur présence et leur import.
À terme, la projection pourra être générée automatiquement depuis un format métier structuré pour éliminer toute divergence.

## Limites techniques incontournables

1. Un prompt ne procure aucun accès direct à une table. Chaque fonction doit récupérer uniquement les données qu'elle est autorisée à lire.
2. Le contexte produit ne doit contenir ni nom de client, ni prix confidentiel, ni jeton.
3. Ne jamais transmettre le contexte bureau à l'agent terrain.
4. Si les données du module ne sont pas incluses dans l'appel, l'agent doit l'indiquer, sans inventer.
5. Le modèle ne peut ni modifier des droits, ni approuver une marge, ni changer silencieusement les modèles techniques.
6. La consultation du référentiel dans le front est une aide à la lecture, **pas** un accès d'édition ni une intelligence d'audit automatisée.

## Vérification avant déploiement des fonctions

- RLS, portée et contrôle des accès de chaque fonction.
- Recherche des données exposées au modèle (le contexte bureau ne doit pas atteindre un intervenant).
- Examen de la forme et du volume du prompt, de la taille des réponses et des erreurs.
- Test avec un administrateur et avec un intervenant, chacun dans sa portée.
- Approbation explicite avant déploiement Supabase.

## Étape suivante pour une couverture intégrale

Inventorier chaque Edge Function et ses consommateurs, puis recenser les données et permissions nécessaires. Inclure les règles pertinentes dans les prompts au lieu d'injecter arbitrairement l'ensemble des données du projet.
