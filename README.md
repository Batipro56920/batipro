# Batipro

ERP de gestion de chantier, devis, ressources et rentabilité, construit avec React, TypeScript, Supabase et Vercel.

## Comprendre le projet avant de le modifier

Le point d'entrée de toute IA et de tout développeur est **[AGENTS.md](AGENTS.md)**. Il mène au [référentiel produit](docs/product/referentiel/00-LIRE-EN-PREMIER.md) : vision métier, contrats entre objets, carte des modules, protocole de changement et écarts connus.

Dans Batipro, l'équipe d'administration retrouve les mêmes fiches dans **Paramètres → Référentiel Batipro**. Ces documents proviennent directement du dépôt GitHub et ne stockent aucune donnée métier locale.

> Le référentiel est un premier inventaire, pas une certification complète. Une IA doit toujours inspecter les fichiers et la base réellement déployés et déclarer les zones non vérifiées.

## Développement

- `npm ci`
- `npx tsc --noEmit -p tsconfig.app.json`
- `npm run lint`
- `npm run build`

Les modifications d'architecture, de calcul, de droits ou de parcours utilisateur exigent une étude d'impact et une mise à jour des documents correspondants.
