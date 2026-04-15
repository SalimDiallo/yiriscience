# TODO - Yiri Science

## ✅ Terminé - Expansion Algèbre + Drag & Drop (2026-04-15)

### Objectif
1. Enrichir la section algèbre avec 3 nouvelles expériences interactives visuelles
2. Ajouter le drag & drop des vecteurs pour manipulation directe

### Réalisations

#### 🎨 Nouvelles Expériences

1. **Transformations Linéaires** (`/math/algebra/linear-transformations`)
   - ✅ Grille de points interactive qui se transforme
   - ✅ 10 presets de transformations (rotation, réflexion, cisaillement, etc.)
   - ✅ Animation smooth avec interpolation ease
   - ✅ Calcul et affichage du déterminant et trace
   - ✅ Vecteurs de base (i, j) et leurs transformés (i', j')
   - ✅ Sidebar de contrôle avec matrice éditable
   - ✅ Options d'affichage (grille, vecteurs)

2. **Valeurs Propres** (`/math/algebra/eigenvalues`)
   - ✅ Calcul automatique des valeurs propres (complexes supportées)
   - ✅ Calcul des vecteurs propres pour valeurs réelles
   - ✅ Cercle de 24 vecteurs unitaires qui se transforment
   - ✅ Vecteurs propres mis en évidence (restent dans leur direction)
   - ✅ Lignes de direction en pointillés
   - ✅ Indicateur si valeurs propres complexes (pas de vecteurs propres réels)
   - ✅ 6 presets pédagogiques

3. **Déterminants** (`/math/algebra/determinants`)
   - ✅ Carré unitaire transformé en parallélogramme
   - ✅ Visualisation de l'aire = |det(A)|
   - ✅ Couleur différente selon signe du déterminant
   - ✅ Indicateurs : orientation préservée/inversée/singulière
   - ✅ Grille optionnelle pour voir déformation globale
   - ✅ Vecteurs colonnes de la matrice affichés
   - ✅ 8 presets avec explications

#### 🛠 Mises à jour de l'interface

- ✅ Page d'aperçu `/math/algebra` mise à jour (5 expériences au lieu de 2)
- ✅ Grille passée en 3 colonnes (responsive : sm:2, lg:3)
- ✅ Suppression du placeholder "Prochainement"
- ✅ Navigation enrichie dans `layout.tsx` (6 liens)
- ✅ Design cohérent avec expériences existantes (fond cahier Seyes)

#### 📐 Architecture technique

- ✅ Calculs mathématiques optimisés avec `useMemo`
- ✅ Animations fluides avec `requestAnimationFrame`
- ✅ Interpolation smooth : `easeT = t * t * (3 - 2 * t)`
- ✅ Projection SVG cohérente
- ✅ Gestion des cas particuliers (matrices singulières, valeurs propres complexes)

#### 🎯 Drag & Drop des Vecteurs

- ✅ **Transformations Linéaires** : Cercles draggables sur i' et j' (bleu/fuchsia)
- ✅ **Valeurs Propres** : Vecteurs colonnes en pointillés (rouge/vert) draggables
- ✅ **Déterminants** : Drag des colonnes → parallélogramme se redessine
- ✅ État `draggedVector` (0 | 1 | null) pour gérer le drag
- ✅ Séparation pan / drag (pas de conflit)
- ✅ Feedback visuel : hover scale(1.25), cursor grab
- ✅ Recalcul en temps réel : eigenvalues, déterminant, trace

### Technologies
- Next.js 15 / React
- SVG pour le rendu mathématique
- Tailwind CSS pour le styling
- TypeScript pour la robustesse

---

## 🎯 Prochaines étapes suggérées

### Algèbre
- [ ] Ajouter une expérience "Systèmes d'équations linéaires"
- [ ] Ajouter une expérience "Espaces vectoriels" (combinaisons linéaires)
- [ ] Ajouter des animations d'introduction pour chaque concept

### Autres domaines
- [ ] Créer section "Analyse" (limites, dérivées, intégrales)
- [ ] Créer section "Probabilités" (lois, distributions)
- [ ] Créer section "Géométrie" (transformations, courbes)

### Améliorations générales
- [ ] Ajouter un mode sombre
- [ ] Ajouter des tooltips explicatifs
- [ ] Ajouter un système de progression utilisateur
- [ ] Ajouter des exercices interactifs
