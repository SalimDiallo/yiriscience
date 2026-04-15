# Lessons Learned

## Format
[date] | ce qui a mal tourné | règle pour l'éviter

---

## Succès & Bonnes Pratiques

### [2026-04-13] Interface Nombres Complexes - Design Réussi

**Ce qui a bien fonctionné :**
- Utilisation de cards avec ombres et bordures pour structurer l'information
- Barres de progression visuelles pour les modules (plus intuitif que des chiffres bruts)
- Icônes SVG pour donner du contexte visuel à chaque section
- Dégradés subtils pour ajouter de la profondeur sans surcharger
- Toggle iOS-style pour basculer entre opérations
- Fond cahier avec texture réaliste mais subtile
- Grille quadrillée avec deux niveaux (petits et grands carreaux)

**Règles à appliquer pour les prochaines interfaces :**
1. Toujours structurer en sections avec headers clairs
2. Utiliser des visualisations (barres, cercles) pour les valeurs numériques
3. Ajouter des icônes pour guider l'œil
4. Cards avec ombres > simples divs
5. Feedback visuel sur toutes les interactions (hover, focus, active)
6. Garder les textures subtiles (opacity < 0.05 pour les bruits)
7. Espacer généreusement (padding généreux dans les cards)

### [2026-04-13] Réalisme et Sobriété - Leçons

**Retours utilisateur :**
- "Le cahier manque de réalisme" → Ajouter des **lignes horizontales** (lignes Seyes)
- "La sidebar doit être plus sobre" → **Enlever les dégradés, icônes SVG, barres de progression**
- "Les flèches doivent être petites comme au crayon" → Réduire taille des markers et strokeWidth

**Solutions appliquées :**
1. Cahier réaliste :
   - Lignes horizontales espacées (8mm ligne principale, 2mm intermédiaires)
   - Pattern répété sur toute la hauteur
   - Couleurs bleu clair (#d1e3f5, #e8f1f8)

2. Sidebar sobre :
   - Pas de dégradé → bg blanc pur
   - Pas d'icônes SVG volumineuses
   - Pas de barres de progression
   - Juste texte + valeurs numériques
   - Badges carrés simples au lieu de cercles fancy

3. Style crayon pour vecteurs :
   - Flèches petites (6x6 au lieu de 10x10)
   - strokeWidth réduit (2-2.5 au lieu de 3-4)
   - Points réduits (4-5px au lieu de 6-8px)
   - Moins d'ombres (stdDeviation=1 au lieu de 2)

**Principe général :**
**Moins c'est plus** - Privilégier la simplicité et le minimalisme plutôt que la surcharge visuelle

### [2026-04-14] Sidebar Ultra-Sobre - Version Finale

**Objectif :** Rendre la sidebar encore plus professionnelle et minimaliste

**Changements appliqués :**

1. **Simplification extrême** :
   - Enlevé tous les badges colorés
   - Supprimé les bordures arrondies fancy
   - Pas d'ombres, pas de dégradés
   - Toggle avec simple border-bottom au lieu de background

2. **Typographie minimale** :
   - Tailles réduites (text-xs, text-sm)
   - Gris neutres uniquement (#gray-500, #gray-900)
   - Police mono pour les valeurs numériques

3. **Espacement réduit** :
   - Sidebar réduite à 288px (w-72 au lieu de w-80)
   - Padding réduit (py-3 au lieu de py-4)
   - Spacing compact entre éléments

4. **Inputs épurés** :
   - Pas de couleurs custom au focus
   - Border gris simple
   - Taille uniforme (w-16, text-xs)

**Résultat :**
Interface professionnelle type "outil d'ingénieur" - fonctionnelle, épurée, sans fioritures

### [2026-04-14] UX Améliorée - Équilibre sobriété/engagement

**Problème :** Sidebar trop austère, manque d'engagement utilisateur

**Solutions UX appliquées :**

1. **Indicateurs visuels discrets** :
   - Points de couleur (2×2px) pour identifier les vecteurs
   - Pas de gros badges, juste des dots subtils
   - Conserve la sobriété tout en guidant l'œil

2. **Hiérarchie visuelle améliorée** :
   - Cards avec fond gris clair (bg-gray-50)
   - Bordures subtiles pour grouper l'information
   - Espacement plus généreux (space-y-3/5)

3. **États interactifs fluides** :
   - Hover states sur chaque ligne (hover:bg-white)
   - Focus states colorés sur inputs (ring-1)
   - Transitions douces (transition-all)
   - Feedback visuel immédiat

4. **Toggle opération amélioré** :
   - Background noir sur sélection
   - Texte blanc pour contraste
   - Shadow subtile
   - Plus visible et cliquable

5. **Résultat z₃ mis en valeur** :
   - Background noir (bg-gray-900)
   - Texte blanc
   - Plus grand et mis en évidence
   - Montre clairement le résultat

6. **Header avec contexte** :
   - Sous-titre explicatif
   - Bouton reset avec hover state

**Principe UX :**
Équilibre entre **sobriété professionnelle** et **engagement utilisateur**
- Sobre mais pas austère
- Minimaliste mais pas vide
- Fonctionnel et agréable

### [2026-04-14] Contrôles de Zoom et Feedback Utilisateur

**Objectif :** Améliorer l'expérience d'interaction avec des contrôles explicites et du feedback en temps réel

**Fonctionnalités ajoutées :**

1. **Boutons de zoom +/-** :
   - Positionnés en bas à droite (non intrusifs)
   - Design sobre : bordures grises, hover states subtils
   - Affichage du niveau de zoom actuel (format "150.0×")
   - Permet un contrôle précis du zoom sans molette

2. **Indicateur de coordonnées pendant le drag** :
   - Affiché en haut au centre quand on déplace un vecteur
   - Format clair : "z₁ = x + yi"
   - Fond noir avec texte coloré (excellente lisibilité)
   - Disparaît automatiquement à la fin du drag
   - Feedback immédiat des coordonnées exactes

3. **Extension de l'échelle de zoom** :
   - Zoom minimum : 0.1 (au lieu de 10)
   - Permet d'afficher de très grandes valeurs
   - Graduations adaptatives pour petits zooms (20, 50, 100)
   - Conserve la lisibilité à tous les niveaux

**Principe de design :**
**Feedback contextuel immédiat** - L'utilisateur doit toujours savoir où il en est
- Afficher les valeurs importantes en temps réel
- Positionner les contrôles là où l'œil les cherche naturellement
- Faire disparaître les infos temporaires automatiquement

### [2026-04-15] Expansion Algèbre - 3 Nouvelles Expériences

**Objectif :** Enrichir la section algèbre avec des visualisations interactives avancées

**Expériences créées :**

1. **Transformations Linéaires** (`/math/algebra/linear-transformations`)
   - Grille de points qui se déforme en temps réel
   - 10 presets (rotation, réflexion, cisaillement, etc.)
   - Animation smooth avec interpolation ease
   - Affichage du déterminant et trace
   - Vecteurs de base (i, j) et leurs transformés (i', j')

2. **Valeurs Propres** (`/math/algebra/eigenvalues`)
   - Calcul automatique des valeurs propres (réelles/complexes)
   - Calcul des vecteurs propres pour valeurs réelles
   - Cercle de 24 vecteurs unitaires qui se transforment
   - Lignes de direction en pointillés pour les vecteurs propres
   - Gestion des cas complexes (rotation pure)

3. **Déterminants** (`/math/algebra/determinants`)
   - Carré unitaire → parallélogramme transformé
   - Aire = |det(A)| visualisée par couleur de remplissage
   - Grille optionnelle pour voir la déformation globale
   - Indicateurs visuels (orientation préservée/inversée/singulière)
   - Vecteurs colonnes de la matrice affichés

**Architecture technique :**
- Calculs mathématiques dans `useMemo` pour performance
- Animation via `animationProgress` + `requestAnimationFrame`
- Interpolation smooth avec `easeT = t * t * (3 - 2 * t)`
- Projection SVG cohérente avec les autres expériences
- Fond cahier Seyes réutilisé pour cohérence visuelle

**Mise à jour de l'interface :**
- Page d'aperçu passée de 2 à 5 expériences
- Grille en 3 colonnes (sm:2, lg:3)
- Suppression du placeholder "Prochainement"
- Navigation enrichie avec 6 liens au total

**Leçons de design :**
1. **Cohérence visuelle** - Réutiliser les patterns existants (cahier Seyes, couleurs, sidebar)
2. **Animation = compréhension** - Les transitions smooth aident à comprendre les transformations
3. **Feedback immédiat** - Afficher det(A), tr(A), et interprétations en temps réel
4. **Cas particuliers** - Gérer les matrices singulières, valeurs propres complexes, etc.
5. **Presets pédagogiques** - Donner des exemples concrets pour explorer

**Principe général :**
**Visualisation > Formules** - L'utilisateur comprend mieux en voyant qu'en lisant des équations

### [2026-04-15] Drag & Drop des Vecteurs - Amélioration Interactivité

**Objectif :** Permettre de manipuler directement les vecteurs colonnes de la matrice dans toutes les expériences

**Amélioration appliquée :**

Ajout du **drag & drop** sur les vecteurs colonnes dans les 3 nouvelles expériences :

1. **Transformations Linéaires**
   - Cercles draggables sur les vecteurs i' (bleu) et j' (fuchsia)
   - Déplacement fluide en temps réel
   - Grille se déforme instantanément
   - Déterminant et trace s'actualisent

2. **Valeurs Propres**
   - Vecteurs colonnes affichés en pointillés (rouge/vert)
   - Drag des colonnes → recalcul automatique des eigenvalues
   - Vecteurs propres se repositionnent en temps réel
   - Gestion des valeurs propres complexes

3. **Déterminants**
   - Drag des colonnes → parallélogramme se redessine
   - Aire (déterminant) s'actualise instantanément
   - Couleur change selon le signe du déterminant
   - Indicateurs d'orientation mis à jour

**Implémentation technique :**

```typescript
const [draggedVector, setDraggedVector] = useState<0 | 1 | null>(null);

const handleMouseMove = (e: React.MouseEvent) => {
  if (isPanning && draggedVector === null) {
    // Pan normal
  } else if (draggedVector !== null) {
    // Drag du vecteur
    const mx = (e.clientX - rect.left - dimensions.width / 2 - viewState.x) / viewState.zoom;
    const my = (dimensions.height / 2 + viewState.y - (e.clientY - rect.top)) / viewState.zoom;

    const newMatrix = matrix.map(row => [...row]);
    newMatrix[0][draggedVector] = roundedX;
    newMatrix[1][draggedVector] = roundedY;
    setMatrix(newMatrix);
  }
};
```

**Cercles draggables :**
- Rayon : 8px (visible mais pas intrusif)
- Couleurs : bleu (#2563eb) et fuchsia (#c026d3) pour i' et j'
- Hover effect : scale(1.25) avec transition smooth
- Cursor: grab/grabbing pour feedback visuel

**Leçons UX :**
1. **Manipulation directe > Inputs** - Plus intuitif de déplacer un point que de taper des valeurs
2. **Feedback immédiat** - Tous les calculs se font en temps réel
3. **État clair** - draggedVector empêche de panner pendant un drag
4. **Snapping léger** - Arrondi à 0.01 pour valeurs propres
5. **Pas de conflit** - e.stopPropagation() pour éviter que le drag déclenche le pan

**Principe général :**
**Manipulation directe = Compréhension profonde** - En déplaçant les vecteurs, l'utilisateur comprend intuitivement comment la matrice transforme l'espace

### [2026-04-15] Correction Clignotement - SVG Hover States

**Problème :** Les cercles draggables clignotaient lors du hover dans l'expérience Matrices

**Cause :** Utilisation de classes CSS Tailwind `hover:scale-125` sur éléments SVG
- Les transformations CSS sur SVG causent des problèmes de re-rendu
- Le navigateur recalcule constamment les bounding boxes
- Résultat : clignotement visible lors du hover

**Solution :** Remplacer les classes CSS par des changements d'état React

**Implémentation :**
```typescript
const [hoveredVector, setHoveredVector] = useState<{ matrix: 'A' | 'B', col: number } | null>(null);

const isActive = (hoveredVector?.matrix === 'A' && hoveredVector.col === col) ||
                 (draggedVector?.matrix === 'A' && draggedVector.col === col);

<circle
  r={isActive ? "6" : "5"}  // Au lieu de hover:scale-125
  stroke="white"
  strokeWidth="1.5"
  onMouseEnter={() => setHoveredVector({ matrix: 'A', col })}
  onMouseLeave={() => setHoveredVector(null)}
/>
```

**Leçons techniques :**
1. **SVG ≠ HTML** - Les classes CSS qui fonctionnent sur HTML peuvent causer des problèmes sur SVG
2. **État > Classes** - Pour SVG, préférer les changements d'état React aux classes CSS hover
3. **Cohérence** - Utiliser la même approche que Nombres Complexes qui fonctionne bien
4. **Contour blanc** - Ajouter `stroke="white"` améliore la visibilité des cercles

**Principe général :**
**Pour SVG, privilégier React state sur CSS classes** - Plus stable et prévisible
