# Cartographie initiale des modules et dépendances

Ces lignes sont **des points d'entrée identifiés dans le dépôt au 14/12/2026**, et non la certification fonctionnelle de l'ensemble de Batipro. Ouvrir les fichiers avant chaque modification.

| Domaine | Pourquoi | Écran/entrée | Services / moteur identifiés | Contrats à préserver |
|---|---|---|---|---|
| CRM et projets | De l'opportunité au dossier commercial | `src/pages/CrmPage.tsx`, `src/pages/ProjectsPage.tsx` | `src/services/devis.service.ts` pour les lignes devis | Client, devis, désignation, prix commercial |
| Devis et import | Ce qui est vendu et à quel prix | `src/components/chantiers/DevisImportDrawer.tsx` | `src/services/devis.service.ts` | Ne pas confondre désignation et tâche, prix vente ≠ coût |
| Chantiers / Préparer | Organiser une prestation avant exécution | `src/features/chantiers/pages/ChantierPreparationSection.tsx`, `src/features/chantiers/components/DesignationsPreparationPanel.tsx` | `src/services/chantierTasks.service.ts` | Une fiche commerciale, moyens, personnes, zones |
| Bibliothèque de tâches | Modèles métier et ratios réutilisables | `src/pages/BibliothequeTasksPage.tsx`, `src/components/TaskTemplateDrawer.tsx` | `src/services/taskLibrary.service.ts`, `src/services/taskTemplatePreparation.service.ts` | Le modèle définit la technique, pas la prestation vendue |
| Coût prévisionnel | Valoriser les ressources sans faux coût | `src/features/chantiers/components/DesignationsPreparationPanel.tsx` | `src/services/designationTechnicalCosts.service.ts`, `src/services/taskCostBasis.ts` | Coût composé et complet ou « non calculé » |
| Architecture du chantier | Cibler bâtiment, étage, pièce | `src/pages/ChantierPage.tsx`, `src/features/chantiers/components/ChantierLocationTree.tsx` | `src/services/chantierZones.service.ts`, `src/services/chantierTaskZones.service.ts` | Préserver la hiérarchie et la sélection facultative |
| Intervenants et accès | Affectations et autorisations | `src/pages/IntervenantsPage.tsx`, portail intervenant | `src/services/chantierTaskAssignees.service.ts`, permissions profils | Auth et RLS, distinctes des dates/planning |
| Planning général | Affectation temporelle, ressources et charge | `src/pages/CentralPlanningPage.tsx` | Services planning à inspecter avant édition | Ne pas créer de calendrier parallèle par tâche |
| Produire / terrain | Pointer des heures, quantités et consommations réelles | `src/pages/ChantierPage.tsx`, panneau des désignations | `src/services/chantierTimeEntries.service.ts`, `src/services/chantierTaskMaterialConsumptions.service.ts` | Factures/commandes ≠ consommation |
| Produits et consommables | Catalogues d'achat et besoins | `src/features/product-catalog/pages/ProductCatalogPage.tsx`, `src/pages/ConsumablesPage.tsx` | Catalogue, prix et achats à vérifier selon le flux | Ne pas créer une seconde source de produit |
| Fournisseurs et achats | Commander, livrer, suivre les dépenses | `src/pages/FournisseursPage.tsx` et commandes | `src/services/chantierPurchaseRequests.service.ts` | Rapprocher commandes, factures et sorties stock |
| Rentabilité / budget | Prévu versus coûts suivis | `src/pages/RentabilitePage.tsx`, `src/components/chantiers/BudgetTab.tsx` | `src/services/chantierBudget.service.ts` | Ne pas mélanger résultat comptable et production technique |
| IA COCO et agents | Lire le métier et proposer des actions | `src/pages/AssistantDirectionPage.tsx`, fonctions Edge IA | `docs/coco-agent-architecture.md` ; fonctions Supabase | Modèle IA propose, code métier calcule, humain valide |
| Gestion entreprise et permissions | Paramètres et accès | `src/pages/MonEntreprisePage.tsx`, `src/pages/ProfileAccessPresetsPage.tsx` | Paramètres et droits profils | Vérifier les rôles et RLS avant exposition |

## Dépendances qui doivent être analysées ensemble

- **Import/devis** → désignations → tâches chantier → modèles → budget/rentabilité.
- **Architecture** → sélection zones → tâches → accès terrain → documents.
- **Intervenants** → affectation → permissions → planning → pointages.
- **Tâche bibliothèque** → coûts unitaires → achats prévus → dépenses réelles → retour d'expérience.
- **Fournisseur** → bon de commande → réception/stock → consommation → coût réel.

Une modification dans un de ces chemins exige une vérification des autres composants du même chemin.

## Comment terminer l'inventaire

Pour chaque module, ajouter : table(s) Supabase, Edge Functions, permissions, événements d'entrée/sortie, scénario de test concret, propriétaire métier, statut de validation, liens vers fichiers et migrations. Les lignes non auditées doivent rester **« à vérifier »** et ne jamais être présentées comme garanties.
