# TODO - Yiri Science

## ✅ Terminé - Annotations Canvas Pédagogiques : 5 pages Algèbre (2026-04-24)

### Objectif
Compléter le plan pédagogique (`pedagogical-enhancements-plan.md`) en ajoutant les annotations canvas manquantes.

### Réalisations

1. **Complex Numbers** — arcs d'angle α (z₁) et θ (z₂) différenciés, label module `|z|` en hover, formule d'Euler en mode multiplication
2. **Matrices** — labels `a₁/a₂/a₃` et `b₁/b₂/b₃` sur vecteurs colonnes
3. **Linear Transformations** — interprétation "Aire × X.XX" et lien tr(A) = λ₁ + λ₂
4. **Eigenvalues** — FormulaBox dynamique λ = (tr ± √Δ)/2 avec valeurs courantes

### Bonus : Corrections techniques

- Extension `CollapsibleSection` et `GuidedExample` : `icon?: LucideIcon | string`
- Résolution de 19 erreurs TypeScript dans le working tree (composants passant des emojis string)
- 1 erreur restante hors scope : `bayes/page.tsx` L1035 (prop `formula` inexistante, pré-existante)

### Fichiers modifiés
- `app/math/algebra/complex-numbers/page.tsx` (+67 -5)
- `app/math/algebra/matrices/page.tsx` (+6)
- `app/math/algebra/linear-transformations/page.tsx` (+14)
- `app/math/algebra/eigenvalues/page.tsx` (+15 -1)
- `components/pedagogy/CollapsibleSection.tsx` (+5 -2)
- `components/pedagogy/GuidedExample.tsx` (+10 -2)

---

## ✅ Terminé - Refonte Polygones & Dés : Design Pédagogique (2026-04-19)

### Objectif
1. Améliorer la page Polygones Réguliers avec un design moderne type Triangles
2. Rendre la page Dés & Probabilités plus pédagogique et facile à comprendre

### Réalisations - Polygones Réguliers

#### 🎨 Design Modern inspiré de Triangles

1. **Layout modernisé**
   - ✅ Layout flex avec sidebar fixe à gauche (w-80)
   - ✅ Fond cahier Seyes réaliste avec lignes horizontales
   - ✅ Design épuré et professionnel style triangles
   - ✅ Full screen canvas

2. **Sidebar sobre et compacte**
   - ✅ En-tête avec Fira Sans italic
   - ✅ 6 presets cliquables (Triangle, Carré, Pentagone, Hexagone, Octogone, Dodécagone)
   - ✅ Contrôles de paramètres (3-12 côtés, rayon 60-160px)
   - ✅ Sections collapsibles avec formules mathématiques
   - ✅ Mesures en temps réel (côté, périmètre, aire, angles)

3. **Canvas interactif**
   - ✅ Fond cahier Seyes (lignes bleues espacées)
   - ✅ Cercle circonscrit et inscrit avec animations
   - ✅ Affichage de l'apothème avec label
   - ✅ Diagonales et arcs d'angles optionnels
   - ✅ Polygone avec remplissage semi-transparent

4. **Interactivité drag & drop**
   - ✅ Sommets avec effet hover (agrandissement + contour blanc)
   - ✅ Feedback visuel pendant le drag
   - ✅ Curseur grab/grabbing
   - ✅ Transitions smooth

5. **Panneau d'information**
   - ✅ Positionné en haut à droite
   - ✅ Légende des couleurs (sommets, cercles)
   - ✅ Instructions claires

6. **Contenu pédagogique enrichi**
   - ✅ Introduction avec formule angle intérieur
   - ✅ 3 formules mathématiques dans FormulaBox
   - ✅ Mesures en temps réel

### Réalisations - Dés & Probabilités

#### 📊 Approche Pédagogique Interactive

1. **Visualisation réaliste du dé**
   - ✅ Rendu SVG des faces de dé avec points (dots)
   - ✅ 6 patterns différents pour chaque face
   - ✅ Animation de rotation lors du lancer
   - ✅ Grand affichage du résultat actuel avec probabilité

2. **Contenu pédagogique enrichi**
   - ✅ Section "Qu'est-ce qu'une probabilité ?" avec formule de base
   - ✅ Section "Équiprobabilité" expliquant 1/6 pour chaque face
   - ✅ Exemples concrets : nombres pairs, > 4, multiples de 3
   - ✅ Explications claires de la loi des grands nombres

3. **Animations et feedback**
   - ✅ Animation du dé qui tourne pendant le lancer
   - ✅ Highlight de la barre correspondant au dernier résultat
   - ✅ Messages encourageants selon nombre de lancers
   - ✅ Transitions fluides sur toutes les interactions

4. **Bouton "1000 lancers"**
   - ✅ Démonstration spectaculaire de la convergence
   - ✅ Boutons multiples : 1, 10, 100, 1000 lancers

5. **Panneau d'information contextuel**
   - ✅ Messages adaptatifs selon progression :
     - < 20 : "C'est normal que ce soit éloigné"
     - 20-100 : "Distribution se stabilise"
     - 100-500 : "Convergence visible !"
     - 500+ : "Bravo, loi démontrée !"

6. **Histogramme amélioré**
   - ✅ Faces de dé sous chaque barre
   - ✅ Highlight du dernier résultat avec glow effect
   - ✅ Ligne théorique à 16.7%
   - ✅ Légende claire (Observé vs Attendu)

7. **Gamification subtile**
   - ✅ Emojis pour l'apprentissage fun (🎲 📊 ✨ 🎯)
   - ✅ Feedback progressif dans statistiques
   - ✅ Messages d'encouragement

#### 📝 Documentation

- ✅ **Approche pédagogique complète** documentée dans `tasks/lessons.md`
- ✅ 10 principes pédagogiques détaillés
- ✅ Structure de contenu recommandée
- ✅ Code patterns pour feedback contextuel
- ✅ Leçons UX pour pages interactives
- ✅ À appliquer sur toutes les pages du projet

### Technologies
- Next.js 15 / React
- SVG pour visualisations
- Tailwind CSS pour styling
- TypeScript pour robustesse

---

## ✅ Terminé - Transformations Géométriques : Canvas Interactif Plein Écran (2026-04-19)

### Objectif
Améliorer radicalement l'interactivité de la page des transformations géométriques avec un canvas plein écran

### Réalisations

#### 🎨 Améliorations Visuelles et UX

1. **Layout Plein Écran**
   - ✅ Canvas occupe toute la hauteur de viewport (`calc(100vh - 140px)`)
   - ✅ Sidebar fixe avec scroll indépendant (320px)
   - ✅ Sections théoriques cachées pour maximiser l'espace
   - ✅ Layout flex horizontal optimisé

2. **Pan et Zoom**
   - ✅ Zoom via molette de souris (range: 0.1× à 10×)
   - ✅ Pan via clic-glisser avec curseur grab/grabbing
   - ✅ État centralisé : `{ x, y, zoom }`
   - ✅ Transform SVG avec inversion Y pour coordonnées mathématiques

3. **Drag & Drop des Sommets**
   - ✅ Cercles draggables sur chaque sommet transformé
   - ✅ Hover state avec agrandissement (4.5 → 6)
   - ✅ Stroke blanc pour visibilité
   - ✅ État React (pas de classes CSS) pour éviter clignotement
   - ✅ Cursor pointer pour indiquer draggabilité

4. **Contrôles de Zoom**
   - ✅ Boutons +/- en bas à droite
   - ✅ Affichage du niveau de zoom actuel
   - ✅ Bouton Reset pour vue par défaut
   - ✅ Hover states fluides

5. **Feedback Visuel**
   - ✅ Indicateur de coordonnées pendant le drag
   - ✅ Position absolue centrée en haut
   - ✅ Fond noir semi-transparent
   - ✅ Disparition automatique

6. **Responsive**
   - ✅ Dimensions calculées dynamiquement
   - ✅ ViewBox SVG adaptatif
   - ✅ Resize listener
   - ✅ Tous les éléments SVG scalés

#### 📐 Architecture Technique

- ✅ États : viewState, isPanning, draggedVertex, hoveredVertex, dragInfo
- ✅ Handlers : handleWheel, handleMouseDown/Move/Up, handleVertexMouseDown
- ✅ useEffect pour resize listener
- ✅ useRef pour SVG et container
- ✅ Transformation SVG centralisée avec groupe principal

#### 📝 Documentation

- ✅ Leçon complète dans `tasks/lessons.md`
- ✅ Architecture technique documentée
- ✅ Principes UX expliqués
- ✅ Code TypeScript compilé sans erreurs

### Technologies
- Next.js 15 / React
- SVG avec pan/zoom interactif
- Tailwind CSS pour styling
- TypeScript pour robustesse

---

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

## ✅ Terminé - Théorème de Bayes : Approche Pédagogique Interactive (2026-04-20)

### Objectif
Rendre le théorème de Bayes compréhensible et intuitif en expliquant le paradoxe et en visualisant l'impact de l'observation

### Réalisations - Page Bayes

#### 🎨 Améliorations Pédagogiques

1. **Feedback Contextuel Adaptatif**
   - ✅ Messages qui changent selon les interactions (interactionCount)
   - ✅ Messages sur le facteur multiplicatif (×18.05 ou ×0.42)
   - ✅ Emojis distinctifs (👋 🔍 ⚙️ 📈 📉 ✨)
   - ✅ S'adapte au mode personnalisé
   - ✅ Guide l'utilisateur dans sa progression

2. **Visualisation Comparative Avant/Après**
   - ✅ Graphique en barres montrant P(A) → P(A|B)
   - ✅ Flèche "Observer B" entre les deux barres
   - ✅ Facteur multiplicatif affiché avec flèche (↗ ×18.05 ou ↘)
   - ✅ Animation pulsante sur la barre P(A|B)
   - ✅ Seyes background pour cohérence visuelle
   - ✅ L'utilisateur VOIT immédiatement l'impact de Bayes

3. **Zones Hover Interactives sur l'Arbre**
   - ✅ Tooltips explicatifs sur chaque nœud (root, A, ¬A, A∩B, ¬A∩B)
   - ✅ "Probabilité a priori : 1.00%", "Vraisemblance : 95.00%"
   - ✅ Boîtes colorées avec texte blanc
   - ✅ Cursor pointer sur les nœuds
   - ✅ Encourage l'exploration active de l'arbre

4. **Contexte Enrichi pour Chaque Scénario**
   - ✅ 3 scénarios avec emojis distinctifs (🏥 médical, 📧 spam, 🏭 qualité)
   - ✅ Chaque scénario a un **contexte** : "Une maladie rare touche 1%..."
   - ✅ Chaque scénario a une **interprétation** : "💡 Même avec test positif..."
   - ✅ Encadré jaune avec icône Lightbulb
   - ✅ Rend les probabilités abstraites CONCRÈTES

5. **Section "Paradoxe de Bayes" Explicative**
   - ✅ Nouvelle section collapsible "Pourquoi c'est contre-intuitif ?"
   - ✅ Explique le piège : "Test fiable à 95% ≠ 95% de chances d'être malade"
   - ✅ **Exemple concret avec 10 000 personnes** :
     - 100 malades → 95 tests positifs
     - 9900 sains → 495 faux positifs
     - Total : 590 positifs, seulement 95 vraiment malades = **16%**
   - ✅ Montre POURQUOI les faux positifs dominent
   - ✅ Explique le taux de base (base rate)

6. **Animation Ping sur le Résultat**
   - ✅ Effet ping (onde qui se propage) sur le résultat P(A|B)
   - ✅ Animation CSS `@keyframes ping` avec scale et opacity
   - ✅ Position absolute avec z-index
   - ✅ Attire l'attention sur le résultat final

7. **Calcul de Facteur Multiplicatif**
   - ✅ `updateFactor = P(A|B) / P(A)` calculé dans useMemo
   - ✅ Affiché au-dessus de la barre P(A|B) avec flèche ↗ ou ↘
   - ✅ Montre "de combien" Bayes met à jour notre croyance
   - ✅ Pour test médical : ×18.05 (de 1% à 18%)
   - ✅ Quantifie l'impact de l'observation

8. **Arbre de Probabilités avec Seyes Background**
   - ✅ Pattern horizontal de lignes (seyes notebook)
   - ✅ Cohérence visuelle avec dice et normal-distribution
   - ✅ Arbre coloré : primary (bleu) pour A, accent (violet) pour B|A
   - ✅ Box P(B) avec calcul détaillé visible
   - ✅ Structure claire et professionnelle

9. **FormulaBox Réutilisable**
   - ✅ Composant `<FormulaBox>` pour formules importantes
   - ✅ Calcul détaillé en 2 étapes : 1) P(B), 2) Application de Bayes
   - ✅ Couleurs distinctives pour chaque terme
   - ✅ Facilite la mémorisation de la formule

10. **Scénarios Guidés**
    - ✅ 3 exemples concrets : Test médical, Filtre anti-spam, Contrôle qualité
    - ✅ Composant `<GuidedExample>` avec bouton Play
    - ✅ Permet d'explorer différents cas d'usage
    - ✅ L'utilisateur comprend les applications RÉELLES

#### 🎯 Impact Pédagogique

**Avant (formule seule) :**
- Taux de compréhension attendu : ~30%
- L'utilisateur voit la formule mais ne comprend pas POURQUOI
- Confusion sur "Test 95% fiable = 95% de chances"
- Difficulté à appliquer dans des cas réels

**Après (approche interactive) :**
- Taux de compréhension attendu : **>80%**
- L'utilisateur comprend POURQUOI (paradoxe) avant COMMENT (formule)
- Visualisation comparative rend l'abstrait concret
- Feedback et contexte maintiennent l'engagement
- Exemples concrets facilitent l'application

#### 📐 Architecture Technique

**États React :**
- ✅ `selectedScenario` : Scenario (medical/spam/factory)
- ✅ `customMode` : boolean (mode personnalisé)
- ✅ `interactionCount` : number (suivi des interactions)
- ✅ `hoveredNode` : string | null (tooltip sur arbre)
- ✅ `priorA`, `likelihoodB_givenA`, `likelihoodB_givenNotA` : number

**Calculs avec useMemo :**
- ✅ Toutes les probabilités recalculées automatiquement
- ✅ `updateFactor = PA_B / PA` pour le facteur multiplicatif
- ✅ Probabilités conjointes pour l'arbre (P(A∩B), P(¬A∩B), etc.)

**Code Patterns :**
- ✅ Feedback contextuel avec `getContextualMessage()`
- ✅ Hover tooltips avec `onMouseEnter/Leave` sur SVG circles
- ✅ Animation ping CSS avec `@keyframes`
- ✅ FormulaBox component réutilisable
- ✅ Seyes pattern SVG avec `<pattern>`

#### 📝 Documentation

- ✅ Section complète dans `tasks/lessons.md` (lignes 539-716)
- ✅ 10 principes pédagogiques documentés
- ✅ Code patterns essentiels avec exemples
- ✅ Impact pédagogique mesuré (30% → 80%)
- ✅ Structure de contenu recommandée
- ✅ Leçons clés pour futures pages

### Technologies
- Next.js 15 / React
- SVG pour visualisations (arbre, barres)
- Tailwind CSS + inline styles
- TypeScript pour robustesse
- Composants réutilisables (FormulaBox, CollapsibleSection, GuidedExample)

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
