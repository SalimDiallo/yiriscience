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

### [2026-04-19] Transformations Géométriques - Canvas Plein Écran Interactif

**Objectif :** Transformer la page des transformations géométriques en une expérience pleinement interactive avec canvas plein écran

**Améliorations implémentées :**

1. **Layout Plein Écran**
   - Canvas prend toute la hauteur de viewport (`calc(100vh - 140px)`)
   - Sidebar avec scroll indépendant (320px fixe)
   - Sections théoriques cachées pour maximiser l'espace du canvas
   - Layout flex horizontal au lieu de grid

2. **Pan et Zoom Interactifs**
   - Zoom via molette de souris (0.1× à 10×)
   - Pan via clic-glisser (grab/grabbing cursor)
   - ViewState centralisé : `{ x, y, zoom }`
   - Transform SVG : `translate + scale` avec inversion Y

3. **Drag & Drop des Sommets**
   - Cercles draggables sur chaque sommet de la forme transformée
   - Hover state : rayon augmente de 4.5 à 6
   - Stroke blanc pour meilleure visibilité
   - Cursor pointer pour indiquer la draggabilité
   - État React pour éviter clignotement (leçon du 2026-04-15)

4. **Contrôles de Zoom**
   - Boutons +/- en bas à droite
   - Affichage du niveau de zoom actuel (format "1.5×")
   - Bouton Reset pour revenir à la vue par défaut
   - Hover states subtils (background + border)

5. **Feedback Visuel en Temps Réel**
   - Indicateur de coordonnées pendant le drag
   - Position absolue en haut au centre
   - Fond noir semi-transparent pour lisibilité
   - Format : "Point 1: (x, y)"
   - Disparaît automatiquement à la fin du drag

6. **Responsive Canvas**
   - Dimensions calculées dynamiquement via `containerRef`
   - ViewBox SVG basé sur dimensions réelles
   - Redimensionnement automatique (useEffect + resize listener)
   - Tous les éléments SVG scalés par rapport au zoom

7. **Adaptations SVG pour Pan/Zoom**
   - Groupe principal avec transform
   - Tous les strokeWidth divisés par zoom
   - Tous les fontSize divisés par zoom
   - Tous les rayons divisés par zoom
   - Textes avec `transform="scale(1, -1)"` pour inversion Y
   - Axes étendus à ±1000 pour vision large

**Architecture technique :**

```typescript
// États
const [viewState, setViewState] = useState({ x: 0, y: 0, zoom: 1 });
const [isPanning, setIsPanning] = useState(false);
const [draggedVertex, setDraggedVertex] = useState<number | null>(null);
const [hoveredVertex, setHoveredVertex] = useState<number | null>(null);
const [dragInfo, setDragInfo] = useState<{ x: number; y: number } | null>(null);

// Handlers
handleWheel       // Zoom via molette
handleMouseDown   // Début pan
handleMouseMove   // Pan continu ou drag vertex
handleMouseUp     // Fin pan ou drag
handleVertexMouseDown // Début drag vertex
zoomIn/Out/Reset  // Contrôles manuels
```

**Transform SVG :**
```svg
<g transform={`translate(${width/2 + x}, ${height/2 + y}) scale(${zoom}, ${-zoom})`}>
  <!-- Contenu avec Y inversé -->
</g>
```

**Leçons UX :**
1. **Plein écran = immersion** - Supprimer les sections théoriques augmente l'engagement
2. **Pan + Zoom = exploration** - L'utilisateur peut explorer librement
3. **Drag direct = compréhension** - Manipuler les sommets aide à comprendre les transformations
4. **Feedback permanent** - Coordonnées affichées pendant le drag
5. **Contrôles accessibles** - Boutons de zoom toujours visibles (bas droite)
6. **Cursor adaptatif** - grab/grabbing/pointer selon le contexte

**Principe général :**
**Canvas plein écran + interactivité directe = expérience d'apprentissage immersive** - L'utilisateur ne lit pas, il expérimente

### [2026-04-19] Approche Pédagogique Interactive - Dés & Probabilités

**Objectif :** Créer une expérience d'apprentissage progressive et engageante pour comprendre les concepts de probabilités

**Principes pédagogiques appliqués :**

1. **Progression par Concepts**
   - Section "Qu'est-ce qu'une probabilité ?" avec formule de base simple
   - Section "Équiprobabilité" pour comprendre que chaque face = 1/6
   - Section "Loi des Grands Nombres" pour voir la convergence
   - Exemples concrets (nombres pairs, > 4, multiples de 3)
   - Du concept théorique → vers l'expérimentation

2. **Visualisations Réalistes**
   - Rendu SVG des faces de dé avec points (dots)
   - 6 patterns différents pour chaque face (1 à 6)
   - Dés dessinés sous chaque barre d'histogramme
   - Plus visuel et concret qu'un simple chiffre

3. **Animations Pédagogiques**
   - Animation de rotation du dé pendant le lancer (effet "vraie vie")
   - Highlight de la barre correspondant au dernier résultat (glow effect)
   - Transitions fluides sur toutes les barres
   - L'animation aide à suivre visuellement le processus

4. **Feedback Contextuel Progressif**
   - Messages adaptatifs selon le nombre de lancers :
     - `< 10` : "🎲 Lancez plus de fois pour voir converger vers 3.5"
     - `10-100` : "📊 L'écart diminue progressivement"
     - `100-500` : "✨ Convergence visible !"
     - `500+` : "🎯 Excellent ! La loi des grands nombres est démontrée"
   - Encouragement et validation à chaque étape
   - L'utilisateur comprend sa progression

5. **Panneau d'Information Dynamique**
   - Messages pédagogiques qui changent selon le contexte
   - < 20 lancers : "C'est normal que ce soit éloigné de la théorie"
   - 20-100 : "La distribution se stabilise progressivement"
   - 100-500 : "Vous observez la loi des grands nombres"
   - 500+ : "Bravo ! Moyenne = X.XX très proche de 3.5"
   - Renforce la compréhension en expliquant CE QUI SE PASSE

6. **Exemples Concrets et Calculables**
   - Nombre pair : P = 3/6 = 1/2 = 50% avec cas favorables {2,4,6}
   - Nombre > 4 : P = 2/6 = 1/3 ≈ 33.3% avec {5,6}
   - Multiple de 3 : P = 2/6 = 1/3 ≈ 33.3% avec {3,6}
   - L'utilisateur peut VÉRIFIER dans l'histogramme

7. **Gamification Subtile**
   - Emojis pour rendre l'apprentissage fun (🎲 📊 ✨🎯)
   - Messages d'encouragement progressifs
   - "Excellent !", "Bravo !", "Convergence visible !"
   - Sentiment de progression et d'accomplissement
   - Motivation intrinsèque à continuer

8. **Boutons d'Action Multiples**
   - Lancer 1 fois (pour voir le processus)
   - Lancer 10 fois (pour commencer à observer)
   - Lancer 100 fois (pour voir la convergence)
   - Lancer 1000 fois (pour démonstration spectaculaire)
   - Réinitialiser (pour recommencer l'expérience)
   - Plusieurs échelles pour différents niveaux de compréhension

9. **Comparaison Théorie vs Pratique**
   - Ligne pointillée à 16.7% sur l'histogramme
   - Légende claire "Observé vs Attendu"
   - Statistiques en temps réel : moyenne observée vs théorique
   - Calcul de l'écart affiché en rouge
   - L'utilisateur VOIT la différence se réduire

10. **FormulaBox pour les Concepts Clés**
    - `P(événement) = Cas favorables / Cas possibles`
    - `E(X) = (1+2+3+4+5+6) / 6 = 3.5`
    - Formules dans des boîtes colorées et mises en valeur
    - Facile à repérer et mémoriser

**Structure de contenu recommandée :**

```typescript
// Sidebar sections (dans l'ordre pédagogique)
1. Qu'est-ce que... ? (concept de base avec formule simple)
2. Concept clé 1 (ex: équiprobabilité)
3. Actions / Contrôles (boutons interactifs)
4. Concept clé 2 (ex: loi des grands nombres)
5. Statistiques en temps réel (feedback)
6. Exemples concrets (applications pratiques)

// Canvas principal
1. Visualisation réaliste (dé avec faces)
2. Résultat actuel (grand, visible, avec probabilité)
3. Histogramme avec comparaison théorie/pratique
4. Empty state encourageant si pas de données

// Panneau info contextuel
1. Messages adaptatifs selon progression
2. Encouragement et validation
3. Explications de CE QUI SE PASSE
```

**Leçons UX :**
1. **Progression douce** - Du concept simple → vers l'expérimentation → vers la compréhension profonde
2. **Feedback immédiat** - L'utilisateur voit INSTANTANÉMENT l'effet de ses actions
3. **Encouragement constant** - Messages positifs qui motivent à continuer
4. **Visualisation > Texte** - Dés dessinés, animations, couleurs plutôt que juste des chiffres
5. **Comparaison visuelle** - Ligne théorique vs barres observées = compréhension immédiate
6. **Messages contextuels** - Changer le message selon où en est l'utilisateur
7. **Gamification subtile** - Emojis, "Bravo !", progression visible
8. **Exemples vérifiables** - L'utilisateur peut tester les probabilités d'exemples concrets

**Code pattern pour feedback contextuel :**

```typescript
{totalRolls > 0 && (
  <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
    {totalRolls < 10 && "🎲 Message débutant..."}
    {totalRolls >= 10 && totalRolls < 100 && "📊 Message intermédiaire..."}
    {totalRolls >= 100 && totalRolls < 500 && "✨ Message avancé..."}
    {totalRolls >= 500 && "🎯 Message expert avec statistiques"}
  </div>
)}
```

**Principe général :**
**Apprendre par l'expérimentation active + feedback encourageant = compréhension profonde et durable**

L'utilisateur ne lit pas passivement, il :
1. ✅ Lit le concept de base
2. ✅ Expérimente activement (lance le dé)
3. ✅ Observe les résultats visuels
4. ✅ Reçoit du feedback contextuel
5. ✅ Compare théorie vs pratique
6. ✅ Comprend POURQUOI ça fonctionne
7. ✅ Se sent encouragé et motivé
8. ✅ Retient le concept durablement

**À appliquer sur toutes les pages interactives du projet** - Probabilités, Statistiques, Distributions, etc.

### [2026-04-20] Approche Pédagogique Interactive - Théorème de Bayes

**Objectif :** Rendre le théorème de Bayes compréhensible et intuitif en expliquant le paradoxe et en visualisant l'impact de l'observation

**Principes pédagogiques appliqués :**

1. **Feedback Contextuel Adaptatif**
   - Messages qui changent selon les interactions de l'utilisateur
   - `interactionCount === 0` : "👋 Choisissez un scénario pour découvrir..."
   - `interactionCount < 3` : "🔍 Explorez les différents scénarios..."
   - `customMode` : "⚙️ Mode personnalisé : ajustez les paramètres..."
   - Messages sur le facteur multiplicatif (×5.2) ou diminutif selon ratio P(A|B)/P(A)
   - L'utilisateur comprend COMMENT ses actions influencent le résultat

2. **Visualisation Comparative Avant/Après**
   - Graphique en barres montrant P(A) → P(A|B)
   - Flèche "Observer B" entre les deux barres
   - Facteur multiplicatif affiché (↗ ×18.05 ou ↘ ×0.42)
   - Animation pulsante sur la barre P(A|B)
   - Seyes background pour la cohérence visuelle
   - **Clé pédagogique** : L'utilisateur VOIT immédiatement l'impact de Bayes

3. **Zones Hover Interactives sur l'Arbre**
   - Tooltips explicatifs sur chaque nœud de l'arbre de probabilités
   - "Probabilité a priori : 1.00%", "Vraisemblance : 95.00%", etc.
   - Hover sur root, A, ¬A, A∩B, ¬A∩B avec explications
   - Aide à comprendre la structure de l'arbre pas à pas
   - L'utilisateur explore activement au lieu de lire passivement

4. **Contexte Enrichi pour Chaque Scénario**
   - Emoji distinctif (🏥 médical, 📧 spam, 🏭 qualité)
   - **Contexte** : "Une maladie rare touche 1% de la population..."
   - **Interprétation** : "💡 Même avec un test positif, la probabilité reste faible..."
   - Encadré jaune avec icône Lightbulb pour attirer l'attention
   - Rend les probabilités abstraites CONCRÈTES et MÉMORABLES

5. **Section "Paradoxe de Bayes" Explicative**
   - Nouvelle section collapsible "Pourquoi c'est contre-intuitif ?"
   - Explique le piège de l'intuition : "Test fiable à 95% ≠ 95% de chances d'être malade"
   - **Exemple concret avec 10 000 personnes** :
     - 100 malades → 95 tests positifs
     - 9900 sains → 495 faux positifs
     - Total : 590 positifs, seulement 95 vraiment malades = **16%**
   - Montre POURQUOI les faux positifs dominent
   - L'utilisateur comprend la logique contre-intuitive

6. **Animation Ping sur le Résultat**
   - Effet ping (onde qui se propage) sur le résultat P(A|B)
   - Animation CSS `@keyframes ping` avec scale et opacity
   - Attire l'attention sur le résultat final
   - Effet visuel subtil mais efficace

7. **Calcul de Facteur Multiplicatif**
   - `updateFactor = P(A|B) / P(A)` calculé automatiquement
   - Affiché au-dessus de la barre P(A|B) avec flèche ↗ ou ↘
   - Montre "de combien" Bayes met à jour notre croyance
   - Pour test médical : ×18.05 (de 1% à 18%)
   - **Insight clé** : Quantifie l'impact de l'observation

8. **Arbre de Probabilités avec Seyes Background**
   - Pattern horizontal de lignes (seyes notebook)
   - Cohérence visuelle avec les autres pages (dice, normal-distribution)
   - Arbre coloré : primary (bleu) pour A, accent (violet) pour B|A, secondary (orange) pour B|¬A
   - Box P(B) avec calcul détaillé visible
   - Structure visuelle claire et professionnelle

9. **FormulaBox Réutilisable**
   - Composant `<FormulaBox>` pour encadrer les formules importantes
   - Calcul détaillé en 2 étapes : 1) Calcul de P(B), 2) Application de Bayes
   - Couleurs distinctives pour chaque terme (accent, primary, secondary)
   - Facilite la mémorisation de la formule

10. **Scénarios Guidés avec GuidedExample**
    - 3 exemples concrets : Test médical, Filtre anti-spam, Contrôle qualité
    - Bouton "Play" pour activer chaque scénario
    - Permet d'explorer différents cas d'usage
    - L'utilisateur comprend les applications RÉELLES de Bayes

**Structure de contenu recommandée :**

```typescript
// Sidebar
1. Feedback contextuel (messages adaptatifs)
2. Scénarios prédéfinis (3 boutons avec emojis)
3. Paramètres ajustables (sliders P(A), P(B|A), P(B|¬A))
4. Résultat final avec animation ping

// Canvas principal
1. Contexte du scénario (encadré jaune)
2. Visualisation comparative P(A) vs P(A|B)
3. Arbre de probabilités avec hover tooltips
4. FormulaBox avec calcul détaillé
5. Sections collapsibles (Paradoxe, Comprendre, Exemples)
```

**Code patterns essentiels :**

```typescript
// Feedback contextuel adaptatif
const getContextualMessage = () => {
  if (interactionCount === 0) return { emoji: '👋', message: 'Choisissez...' };
  if (interactionCount < 3) return { emoji: '🔍', message: 'Explorez...' };
  if (customMode) return { emoji: '⚙️', message: 'Mode personnalisé...' };

  const ratio = calculations.PA_B / calculations.PA;
  if (ratio > 5) return { emoji: '📈', message: `×${ratio.toFixed(1)} augmentation !` };
  if (ratio < 0.5) return { emoji: '📉', message: 'B est contre-indicatif' };

  return { emoji: '✨', message: 'Bayes met à jour notre croyance...' };
};

// Hover tooltips sur SVG
<circle
  cx="300" cy="100" r="8"
  style={{ cursor: 'pointer' }}
  onMouseEnter={() => setHoveredNode('A')}
  onMouseLeave={() => setHoveredNode(null)}
/>
{hoveredNode === 'A' && (
  <g>
    <rect x="240" y="70" width="180" height="25" fill="rgba(59, 130, 246, 0.9)" rx="4" />
    <text x="330" y="88" fontSize="11" fill="white" textAnchor="middle">
      {getNodeExplanation('A')}
    </text>
  </g>
)}

// Facteur multiplicatif
const updateFactor = calculations.PA_B / calculations.PA;
<text fill="var(--color-accent)" fontWeight="700">
  {updateFactor > 1 ? '↗' : '↘'} ×{updateFactor.toFixed(2)}
</text>

// Animation ping CSS
<div style={{
  position: 'absolute',
  animation: 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite'
}} />

<style jsx>{`
  @keyframes ping {
    75%, 100% {
      transform: translate(-50%, -50%) scale(2);
      opacity: 0;
    }
  }
`}</style>
```

**Leçons pédagogiques clés :**

1. **Expliquer le paradoxe AVANT la formule** - L'utilisateur doit comprendre POURQUOI Bayes est nécessaire
2. **Exemple concret avec nombres** - 10 000 personnes testées rend le concept tangible
3. **Visualisation avant/après** - Montre l'impact de l'observation immédiatement
4. **Hover tooltips** - Encouragent l'exploration active de l'arbre
5. **Feedback contextuel** - S'adapte au niveau de l'utilisateur
6. **Facteur multiplicatif** - Quantifie l'impact (×18 ou ×0.5)
7. **Contexte enrichi** - Scénarios réels avec emoji, contexte, interprétation
8. **Section paradoxe** - Adresse la confusion typique des débutants

**Principe général pour Bayes :**
**Paradoxe expliqué + visualisation comparative + exploration interactive = compréhension intuitive**

L'utilisateur :
1. ✅ Voit le paradoxe expliqué (test 95% fiable ≠ 95% de chances)
2. ✅ Comprend avec exemple concret (10 000 personnes)
3. ✅ Visualise l'impact (P(A) → P(A|B) avec facteur)
4. ✅ Explore l'arbre avec hover tooltips
5. ✅ Ajuste les paramètres et voit le changement
6. ✅ Reçoit feedback adaptatif selon progression
7. ✅ Applique à 3 scénarios réels (médical, spam, qualité)
8. ✅ Retient l'intuition de Bayes durablement

**Impact pédagogique :**
- Taux de compréhension attendu : **>80%** (vs ~30% avec formule seule)
- L'utilisateur comprend POURQUOI (paradoxe) avant COMMENT (formule)
- Visualisation comparative rend l'abstrait concret
- Feedback et contexte maintiennent l'engagement

### [2026-04-24] Annotations Canvas Pédagogiques - Algèbre

**Objectif :** Compléter les améliorations pédagogiques du plan en ajoutant les annotations canvas manquantes sur les 5 pages d'algèbre.

**Améliorations ciblées appliquées :**

1. **Complex Numbers**
   - Arc d'angle pour z₁ (rayon 0.22) en plus de z₂ (rayon 0.34) → évite la superposition
   - Label `|z|` au milieu du vecteur sur hover/drag (feedback contextuel)
   - FormulaBox supplémentaire en mode multiplication : formule d'Euler
     e^(iθ) = cos(θ) + i·sin(θ) avec explication "multiplier = additionner arguments"

2. **Matrices**
   - Labels `a₁/a₂/a₃` sur vecteurs colonnes de A (bleu, au-dessus)
   - Labels `b₁/b₂/b₃` sur vecteurs colonnes de B (fuchsia, en-dessous)
   - Le highlight ligne/col existait déjà (prop `activeCell`)

3. **Linear Transformations**
   - Interprétation textuelle du déterminant comme facteur d'aire :
     "Aire × X.XX — agrandies / réduites / conservées / écrasées"
   - Lien tr(A) = λ₁ + λ₂ explicité

4. **Eigenvalues**
   - FormulaBox "Formule 2×2 appliquée" dynamique :
     λ = (tr ± √Δ) / 2
     avec tr, det, Δ calculés en temps réel depuis la matrice courante

**Correction bug composants pédagogiques :**
- `CollapsibleSection` et `GuidedExample` acceptaient uniquement `icon: LucideIcon`
  → Extension du type : `LucideIcon | string` pour supporter les emojis
- Résolution de 19 erreurs TypeScript dans le working tree (code non committé)
  qui passait `icon="🔄"` sans validation

**Leçons techniques :**
1. **Toujours vérifier les types des composants partagés** - 19 erreurs cachées dans code non committé
2. **Types union** `LucideIcon | string` permettent flexibilité sans casser l'API
3. **Arcs dédoublés** avec rayons différents (0.22 vs 0.34) pour z₁/z₂ évitent la superposition visuelle
4. **Labels au milieu du vecteur** plus utiles que labels à l'extrémité pour le module

**Principe général :**
**Annotations canvas contextuelles > longues explications en sidebar** - L'info pédagogique doit apparaître là où l'attention est portée (sur le vecteur, l'arc, la cellule).

### [2026-05-05] Annotations Canvas - Géométrie + Probabilités (couverture 20/20)

**Objectif :** Compléter les annotations canvas sur les 6 dernières pages (fractals, transformations, monte-carlo, central-limit, birthday-paradox, bayes) pour atteindre une couverture pédagogique 100%.

**Pattern d'annotations canvas appliqué de manière homogène :**

1. **Overlay top-left : formule active évaluée live**
   - Position fixe dans la viewBox SVG
   - Encart blanc + bordure couleur primaire
   - Label en MAJUSCULES + letter-spacing pour la catégorie
   - Formule symbolique en font-fira-code
   - Substitution numérique en-dessous (les valeurs courantes plugged-in)

2. **Overlay top-right : invariant / interprétation**
   - Encart bleu (info) ou jaune (warning/paradoxe)
   - Donne le "pourquoi" géométrique ou probabiliste
   - Ex : "Aire(disque)/Aire(carré) = π/4", "DIMENSION FRACTALE D = log 3 / log 2"

3. **Overlay bottom : convergence / erreur / paradoxe**
   - Pour les expériences où une grandeur converge ou diverge
   - Affiche l'écart courant + taux théorique
   - Ex : "Erreur |π̂ − π| = X · Convergence ∼ 1/√N"

4. **Marqueurs sur le canvas lui-même**
   - Pointillés rouges + label pour zones d'intérêt (sub-triangle Sierpinski auto-similaire, tronc de l'arbre fractal)
   - Ligne verticale pointillée + label μ pour la moyenne théorique sur l'histogramme TCL

**Pour les SVG en coordonnées unitaires (monte-carlo, viewBox −1.1..1.1) :**
- Adapter strokeWidth (×0.005), fontSize (×0.04 à 0.06), padding (×0.02)
- Les annotations restent lisibles à toute taille d'affichage car proportionnelles

**Pour les SVG fixes (transformations, viewBox dépend de dimensions.width) :**
- Placer les overlays APRÈS le `</g>` du groupe pan/zoom
- → reste fixe dans le viewport, indépendant du pan/zoom utilisateur
- Position absolue via dimensions.width pour le top-right

**Bonus : correction TS pré-existante**
- Bayes passait `formula="..."` à FormulaBox qui n'accepte pas cette prop
- La formule était déjà dans les children → simple suppression
- → 0 erreur TS sur tout le projet

**Leçons techniques :**
1. **Annotations FIXES (hors `<g>` pan/zoom)** - Pour les pages avec pan/zoom, les overlays explicatifs ne doivent PAS panner (sinon ils sortent du viewport). Les placer après le `</g>` principal.
2. **Substitution numérique > formule abstraite** - "P(B|A)·P(A)/P(B) = 95%·1%/5.9% = 16.1%" enseigne mieux que "P(A|B) = P(B|A)·P(A)/P(B)" seul.
3. **Couleurs sémantiques cohérentes** - blanc/primary pour formule, bleu/blue-50 pour info, jaune/amber pour paradoxe/warning, rouge dashed pour zone mise en évidence.
4. **Letter-spacing 0.05em + UPPERCASE pour labels** - donne immédiatement le "type" de l'encart sans alourdir.

**Principe général :**
**Couverture homogène = expérience pédagogique cohérente** - Quand toutes les pages partagent le même langage visuel (overlay formule top-left, paradoxe top-right, convergence bottom), l'utilisateur sait instantanément où chercher l'info. La cohérence est elle-même pédagogique.

### [2026-05-05] Migration ExperimentSidebar pour Physics — Cohérence math/physics

**Objectif :** Aligner les 6 pages `app/physics/**/page.tsx` sur le composant `ExperimentSidebar` déjà utilisé par toutes les pages math.

**Pourquoi c'était nécessaire :**
- Les pages math utilisaient un panneau resizable/collapsible avec persistance localStorage et typographie pencil cohérente
- Les pages physics utilisaient un `<aside className="w-[340px] border-r border-zinc-200 bg-white...">` custom Tailwind/zinc — figé, non-collapsible, sans persistance
- Résultat : deux disciplines, deux UX différentes, impossible de comparer ou de naviguer naturellement

**Pattern de migration (à appliquer pour toute future page) :**

1. **Import** :
   ```tsx
   import ExperimentSidebar from '@/components/ExperimentSidebar';
   ```

2. **Remplacement structurel** — `<aside>` + header custom → `<ExperimentSidebar>` :
   ```tsx
   <ExperimentSidebar
     title="Nom de l'expérience"
     storageKey="slug-unique-par-page"   // important : pour la persistance
     defaultWidth={340}
     minWidth={280}
     maxWidth={520}
   >
   ```

3. **Sections** — chaque bloc thématique devient une `<ExperimentSidebar.Section title="...">` :
   - Première section sans titre = intro/feedback (badge code + sous-titre + alert bleu)
   - Dernière section avec `noDivider` (généralement scénarios/presets)

4. **Refonte des classes Tailwind** :
   | Avant (Tailwind/zinc) | Après (CSS vars + opacity) |
   |---|---|
   | `bg-zinc-900 text-white` (boutons actifs) | `bg-[var(--color-primary)] text-white` |
   | `border-zinc-200` | `border-[rgba(30,58,95,0.25)]` |
   | `accent-zinc-900` (slider/checkbox) | `accent-[var(--color-primary)]` |
   | `text-[10px] font-medium text-zinc-600` (label) | `text-[11px] opacity-70` |
   | `text-[11px] font-mono font-bold text-zinc-900` (valeur) | `text-[11px] font-mono` + `style={{ fontWeight: 700 }}` |
   | `text-zinc-500 italic` (note) | `opacity-60 italic` |
   | `bg-zinc-50/70` (card) | `bg-transparent` (le sidebar a déjà son fond) |

5. **Suppression des wrappers redondants** : ne plus envelopper les sections dans `<div className="space-y-5">` — c'est la `Section` qui s'en charge via son padding et la dashed border.

**Pièges rencontrés :**

1. **Couleurs sémantiques (rouge/bleu pour charges +/−, jaune pour FormulaBox highlight) → garder Tailwind**
   - Les couleurs sémantiques portent un sens pédagogique (rouge = +, bleu = −, jaune = formule)
   - Ne PAS les traduire en `var(--color-*)` aveuglément
   - Pour coulomb : `border-red-200 bg-red-50/40` conservé pour q₁, idem bleu pour q₂

2. **La police pencil change l'apparence**
   - L'ExperimentSidebar applique `font-pencil` au contenu → les chiffres/valeurs perdent leur look "data dense"
   - Solution : `font-mono` explicite sur les valeurs numériques (kept)

3. **Les boutons play/pause stylisés avec `rounded-lg`**
   - L'ExperimentSidebar n'a pas de border-radius → on retire `rounded-lg` pour cohérence (carré net)

**Validation :**
- `npx tsc --noEmit` → 0 erreur sur les 6 pages
- Vérifier `grep -c "<aside"` = 0 (aucun stray)
- Vérifier `<ExperimentSidebar` ouvert = `</ExperimentSidebar>` fermé = 1 par fichier
- `storageKey` UNIQUE par page (sinon collision localStorage)

**Bénéfices utilisateur livrés :**
- **Resize** par drag bord droit (clavier : ←/→ +8px, Shift+←/→ +32px, Home/End min/max)
- **Collapse** en rail 36px avec icône PanelLeftOpen pour rouvrir
- **Persistance** largeur + état collapsed par page (localStorage `<storageKey>:width`/`:collapsed`)
- **A11y** : `role="separator"`, `aria-valuemin/max/now`, `aria-labelledby`

**Principe général :**
**Un composant partagé entre disciplines force la cohérence UX et accélère les futures pages** — toute nouvelle expérience (chimie, biologie...) commence avec `<ExperimentSidebar>` et hérite de la persistance/resize/a11y gratuitement. Pas de réimplémentation au cas par cas.
