# JOURNAL — Space Wars 3D

Règle : toute session de travail (surtout avec un agent de codage) se termine par 3 lignes ici : ce qui a été fait, ce qui a cassé/été appris, la prochaine étape. Ce fichier est la mémoire du projet entre les machines et les agents.

---

## 2026-11-04 — Session 1 : le projet s'installe 🏆

**Fait** : écosystème complet installé et opérationnel — pnpm, Next.js 16 (App Router, React 19, React Compiler), Tailwind v4, three.js/fiber/drei. La démo Terre2065 s'affiche sur `localhost:3000/terre2065`. Repo GitHub privé `space-wars3d`.

**Appris / incidents** :
- Bug upstream Tailwind : la 4.3.4 (publiée le 2 nov. 2026) casse le build (`magic-string` 1.x ESM requis par du CJS). **Fix : épingler `tailwindcss` et `@tailwindcss/turbopack` à exactement `4.3.3` (sans `^`).**
- Réflexes de débogage : lire le message d'erreur jusqu'au bout (versions comprises) ; chercher les bugs récents sur le web ; diagnostiquer par bissection (page de test isolée).
- Piège récurrent : coller le contenu d'un canvas (frontmatter, `export App`) au lieu du vrai fichier `.tsx` → "The default export is not a React Component".

**Prochaine étape (mission 1)** : remplacer OrbitControls par un vaisseau pilotable — physique newtonienne. Pas d'ennemis, pas de tir, pas de score.

**Règle du projet** : une session = une victoire.\n

## 2026-11-07 — Session 2 : l'architecture s'écrit AVANT le code 🗺️

**Fait** : réparation git (identité + signatures des commits), repo passé public et renommé `SpaceWars3D`, charte en 9 règles (`AGENTS.md`, dont la règle de cohérence : relire l'existant impacté après tout ajout), bible `VISION.md`, et surtout **`ARCHITECTURE.md`** — la carte contraignante définie par étapes : les 5 principes, modèles ≠ entités, niveaux = JSON, règle des curseurs, règle des métiers, le chef `index.tsx`, les soleils à presets, le fond spatial à couches. Décision finale : **mission 0 = renaissance de zéro** (pas de migration de la démo) — la démo (2 fichiers) reste telle quelle comme référence, sans renommage ni option de menu, jusqu'au rattrapage de `/play`.

**Appris / incidents** :
- La boucle de jeu universelle (init / update(dt) / draw) : en web, le navigateur la fournit (`requestAnimationFrame`, et r3f via `useFrame`) — jamais de `while(true)` en JavaScript.
- Un composant = une recette à curseurs, pas un objet figé : les 3 soleils = 1 modèle × 3 presets, dans les données.
- `index.tsx` : convention du chef de répertoire, uniforme pour tout le projet ; les couches ne s'importent que via lui.
- On n'investit pas dans ce qui est voué à disparaître (pas de renommage de la démo) ; le statut d'un fichier vit dans les documents, pas dans son nom.
- Correction des anciens fichiers (Sign in with ... / signatures des 4 commits du repo).

**Prochaine étape — MISSION 0 : la naissance (repartir de zéro, élément par élément)** — plan détaillé, acté le 7 nov. 2026 :

- **Décision** : on ne migre PAS la démo (générée automatiquement, ~450 lignes non comprises — le contraire de la charte "Thierry apprend en codant"). La démo reste telle quelle (2 fichiers) comme étalon visuel, sans renommage ni maintenance, jusqu'au rattrapage de `/play` — suppression ensuite, par décision explicite.
- **Pas 1 — La scène noire** : `src/app/play/page.tsx` + `src/components/game/Scene.tsx` — un `<Canvas>` noir avec `OrbitControls`, branché en `ssr: false`. Vérifier : un écran noir qu'on peut orbiter. Apprentissage : le piège WebGL/SSR, vécu.
- **Pas 2 — La boucle** : `src/game/core/loop.ts` (pas fixe, `dt`) + `state.ts` minimal ; `Scene` l'appelle depuis `useFrame`. Vérifier : un compteur de frames qui tourne.
- **Pas 3 — L'espace** : `environment/Space/index.tsx` + `Space/Stars.tsx` (enrober le `<Stars>` de drei, tel quel). Vérifier : les étoiles, immobiles autour de la caméra.
- **Pas 4 — Le soleil v0** : `environment/Sun.tsx` — `directionalLight` + sprite de halo basique. Vérifier : la lumière existe (visible au pas 5).
- **Pas 5 — La Terre v0** : `environment/Earth.tsx` — une sphère bleue simple. Vérifier : jour/nuit visibles.
- **Pas 6 — MISSION 1** : le vaisseau pilotable (voir VISION.md). La Terre s'enrichira plus tard, à la demande — jamais en copiant la démo en bloc : on en portera les fonctions complexes (fbm, shader d'atmosphère) une par une, en les comprenant.
- **Règles** : chaque pas compris avant d'être codé (découper si obscur, consulter la démo comme référence) ; pas de fonctionnalité non demandée ; ~30 lignes max et une vérification entre chaque pas. Une seule loi régit le chantier.

**Règle du projet** : une session = une victoire.

---

## 2026-11-07 — Session 3 : reprise sur base propre, docs resynchronisés

**Fait** : Thierry est reparti de l'ancien commit (arbre clean, HEAD = `50ec719` « FEAT: Update agents.md ») ; relecture croisée des 5 documents racine et correction par Thierry des 3 incohérences signalées (VISION.md:132 → code 100 % anglais, VISION.md:184 → synchro 7 nov., README.md → réécrit, pnpm uniquement) : AGENTS.md / ARCHITECTURE.md / VISION.md / JOURNAL.md / README.md sont de nouveau cohérents entre eux. Aucun fichier de code créé ni modifié cette session.

**Appris / incidents** : rien de cassé. Noté au passage : `src/app/terre2065/page.tsx` contient un bloc commenté mort en fin de fichier (test « Test page ») — laissé tel quel, la démo reste intouchable jusqu'au rattrapage de `/play`.

**Prochaine étape** : MISSION 0, pas 1 « la scène noire » — créer `src/app/play/page.tsx` (coquille `"use client"` + `dynamic(..., { ssr: false })`) et `src/components/game/Scene.tsx` (`<Canvas>` noir + `OrbitControls`) ; vérification : `pnpm dev` puis `localhost:3000/play` = écran noir que l'on peut orbiter.
---

## 2026-11-08 — Session 7 : boucle de jeu calée à 60 Hz (inline), leçons de collaboration

**Fait** : `src/components/game/Scene.tsx` — boucle de jeu à pas fixe en inline : `STEP = 1/60`, `accumulator` (useRef) alimenté par le `delta` de `useFrame`, un tick par 1/60 s accumulé, log `[GameLoop] tick #N (60 Hz fixed)` tous les 60 ticks. Commentaires pédagogiques (useRef/`.current`, `delta`, `_`) rédigés puis édités par Thierry. Vérifié : `tsc --noEmit` sans erreur hors démo, `GET /play` → 200, chunk servi par le serveur dev contient le nouveau code. Q/R enregistrées : useRef vs `let` vs useState ; `delta` = secondes réelles depuis la frame précédente ; `_` = state r3f ignoré ; `.current` = contenu de la boîte. ARCHITECTURE.md relu : l'accumulateur inline est le prototype de `game/core/loop.ts` + `state.ts` (pas 2).

**Appris / incidents** : incident de collaboration — l'agent a écrit du code deux fois sans demande explicite (« on reprend », « comment faire ? ») → revert demandé et fait (`git restore .`, arbre clean). Règle renforcée : l'agent n'écrit un fichier que sur « applique » explicite ; sinon il donne le code dans le chat. Côté technique rien de cassé ; serveur dev existant (port 3000) suffit, hot reload. Cosmétique : deux lignes de commentaires de Scene.tsx fusionnées lors de l'édition manuelle.

**Prochaine étape** : demain — MISSION 0, pas 2 « la boucle » proprement dite : déplacer l'accumulateur de `Scene.tsx` vers `src/game/core/loop.ts` (`Loop`, `STEP`, `tick(delta)`) + `src/game/core/state.ts` (compteur), `Scene.tsx` réduit au branchement `useFrame(() => loop.tick())` selon ARCHITECTURE.md ; puis pas 1 restant (fond noir + OrbitControls) ou pas 3 (`environment/Space/` + `Stars.tsx`), à la demande.

**Règle du projet** : une session = une victoire.

---

## 2026-11-09 — Session 8 : la boucle sort du composant (MISSION 0, pas 2)

**Fait** : `src/game/core/loop.ts` (`STEP`, `Loop.tick(delta)`, accumulateur à pas fixe 1/60) et `src/game/core/state.ts` (`state.tickCount`) créés ; `src/components/game/Scene.tsx` réduit au branchement `useFrame((_, delta) => Loop.tick(delta))`. Vérifié : `tsc --noEmit` sans erreur dans le nouveau code (seules restent les erreurs préexistantes de `layout.tsx` et de la démo Terre2065) ; `GET /play` → 200 ; le chunk dev servi contient bien le nouveau code (`GameLoop`, `60 Hz fixed`, `tickCount`). `game/` reste du TypeScript pur — zéro React, zéro three.js.

**Appris / incidents** : le serveur dev lancé en arrière-plan a servi `/play` puis crashé (EPERM rmdir sur `.next/dev/build/chunks` — quirk de l'environnement Windows, pas une erreur de code) ; un processus enfant orphelin occupe le port 3000 et sert la page correctement. Sur la machine de Thierry, le `pnpm dev` habituel suffit.

**Prochaine étape** : MISSION 0, pas 1 restant — fond noir + `OrbitControls` dans `Scene.tsx` (vérification : écran noir que l'on peut orbiter sur `localhost:3000/play`) ; puis pas 3 (`environment/Space/` + `Stars.tsx`), à la demande.

**Règle du projet** : une session = une victoire.

---

## 2026-11-09 — Session 8 (suite) : fond noir plein écran + pas 3, les étoiles (Space/)

**Fait** : `Scene.tsx` — `<Canvas style={{ width: "100vw", height: "100vh" }}>` (le conteneur r3f est en 100%×100% d'un parent sans hauteur définie : `min-h-full` ne suffit pas, le `height: 100%` retombait à `auto` → canvas réduit à une petite bande) + `<color attach="background" args={["#000000"]} />` en placeholder. `environment/Space/index.tsx` (le chef) + `environment/Space/Stars.tsx` (`<Stars>` de drei tel quel, importé sous l'alias `DreiStars`) créés et branchés dans `Scene`. Vérifié : `tsc --noEmit` sans erreur hors démo/layout ; `GET /play` → 200 ; les chunks servis contiennent le code Space/Stars (`StarfieldMaterial`). `globals.css` : lignes de debug retirées par Thierry, retour à l'état d'origine. Q/R : r3f enregistre tout `THREE` comme balises JSX (`extend(THREE)`), `args` = arguments du constructeur, `attach` = branche l'objet sur une propriété du parent ; le `style` de `<Canvas>` écrase le `100%×100%` par défaut du conteneur.

**Appris / incidents** : rien de cassé. Le `body` fait bien toute la hauteur *visuellement* (`min-h-full`) mais sa hauteur calculée reste `auto` — d'où le canvas effondré. Le serveur dev orphelin occupe toujours le port 3000 dans cet environnement (il sert correctement la page).

**Prochaine étape** : finir le pas 1 — `<OrbitControls />` (drei, 2 lignes) dans `Scene.tsx` ; vérification visuelle : orbiter le champ d'étoiles sur `localhost:3000/play`. Puis pas 4 (`environment/Sun.tsx`).

**Règle du projet** : une session = une victoire.

---

## 2026-11-09 — Session 8 (suite 2) : le fond noir déménage dans Space/Void.tsx

**Fait** : `environment/Space/Void.tsx` créé (couche 1 : `<color attach="background">` noir) ; `Space/index.tsx` assemble `<Void />` + `<Stars />` ; `Scene.tsx` ne contient plus aucun décor en dur, seulement `<Space />` + `<GameLoop />`. Vérifié : `tsc --noEmit` sans erreur hors démo/layout ; `GET /play` → 200 ; le chunk servi contient `Space/Void` + `Space/Stars`.

**Appris / incidents** : rien de cassé. Le placeholder `<color>` de `Scene` a tenu son rôle : poser le minimum vérifiable, puis le déplacer à sa place (Void) dès que la couche existait.

**Prochaine étape** : `<OrbitControls />` (drei, 2 lignes) dans `Scene.tsx` — vérification visuelle : orbiter le champ d'étoiles. Puis pas 4 (`environment/Sun.tsx`).

**Règle du projet** : une session = une victoire.

---

## 2026-11-09 — Session 8 (suite 3) : étoiles rondes et statiques (fade, speed=0)

**Fait** : correction des deux artefacts visuels de `<Stars>` de drei, appliquée par Thierry dans `Space/Stars.tsx` : `<DreiStars fade speed={0} />`. Vérifié : `tsc --noEmit` sans erreur hors démo/layout ; `GET /play` → 200.

**Appris / incidents** : le shader de drei rend des points **carrés** par défaut (le dégradé radial ne s'applique que si `fade == 1.0`) et fait **pulser la taille de toutes les étoiles en synchronisation** (`gl_PointSize = size * (3 + sin(time + 100))`, période ≈ 6,3 s à `speed = 1` ; en `AdditiveBlending`, quand les points rétrécissent l'image s'assombrit). `fade` + `speed={0}` = étoiles rondes et immobiles — conforme au but « simuler la physique, pas l'inventer » et à la vérification du pas 3. Leçon : les réglages par défaut de drei sont orientés démo — lire les props du composant qu'on enrobe avant de s'en servir.

**Prochaine étape** : `<OrbitControls />` (drei, 2 lignes) dans `Scene.tsx` — vérification visuelle : orbiter le champ d'étoiles sur `localhost:3000/play`. Puis pas 4 (`environment/Sun.tsx` : `directionalLight` + halo).

**Règle du projet** : une session = une victoire.

---

## 2026-11-11 — Session 9 : MISSION 0 terminée, MISSION 1 lancée (fiche + newton), incident node_modules

**Fait** : MISSION 0 terminée (pas 1-5 : scène noire + OrbitControls, étoiles rondes immobiles, soleil v0, Terre sphère bleue, jour/nuit visibles). ARCHITECTURE.md relu — changements du 9 nov. non commités pris en compte : `types/` en barrel + fichiers par genre, `ShipSheet`, `InputIntent` en valeurs 0-1, `capabilities/` (ex-ai), `levels/roles/`, `missions/`, pas de Zod en v1. MISSION 1 sous-pas 1 commité par Thierry : `types/{index,sheets,intents}.ts`, `state.ships` + `state.input`, `PlayerShip.spawnPlayer()`, spawn au premier tick (`Loop.started`). Sous-pas 2 appliqué (non commité) : `physics/newton.ts` (`updateShips`, seul écrivain de `position`), règle des intentions corrigée — chaque vaisseau lit `ship.intent` dans SA fiche, `updatePlayer()` recopie `state.input` → intent du joueur (sinon tous les vaisseaux accéléreraient ensemble, bug signalé par Thierry), `loop.ts` appelle `updatePlayer()` puis `updateShips(STEP)`, log de position toutes les 60 ticks. `tsc --noEmit` propre hors démo/layout.

**Appris / incidents** : incident node_modules — lien `node_modules/@next/swc-win32-x64-msvc` manquant (SWC non chargé → `next.config.ts` illisible, `SyntaxError: Unexpected token 'export'`), puis package `next` extrait incomplet (`dist/bin/next` vide) après un `pnpm install --force` interrompu par timeout. Cause suspectée : un fichier supprimé sans faire exprès dans node_modules (git status ne montre aucune suppression de fichier suivi). Fix en cours : lien SWC recréé à la main, `pnpm install --force` relancé en arrière-plan. Leçons : ne jamais interrompre une installation pnpm ; si node_modules est corrompu, la réparation sûre = supprimer tout le dossier et réinstaller proprement.

**Prochaine étape** : finir la réparation de node_modules, vérifier `pnpm run dev` + `GET /play` → 200 + console navigateur (`[PlayerShip] spawned at origin`, `ship at (0.00, 0.00, -5.x)` qui avance = inertie), commiter le sous-pas 2, puis sous-pas 3 : `game/controls/keyboard.ts` (clavier → `state.input.thrust`).

**Règle du projet** : une session = une victoire.

---

## 2026-11-11 — Session 9 (suite) : MISSION 1 jouable (vaisseau pilotable), modifs retenues pour demain

**Fait** : MISSION 1 fonctionnelle de bout en bout — vaisseau FalconMk2 visible et piloté : Z/W accélère, S/flèche bas recule (rétrofusée), Espace = frein auto qui s'arrête pile à vz=0. CameraRig suit le vaisseau en 3e personne (OrbitControls gardé en commentaire pour le debug). Chaîne complète : clavier → `state.input` → `updatePlayer` → `ship.intent` → newton → `position` → miroir `Entities` → 3D. `tsc --noEmit` propre hors démo/layout. Bugs corrigés en route : React Compiler figeait `state.ships.map` (contourné par `slice(0, count)`) ; `keyup` Space manquant (le frein restait bloqué, vaisseau impossible à faire repartir).

**Appris / incidents** : le miroir `Entities` empile useState + useEffect + useFrame + slice juste pour détecter le spawn — trop compliqué à comprendre. **Modification retenue pour demain (PAS appliquée)** : déplacer `spawnPlayer()` au chargement du module (top-level de loop.ts) et réduire `Entities` à un simple `state.ships.map(...)`. À simplifier aussi plus tard : le cast `as keyof typeof modelRegistry`, les logs de debug `[Entities] ...` encore présents dans le code, et le frein auto (Espace) qui emprunte `brakePower` — il faudra un `stopPower` plus doux, propre à la fiche.

**Prochaine étape** : demain — appliquer la simplification de Entities, retirer les logs de debug, commit + push. Ensuite au choix : rotations du vaisseau (tangage/lacet/roulis) ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 10 : la simplification est appliquée (spawn au chargement du module, miroir en map simple)

**Fait** : modifications retenues de la session 9 appliquées — `src/game/core/loop.ts` spawne le joueur et branche le clavier au chargement du module (`attachKeyboard(); spawnPlayer();` en top-level, `Loop.started` supprimé, log `[GameLoop]` retiré) ; `src/components/game/Entities.tsx` réduit à un simple `state.ships.map(...)` (useState/useEffect/useFrame de détection de spawn supprimés, logs `[Entities]` retirés) ; log `[PlayerShip]` retiré. Vérifié : `tsc --noEmit` sans erreur hors démo Terre2065 ; `GET /play` → 200 ; le chunk app servi par le serveur dev contient `ships.map` et ne contient plus `ships.slice`, `started`, ni aucun log de debug. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. ARCHITECTURE.md relu (règle 8) : la version simplifiée est PLUS conforme au doc (« Entities qui mappe l'état », « pur miroir ») que l'ancien détecteur de spawn — aucune incohérence à corriger. Limite connue et acceptée du map simple : un vaisseau spawné APRÈS le premier rendu (NPC futur) n'apparaîtra pas à l'écran — à traiter le jour venu via le carrefour d'événements. Le commentaire du cast `as keyof typeof modelRegistry` a été conservé tel quel.

**Prochaine étape** : commit + push par Thierry. Ensuite au choix : rotations du vaisseau (tangage/lacet/roulis — schéma 6DOF de VISION.md, ex. Descent) ou un `stopPower` dédié pour le frein auto (Espace) au lieu d'emprunter `brakePower`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 11 : premier axe de rotation — le lacet avec ←/→ (MISSION 1, 6DOF axe par axe)

**Fait** : lacet (rotation Y) branché de bout en bout — `InputIntent` gagne `yawLeft`/`yawRight` (0-1), `ShipSheet` gagne `angularVelocity` + `turnPower` (3 rad/s²) + `maxTurnRate` (1,5 rad/s ≈ 86°/s), `state.input` initialisé, `keyboard.ts` capte ArrowLeft/ArrowRight (keydown + keyup), `updatePlayer()` recopie vers l'intent du joueur, `newton.ts` intègre la rotation (accélération angulaire plafonnée, puis `rotation += angularVelocity × dt` — la dérive rotationnelle est conservée quand on relâche, conforme à VISION.md). Aucun changement côté rendu : `ShipMirror` recopiait déjà `rotation` vers le 3D. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; le chunk app servi contient `yawLeft`, `angularVelocity`, `ArrowLeft` (hot reload OK). ARCHITECTURE.md relu (règle 8) : le doc prévoyait déjà `yaw` dans `InputIntent` (lignes 160, 254, 469) — aucune incohérence. Non commité : Thierry committera.

**Appris / incidents** : deux lignes perdues en route, toutes deux attrapées par Thierry à la relecture — (1) les 2 lignes `keydown` ArrowLeft/ArrowRight (seul le `keyup` était posé), (2) les 2 recopies `player.intent.yawLeft/yawRight` dans `updatePlayer()` (sans elles, l'intent du joueur ne recevait jamais le lacet et `tsc` ne disait rien car il ne s'agit que d'assignations). Corrigé, re-vérifié à chaque fois : `tsc --noEmit` propre hors démo, chunk servi contient keydown + keyup + les recopies + le terme newton `yawRight - yawLeft`. Leçon : après une application, relire le fichier entier, pas seulement le diff. Comportement connu pour l'instant : `CameraRig` reste alignée sur le monde et ne suit pas le cap du vaisseau — le lacet se voit parce que le vaisseau pivote sous la caméra. À enrichir plus tard (caméra suiveuse de cap) si demandé.

**Prochaine étape** : commit + push par Thierry. Ensuite au choix : tangage/roulis (à discuter pour les touches : ↑/↓, Z/S sont déjà pris par poussée/rétro) ou un `stopPower` dédié pour le frein auto (Espace).

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 12 : le vaisseau vole dans la direction où il regarde (poussée en référentiel local + caméra de cap)

**Fait** : point 1 appliqué — `newton.ts` calcule l'axe avant du vaisseau (`forward = -Z` tourné de `rotation.y`, lacet seul pour l'instant) et applique poussée/rétro dessus ; le frein auto (Espace) freine désormais le vecteur vitesse ENTIER vers 0 (plus seulement `z`). `CameraRig.tsx` place la caméra 8 unités derrière selon l'axe arrière propre du vaisseau et vise 10 unités devant selon son axe avant. À `rotation.y = 0` le comportement est identique à avant. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; le chunk servi contient `forwardX`/`backX`/`sin(ry)`. Note de cohérence (règle 8) : le croquis d'ARCHITECTURE.md (~l. 511) montre une poussée sur `velocity.z` (cadre monde) — c'est exactement le cas `rotation.y = 0` ; le code va plus loin (cadre vaisseau), le principe « intentions, pas clavier » est inchangé. Non commité : Thierry committera.

**Appris / incidents** : (1) l'en-tête de commentaire de `CameraRig.tsx` a encore sauté à l'application (relire le fichier ENTIER après chaque application — fait, corrigé, re-vérifié). (2) **bug de signe du lacet, attrappé en jouant par Thierry** (« quand je tourne à gauche ça va à droite ») : `angularVelocity.y` utilisait `(yawRight - yawLeft)` alors qu'en right-handed three.js une rotation Y POSITIVE tourne le nez (-Z) vers -X = la gauche de l'écran pour notre caméra. Corrigé en `(yawLeft - yawRight)` dans `newton.ts` (le bug venait de la session 11, il est devenu visible avec la caméra de cap). Re-vérifié : `tsc` propre hors démo, `GET /play` → 200, chunk servi contient `yawLeft - yawRight` et plus l'ancien signe. Conséquence gameplay : la rotation dérivant sans frein, un vaisseau qui pousse en tournant décrit des courbes — c'est le 6DOF voulu (VISION.md). Leçon : un signe d'axe ne se vérifie qu'en jouant, pas à la relecture.

**Prochaine étape** : commit + push par Thierry. Ensuite : tangage (axe X) ou roulis (axe Z) — touches à choisir (↑/↓ et Z/S sont pris) — puis généraliser `forward` aux 3 axes quand les 3 rotations existeront. Alternative : `stopPower` dédié pour le frein auto.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 12 (suite) : CameraRig réécrit en `applyEuler` (repère local, zéro sin/cos)

**Fait** : `CameraRig.tsx` réécrit — la caméra est exprimée dans le repère propre du vaisseau (`new Vector3(0, 3, 8)` = 3 au-dessus, 8 derrière) et `applyEuler(new Euler(ship.rotation...))` applique la rotation du vaisseau à ce vecteur, comme three.js le fait pour le modèle ; `lookAt` idem avec `(0, 0, -10)` (10 devant le nez). À lacet seul, produit exactement les mêmes nombres que l'ancien `backX/backZ` (vérifié : `R_y(θ)·(0,3,8) = (8 sinθ, 3, 8 cosθ)`). Avantage : généralise seule au tangage/roulis. Vérifié : `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `applyEuler` et plus `backX`. Non commité : Thierry committera.

**Appris / incidents** : l'import `import { Euler, Vector3 } from "three"` a encore sauté quand deux éditions du même fichier ont été lancées en parallèle — **leçon : une seule édition à la fois par fichier, puis relecture entière**. Discussion géométrie avec Thierry (cercle trigo, placement de Z, cos sur Z car angle mesuré depuis +Z) : la version `applyEuler` contourne la question — on raisonne en repère local, three.js fait la conversion.

**Prochaine étape** : commit + push par Thierry (point 1 + fix signe lacet + CameraRig applyEuler). Ensuite : tangage ou roulis.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 13 : tangage (axe X) sur Q/E — 6DOF : 2 rotations actives

**Fait** : tangage branché de bout en bout — `InputIntent` gagne `pitchUp`/`pitchDown` (0-1), `state.input` initialisé, `keyboard.ts` : KeyQ = nez en haut, KeyE = nez en bas (keydown + keyup ; codes physiques, donc « A »/« E » sur AZERTY), `updatePlayer()` recopie, `newton.ts` : `angularVelocity.x += (pitchUp - pitchDown) * turnPower * dt` plafonnée à `±maxTurnRate`, et le vecteur avant devient 3D, même composition que l'Euler XYZ de three.js (roulis z = 0 pour l'instant) : `forward = (-sin ry, sin rx·cos ry, -cos rx·cos ry)` — poussée/rétro s'appliquent sur les 3 composantes. Signe du tangage vérifié à la main : rotation.x positive = nez vers +Y = haut de l'écran. `CameraRig` inchangé (applyEuler suit tout seul). `turnPower`/`maxTurnRate` généralisés « par axe de rotation » (commentaire de `sheets.ts`). Vérifié : fichiers relus en entier, `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `pitchUp`, `forwardY`, `KeyQ`/`KeyE` ×2. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Note : deux éditions lancées en parallèle sur le MÊME fichier se écrasent l'une l'autre (import perdu deux fois) — règle appliquée : une seule édition par fichier à la fois, puis relecture entière. Le tangage se teste en jouant (signe de l'axe X) comme le lacet.

**Prochaine étape** : commit + push par Thierry (tout le chantier non commité : point 1 + fix signe + applyEuler + tangage). Ensuite : roulis (axe Z, touches libres restantes ex. A/D = KeyA/KeyD... à confirmer) pour finir le 6DOF, ou `stopPower` dédié.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 13 (suite) : la formule de rotation rangée dans `game/physics/frames.ts`

**Fait** : nouveau fichier `src/game/physics/frames.ts` — `forwardFromEuler(rx, ry): Vec3`, la direction monde du nez (local -Z), avec les 3 checkpoints en commentaire ((0,0)→(0,0,-1), (90°,0)→(0,1,0), (0,90°)→(-1,0,0)). `newton.ts` utilise désormais `const forward = forwardFromEuler(ship.rotation.x, ship.rotation.y)` — plus de sin/cos dans la boucle. Pourquoi pas `applyEuler` dans game/ : règle ARCHITECTURE « le cœur reste pur, zéro three.js » — d'où un helper pur TS. Vérifié : checkpoints rejoués en script (3/3 OK, vecteur de norme 1 à angles quelconques), `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `forwardFromEuler` et plus `forwardX`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Leçon : la rotation 3D s'exprime proprement dans le repère local + délégation (applyEuler côté rendu, helper nommé côté jeu) — on n'écrit les formules qu'une seule fois, dans un fichier documenté.

**Prochaine étape** : commit + push par Thierry. Ensuite : roulis (axe Z) pour finir le 6DOF, ou `stopPower` dédié.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 13 (suite 2) : frames.ts annulé (décision Thierry), bug caméra de poursuite en looping réparé

**Fait** : (1) `frames.ts` créé puis **supprimé à la demande de Thierry** — la formule forward reste en ligne dans `newton.ts` (décision actée : pas de helper, pas de « triche »). (2) **Bug trouvé en jouant** : « au bout d'un moment la caméra passe brutalement en-dessous » — cause : l'offset caméra `(0,3,8)` subissait TOUTE la rotation du vaisseau (`applyEuler` sur l'Euler complet) ; `offset.y = 3·cos rx − 8·sin rx` devient négatif dès rx ≈ 20°, et comme la rotation dérive (jusqu'à 90° en ~1 s à fond sur Q), la caméra passait sous le vaisseau puis tournait autour. Fix dans `CameraRig.tsx` : la caméra n'hérite que du **cap** — `new Euler(0, ship.rotation.y, 0)`, offset `(0,0,8)` derrière + hauteur fixe `+3` en Y monde, `lookAt` 10 devant au niveau du vaisseau. Le vaisseau peut looper, la caméra reste derrière à hauteur fixe. Vérifié : `physics/` ne contient plus que `newton.ts`, `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi : `forwardX` de retour, `forwardFromEuler` absent, `applyEuler` ×2 (offset + visée). Non commité : Thierry committera.

**Appris / incidents** : un bug de caméra ne se voit qu'en jouant longtemps (dérive de la rotation) — la relecture de code ne suffit pas. Règle de conception retenue : la caméra de poursuite suit le cap, jamais le tangage/roulis (anti mal de mer, cf. VISION.md).

**Prochaine étape** : commit + push par Thierry. Test visuel à refaire : maintenir Q plusieurs secondes — la caméra doit rester derrière, le vaisseau looper dans le champ. Ensuite : roulis (axe Z) ou `stopPower`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 13 (suite 3) : la visée caméra suit le nez (tangage clampé ±45°), la position reste sûre

**Fait** : Thierry signale qu'après le fix anti « caméra en-dessous », la caméra « ne bouge jamais sur le plan horizontal » quand on tangue — normal, la position n'hérite que du yaw. Séparation des rôles actée dans `CameraRig.tsx` : **position** = 8 derrière selon le yaw + hauteur fixe +3 (sûre, jamais sous le vaisseau) ; **visée** = suit le nez avec le tangage clampé à ±45° (`aimPitch`), donc la vue s'incline quand on tangue (le monde tourne visiblement) tout en gardant le vaisseau dans le champ et la caméra jamais basculée. Vérifié : fichier relu, `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `aimPitch`. Non commité : Thierry committera.

**Appris / incidents** : la caméra de poursuite a deux rôles distincts — position (sûreté : yaw + hauteur fixe) et visée (sensation : suit le nez, tangage clampé). Aucun des deux ne doit hériter du roulis (horizon toujours nivelé, anti mal de mer).

**Prochaine étape** : commit + push par Thierry. Test visuel : Q/E → la vue s'incline dans la limite de 45°, le vaisseau reste cadré, jamais de bascule. Ensuite : roulis (axe Z) ou `stopPower`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 13 (suite 4) : caméra collée au repère du vaisseau (quaternion) — le tangage est suivi à l'infini, sans blocage

**Fait** : Thierry signale que la visée clampée à ±45° « suivait un autre angle puis se bloquait » — normal : `rotation.x` dérive sans limite (rotation jamais freinée), donc 45° est atteint en ~0,5 s de Q et la visée restait bloquée pendant que le vaisseau continuait. Fix dans `CameraRig.tsx` : la caméra est désormais **collée au repère du vaisseau** (style Descent, conforme à VISION.md « cadrer sur le vaisseau, jamais sur le vide ») — `Quaternion.setFromEuler(rotation)` identique au modèle 3D, offset `(0,3,8)` en local via `applyQuaternion`, et `camera.quaternion.copy(q)` au lieu de `lookAt`. Le vaisseau est toujours centré, la vue suit l'angle réel (yaw + tangage) indéfiniment, aucun clamp. L'ancien bug « caméra en-dessous » venait du mélange position tournée + orientation restée horizontale (lookAt) ; avec les deux collées au même repère, ce mélange n'existe plus. Vérifié : fichier relu, `tsc` propre hors démo, `GET /play` → 200, chunk : `applyQuaternion` + `quaternion.copy` présents, `aimPitch` absent. Non commité : Thierry committera.

**Appris / incidents** : historique des 3 approches caméra — (1) offset euler complet + lookAt monde → bascule sous le vaisseau ; (2) yaw-only + hauteur fixe → statique au tangage ; (3) visée clampée ±45° → bloque car rotation.x dérive sans borne ; (4) **retenue : caméra collée au repère vaisseau (quaternion)**. À noter pour plus tard : quand le roulis existera, l'horizon s'inclinera avec — à discuter (anti mal de mer VISION.md) : clamp éventuel du roulis caméra uniquement.

**Prochaine étape** : commit + push par Thierry. Test visuel : maintenir Q 3-4 s — le vaisseau fait un looping complet, toujours centré, la vue tourne avec, aucun blocage. Ensuite : roulis (axe Z) ou `stopPower`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-12 — Session 13 (suite 5) : FIN DE SESSION — état des lieux + 2 questions ouvertes pour la reprise

**Fait** : état sauvegardé. MISSION 1 jouable en 6DOF partiel : Z/W poussée, S/↓ rétro, Espace frein auto (vecteur vitesse entier), ←/→ lacet, Q/E tangage ; poussée/rétro selon le nez (repère vaisseau, `forward` 3D dans `newton.ts`) ; caméra collée au repère du vaisseau (quaternion, vaisseau toujours centré, aucun blocage). Commité par Thierry : `5e4f44c FEAT: Rotation on Y` + `2934740 DOCS: update Architecture.md`. **Non commité** (8 fichiers, ~96 insertions) : tangage Q/E + poussée 3D + caméra quaternion. Vérifié ce soir : `tsc --noEmit` propre hors démo, `GET /play` → 200, chunks conformes.

**Appris / incidents** : deux questions ouvertes laissées par Thierry pour la prochaine session : **(1)** la formule `forward = (-sin ry, sin rx·cos ry, -cos rx·cos ry)` dans `newton.ts` reste floue pour lui — à réexpliquer autrement (checkpoints : (0,0)→(0,0,-1), (90°,0)→(0,1,0), (0,90°)→(-1,0,0)) ; **(2)** la règle « zéro three.js dans `game/` » (ARCHITECTURE.md, « le cœur reste pur ») lui paraît « sans sens » — **décision actée qui lui appartient** : à discuter avec lui (autoriser `three` dans `game/physics/` ? compromis = testabilité/headless et cœur indépendant du rendu, vs. moins de maths écrites à la main). Ne pas trancher sans lui (charte règle 7).

**Prochaine étape** : à la reprise — (a) Thierry committe + pushe le chantier en attente après test visuel (Q 3-4 s = looping complet cadré) ; (b) réexpliquer la formule `forward` et discuter la règle du cœur pur ; (c) ensuite roulis (axe Z, touches libres ex. A/D) pour finir le 6DOF, ou `stopPower` dédié pour le frein auto.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 : reprise — ARCHITECTURE.md explique la boussole `forward`, les deux questions ouvertes tranchées

**Fait** : pris connaissance du nouveau ARCHITECTURE.md (commit `20c010f`, 15 nov. 2026) — nouvelle section « La boussole `forward` — la trigonométrie du nez » (~160 lignes + 3 schémas `docs/schemas/lacet.png`, `tangage.png`, `roulis.png`) qui explique ligne par ligne les 3 lignes de `newton.ts` (`forwardX/Y/Z`, dont `forwardY = sin(rx)·cos(ry)`) : contrat de norme 1, sin/cos lus comme des pourcentages de mouvement, ce que chaque rotation déplace (le roulis ne déplace pas le nez), cas extrêmes, ordre des calculs = ordre Euler XYZ de three.js. **Cela clôt la question ouverte 1** de la session 13 (la formule `forward` réexpliquée autrement). **Question ouverte 2 tranchée avec Thierry : la règle « zéro three.js dans `game/` » est conservée telle quelle** — ARCHITECTURE.md ne bouge pas côté règle. Prochaine étape choisie : **roulis (axe Z)** pour finir le 6DOF — code présenté en chat (5 fichiers, ~14 lignes : `intents.ts`, `state.ts`, `keyboard.ts` KeyA/KeyD, `PlayerShip.ts`, `newton.ts`), **en attente du « applique »** de Thierry. Aucun fichier de code modifié.

**Appris / incidents** : rien de cassé. La nouvelle section actée dans le doc : limite assumée de l'ordre Euler XYZ (à lacet 90°, `cos(ry)=0`, le tangage n'agit plus sur le nez) — cohérent avec le code, à revoir si des loopings ennemis arrivent. La ligne de bas de page « Dernière mise à jour » a été retirée d'ARCHITECTURE.md dans `20c010f` (commit de Thierry, laissé tel quel). Côté doc, cohérence relue (règle 8) : la section 11 du sommaire pointe bien vers la nouvelle section, aucune contradiction avec le reste.

**Prochaine étape** : sur « applique » de Thierry, écrire le roulis (KeyA/KeyD), puis vérifier `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contenant `rollLeft`/`KeyA`, test visuel en jeu (roulis + signe de l'axe Z à confirmer en jouant ; l'horizon s'inclinera avec la caméra collée au repère vaisseau — clamp caméra à discuter seulement si mal de mer). Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite) : roulis (axe Z) appliqué — 6DOF complet

**Fait** : sur « applique » de Thierry, roulis branché de bout en bout (7 éditions, 5 fichiers, ~16 lignes) : `InputIntent` gagne `rollLeft`/`rollRight`, `state.input` initialisé, `keyboard.ts` capte KeyA/KeyD (keydown + keyup — AZERTY : touches « Q »/« D »), `updatePlayer()` recopie vers l'intent du joueur, `newton.ts` intègre `angularVelocity.z` (plafonnée à `±maxTurnRate`, `rotation.z +=` existait déjà). La formule `forward` est inchangée — le roulis ne déplace pas le nez (section « boussole forward » d'ARCHITECTURE.md) ; commentaire de newton.ts corrigé en ce sens. `CameraRig` inchangé (quaternion complet : l'horizon suivra le roulis). Vérifié : `tsc --noEmit` sans erreur hors démo Terre2065 ; `GET /play` → 200 ; le chunk servi contient `rollLeft` (×5 : clavier, state, fiche, updatePlayer) + `KeyA` ×2 + le bloc newton `angularVelocity.z += (rollLeft - rollRight) * turnPower * dt`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Règle appliquée : une seule édition à la fois par fichier, puis relecture entière des 5 fichiers — aucune ligne perdue. Signe de l'axe Z prévu (`rollLeft` = rotation.z positive = aile droite qui monte) à confirmer en jouant, comme le lacet.

**Prochaine étape** : test visuel sur `localhost:3000/play` — KeyA/KeyD fait rouler le vaisseau (6DOF complet : Z/W poussée, S/↓ rétro, Espace frein, ←/→ lacet, Q/E tangage, A/D roulis), signe de l'axe Z à valider en jouant, horizon qui s'incline avec la caméra. Puis commit + push par Thierry. Ensuite au choix : `stopPower` dédié pour le frein auto, ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 2) : keyboard.ts en table unique (KEYMAP), labels AZERTY en données — prêt pour le remapping

**Fait** : `keyboard.ts` réécrit — une seule table `KEYMAP` (`Record<string, { action, azerty }>`, une ligne par touche physique) + une seule fonction `applyKey(e, value)` appelée par keydown (1) et keyup (0) : keydown/keyup ne peuvent plus diverger (classe de bug de la session 11). La clé de l'objet reste le `e.code` brut (clé de recherche `KEYMAP[e.code]`) — renommer la clé (ex. `KeyW_z`) casserait la recherche ; le label AZERTY est stocké dans la valeur comme donnée, prêt pour une future interface de remapping (qui éditera/persistera cette table ; la clé physique reste la référence stable, indépendante de la layout). Décision actée avec Thierry après discussion : canonical = `e.code` + labels en données (et PAS `e.key`, qui lierait la config à la layout). ARCHITECTURE.md section 10 mise à jour dans le même pas (règle 8) : exemple `controls/keyboard.ts` en table + champ `input` en 0-1. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; chunk servi contient `KEYMAP`, `KEYMAP[e.code]`, `applyKey` ×2. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. `e.code` vs `e.key` tranché : les jeux compétitifs utilisent la position physique (stable), l'affichage des labels se fait côté UI via la layout — d'où label en donnée, pas dans la clé. Le remapping reste une idée V2 (UI dans `components/ui/menus/`), non implémentée.

**Prochaine étape** : test visuel sur `localhost:3000/play` (toutes les touches répondent comme avant, roulis compris), puis commit + push par Thierry (roulis + KEYMAP + docs). Ensuite au choix : `stopPower` dédié pour le frein auto, ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 3) : le champ `azerty` redevient un commentaire (décision Thierry)

**Fait** : `keyboard.ts` — la table `KEYMAP` redevient plate (`Record<string, keyof InputIntent>`, une ligne par touche, label AZERTY en commentaire) ; `applyKey` lit directement `KEYMAP[e.code]`. Raison actée avec Thierry : le champ `azerty` en donnée n'avait aucun consommateur réel — le gameplay suit le `e.code` physique (identique sur toute layout, donc jouable même sur QWERTZ), et les labels d'affichage viendront à l'exécution de la layout du système (`navigator.keyboard.getLayoutMap()`, Chrome/Edge, fallback = commentaires) le jour de l'UI de remapping. Un label codé en dur aurait été faux hors AZERTY (ex. QWERTZ). ARCHITECTURE.md section 10 remis en accord (règle 8). Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; chunk servi contient `const KEYMAP = { KeyW: "thrust" ... }` + `KEYMAP[e.code]`, et plus aucune occurrence de `azerty`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Leçon : une donnée « pour plus tard » n'a de valeur que si son consommateur futur est précis — ici le consommateur (labels runtime) ne passait pas par le champ, donc commentaire suffisait. La clé physique (`e.code`) reste la référence stable et sauvegardable pour le futur remapping.

**Prochaine étape** : test visuel sur `localhost:3000/play` (6DOF complet répond comme avant), puis commit + push par Thierry (roulis + KEYMAP plate + docs + journal). Ensuite au choix : `stopPower` dédié pour le frein auto, ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 4) : labels de touches pour le futur remapping — e.key capturé à l'exécution, pas d'API externe (idée notée, non implémentée)

**Fait** : décision notée avec Thierry pour la V2 (UI de remapping) : les labels d'affichage ne passeront PAS par `navigator.keyboard.getLayoutMap()` (API Chrome/Edge uniquement), mais par **`e.key` capturé à l'exécution** — chaque événement keydown porte à la fois `e.code` (position physique) et `e.key` (lettre imprimée par la layout active), donc on construit gratuitement un dictionnaire `labelByCode[e.code] = e.key` dans tous les navigateurs, avec le label exact du clavier réellement branché (AZERTY, QWERTZ, QWERTY…). Normalisations à prévoir le jour J : `e.key === " "` pour Espace, `"Dead"` pour les touches mortes, casse (Maj) → `toLowerCase()`. Cohérence (règle 8) : les commentaires de `keyboard.ts` et de la section 10 d'ARCHITECTURE.md qui mentionnaient `getLayoutMap()` ont été corrigés dans le même pas. **Non implémenté** : aucune logique ajoutée, c'est une idée V2.

**Appris / incidents** : rien de cassé. Leçon : préférer les données déjà présentes dans l'événement (`e.code` + `e.key`) à une API de layout externe — moins de dépendances, label toujours juste.

**Prochaine étape** : test visuel sur `localhost:3000/play`, puis commit + push par Thierry (roulis + KEYMAP + docs + journal). Ensuite au choix : `stopPower` dédié pour le frein auto, ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 5) : frein de rotation sur touche dédiée (Maj) — stopSpin

**Fait** : décision Thierry après discussion (Space = translation seule ; `angularDamping` acté mais pas encore implémenté ; touche dédiée choisie) — frein de rotation branché de bout en bout (6 fichiers, ~20 lignes) : `InputIntent.stopSpin`, `ShipSheet.spinBrakePower` (3 rad/s², dédié à la fiche — ne emprunte pas brakePower), `state.input`, KEYMAP `ShiftLeft`/`ShiftRight` → `stopSpin` (les deux Maj physiques ; Verr. Maj/CapsLock volontairement non bindé), recopie dans `updatePlayer()`, et bloc stopSpin dans `newton.ts` (même pattern que le stop Espace, sur `angularVelocity` x/y/z : hypot 3D, snap à 0 sous le seuil). Une édition a échoué (fichier re-commenté entre-temps par Thierry) → relecture fraîche avant réapplication, per the book. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; chunk servi contient `ShiftLeft/ShiftRight: "stopSpin"`, `stopSpin` ×3 (state, fiche, recopie) et le bloc `spinBrakePower * dt`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Rappel : deux touches Maj physiques = deux codes (`ShiftLeft`/`ShiftRight`), idem Ctrl/Alt. Comportement : Maj maintenue = la rotation décélère vers 0 sur les 3 axes (~0,5 s à spin max) ; relâchée = la dérive rotationnelle repart (inertie conservée).

**Prochaine étape** : test visuel sur `localhost:3000/play` (lancer une rotation avec ←/Q/A, maintenir Maj → arrêt du spin ; Space n'arrête toujours que la translation), puis commit + push par Thierry. Ensuite au choix : `stopPower` dédié pour le frein auto (Espace), `angularDamping` (stabilisateurs, acté 9 nov.), ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 6) : renommage stop → stopAllTranslation, stopSpin → stopAllRotation (demande explicite de Thierry)

**Fait** : renommage propagé dans les 8 fichiers concernés (pur renommage d'identifiants, zéro changement de comportement) : `src/types/intents.ts`, `src/game/core/state.ts`, `src/game/controls/keyboard.ts` (Space → `"stopAllTranslation"`, ShiftLeft/Right → `"stopAllRotation"`), `src/game/entities/PlayerShip.ts` (intent + 2 recopies), `src/game/physics/newton.ts` (les 2 conditions), `src/types/sheets.ts` (commentaire de `spinBrakePower` — le champ lui-même inchangé), `ARCHITECTURE.md` (exemples section 10). Motif : `stop` était ambigu (confondu avec Z-only) — les nouveaux noms disent explicitement quelle partie du 6DOF est freinée. Vérifié : plus aucun `stopSpin` ni `stop` comme identifiant dans `src/` (12 occurrences des nouveaux noms) ; `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; chunk servi contient les nouveaux noms et plus `stopSpin`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Leçon : un renommage demandé explicitement se propage partout où le contrat est référencé (types → state → controls → entité → physique → doc) — d'où l'intérêt du typage strict qui liste chaque occurrence à l'erreur de compilation.

**Prochaine étape** : test visuel sur `localhost:3000/play`, puis commit + push par Thierry (tout le chantier de la session 14 : roulis, KEYMAP, stopSpin renommé, docs, journal). Ensuite au choix : `stopPower` dédié pour le frein auto (Espace), `angularDamping`, ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 7) : décision Thierry — PAS d'amortissement automatique de la rotation ; docs corrigés ; playtest OK

**Fait** : playtest de Thierry sur `/play` — **toutes les touches répondent correctement** (signes validés en jeu, roulis compris). Décision Thierry actée : la rotation ne s'amortit JAMAIS toute seule — la décision du 9 nov. (`angularDamping`, stabilisateurs) était une erreur, annulée le 15 nov. Docs corrigés en conséquence (règle 8) : ARCHITECTURE.md (commentaire d'arbre newton.ts, §newton — paragraphe angularDamping remplacé par « rotation inertielle pure, frein explicite stopAllRotation uniquement », exemple de code sans la ligne `*= angularDamping`, §20 « tranché le 15 nov. : pas de stabilisateurs, arrêt manuel uniquement ») et VISION.md (ligne 10 : assistance de vol = translation seule, jamais la rotation ; ligne 161 : frottement optionnel sur la translation seule — la ligne 25 « jamais la rotation » était déjà conforme). Le code était déjà conforme (aucun amortissement dans `newton.ts`) : aucun fichier de code modifié. Vérifié : plus aucune occurrence de `angularDamping`/stabilisateur dans les docs ni `src/`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Le frein de rotation reste manuel et explicite : Maj (`stopAllRotation`) décélère `angularVelocity` vers 0 ; relâché, la dérive rotationnelle repart — comportement voulu.

**Prochaine étape** : commit + push par Thierry (tout le chantier session 14). Ensuite au choix : `stopPower` dédié pour le frein auto (Espace), ou clôture de la MISSION 1 et choix du prochain bloc (HUD carte des touches, props/collisions pour l'acte 0…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 8) : les 2 translations manquantes ajoutées — 6DOF complet (3 translations + 3 rotations)

**Fait** : strafe (local X) et lift (local Y) branchés de bout en bout (5 fichiers, ~45 lignes) : 4 nouvelles intentions `strafeLeft/strafeRight/liftUp/liftDown` (0-1), touches `Comma`/`Period` (AZERTY « ; »/« : ») et `PageUp`/`PageDown`, recopies dans `updatePlayer()`, et dans `newton.ts` les axes locaux `right`/`up` calculés depuis la rotation complète (roulis inclus — `forward` n'en a pas besoin, `right`/`up` si), poussée au même `thrustPower`. Formules des axes vérifiées par script contre la matrice de rotation de référence Rx·Ry·Rz (Euler XYZ de three.js) : 7 cas testés, écart < 1e-9, normes = 1. `stopAllTranslation` (Espace) et le plafond `maxSpeed` couvraient déjà le vecteur 3D entier — inchangés. Signes des nouveaux axes à confirmer en jouant. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; chunk servi contient `strafeRight`/`liftUp` ×7, `Comma:`/`PageUp:`, les axes `rightX`… Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Un commentaire de Thierry a dérivé sur la mauvaise ligne lors de l'insertion (corrigé). Leçon : `forward` ignore le roulis parce que Rz laisse -Z invariant ; `right`/`up` l'incluent — d'où des formules plus longues mais vérifiées numériquement.

**Prochaine étape** : test visuel sur `localhost:3000/play` — strafe et lift répondent dans le bon sens (à valider en jeu, roulis inclus), Espace arrête bien les 3 translations. Puis commit + push par Thierry. MISSION 1 = 6DOF complet. Ensuite : `stopPower` dédié pour Espace, ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 9) : newton.ts — bloc cosinus rendu lisible (même calcul, mieux écrit)

**Fait** : à la demande de Thierry (« les calculs sont terribles »), le bloc axes+poussée de `newton.ts` est réécrit plus lisiblement, SANS changer le calcul ni créer de helper (décision actée session 13 : pas de fichier helper) : cos/sin nommés court (`cX/sX/cY/sY/cZ/sZ`) lus une fois ; poussée sommée d'abord dans le repère LOCAL du vaisseau (`localX/localY/localZ`, 3 lignes), puis passée en monde par UNE multiplication matrice-vecteur (`velocity += R · localThrust × dt`, 3 lignes) au lieu de 12 lignes répétées. Équivalence prouvée par script : 100 cas aléatoires (rotations + intentions), écart max old vs new = 6,9e-17 (bruit flottant) → identique. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200 ; chunk servi contient `localX`. Le bloc rotation est inchangé. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Leçon : « illisible » ≠ « faux » — on peut réorganiser sans changer le résultat, à condition de le prouver numériquement avant/après.

**Prochaine étape** : test visuel sur `localhost:3000/play` (rien ne doit avoir changé en jeu — mêmes trajectoires), puis commit + push par Thierry. Ensuite : `stopPower` dédié pour Espace, ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 10) : localX/Y/Z renommé en shipThrust (Vec3)

**Fait** : à la demande de Thierry, `localX/localY/localZ` devient `const shipThrust: Vec3 = { x, y, z }` dans `newton.ts` (import type `Vec3` depuis `@/types`), avec commentaire par axe (ailes/toit/nez) ; les 3 lignes velocity utilisent `shipThrust.x/y/z`. Renommage pur, calcul identique. Vérifié : `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. « local » = repère propre du vaisseau (axes attachés à la coque), par opposition au repère monde — expliqué à Thierry, nom `shipThrust` retenu.

**Prochaine étape** : commit + push par Thierry (chantier session 14 complet), puis test visuel, puis au choix : `stopPower` dédié pour Espace ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-15 — Session 14 (suite 11) : retour en arrière sur Vec3 — shipThrustX/Y/Z scalaires

**Fait** : Thierry n'avait pas demandé le passage en objet `Vec3` — revert : `shipThrust: Vec3` redevient trois scalaires `shipThrustX` / `shipThrustY` / `shipThrustZ` dans `newton.ts`, et l'import `Vec3` est retiré. Le nom `shipThrust` (choisi par Thierry) est conservé. Calcul identique. Vérifié : plus aucune occurrence de `Vec3` dans newton.ts ; `tsc --noEmit` sans erreur hors démo ; `GET /play` → 200. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Leçon de collaboration : ne pas introduire un type/structure (objet Vec3) au-delà de ce qui a été demandé — un nommage clair suffit (shipThrustX se lit très bien).

**Prochaine étape** : commit + push par Thierry, test visuel, puis au choix : `stopPower` dédié pour Espace ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-18 — Session 15 : remap clavier complet (AZERTY + pavé numérique)

**Fait** : `keyboard.ts` — KEYMAP remplacé par le schéma de Thierry (14 touches) : translations Z(-Z)/S(+Z)/Q(+X)/D(-X)/Maj gauche(+Y)/Ctrl gauche(-Y) = `KeyW/KeyS/KeyA/KeyD/ShiftLeft/ControlLeft`, rotations pavé 8(-Z)/5(+Z)/4(+Y)/6(-Y) + flèche droite(+X) + Entrée droite pavé(-X) = `Numpad8/rollRight`, `Numpad5/rollLeft`, `Numpad4/yawLeft`, `Numpad6/yawRight`, `ArrowRight/pitchUp`, `NumpadEnter/pitchDown` ; freins conservés : `Space/stopAllTranslation`, `AltLeft/stopAllRotation` (choix Thierry : Alt gauche remplace Maj gauche pour le frein de rotation). Toutes les anciennes entrées (flèches haut/bas/gauche, KeyQ/KeyE, ShiftRight, Comma/Period, PageUp/PageDown) supprimées. Signes calés sur `newton.ts` (rotation +Z = rollLeft, donc 8 = -Z = rollRight). ARCHITECTURE.md : extrait KEYMAP §controls mis à jour (règle 8). Vérifié : `tsc --noEmit` sans erreur hors démo. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Point d'attention : avec NumLock OFF, le pavé émet des flèches (ex. 6 → `ArrowRight`) — garder NumLock ON pour que 4/5/6/8 donnent bien `Numpad4/5/6/8` et que la flèche droite reste le pitch.

**Prochaine étape** : commit + push par Thierry, puis test visuel sur `localhost:3000/play` (vérifier les 12 directions + les 2 freins en jeu). Ensuite au choix : `stopPower` dédié pour Espace, ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-18 — Session 15 (suite) : fix « Alt coincé » — preventDefault + reset au blur

**Fait** : `keyboard.ts` — `e.preventDefault()` au keydown des touches mappées (Alt ne donne plus le focus à la barre de menu du navigateur, son `keyup` arrive donc bien) + `resetInputs()` branché sur le `blur` de `window` (toute intention dont le keyup n'a pas été reçu repasse à 0). `AltLeft` reste sur `stopAllRotation` (aucune touche de remplacement choisie). ARCHITECTURE.md §10 synchronisé (règle 8) : extrait de code + 4e règle « aucune touche ne reste coincée ». Vérifié : `tsc --noEmit` sans erreur hors démo/layout (préexistantes).

**Appris / incidents** : un appui bref sur Alt faisait perdre son `keyup` à la page (focus pris par le menu du navigateur) → `state.input.stopAllRotation` bloqué à 1 → frein de rotation permanent dans newton.ts, symptôme « on ne peut plus tourner ». Le `blur` de la fenêtre est le filet de sécurité général : perte de focus = reset de toutes les intentions. Signalé sans corriger (non demandé) : les 4 derniers commentaires AZERTY du KEYMAP (Numpad8/Numpad5/ArrowRight/NumpadEnter) sont décalés par rapport aux actions.

**Prochaine étape** : commit + push par Thierry (remap session 15 + fix Alt + docs + journal). Test visuel : appui bref sur Alt → la rotation repart bien au relâchement ; Alt+Tab ne bloque plus aucune touche. Ensuite au choix : `stopPower` dédié pour Espace, ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-18 — Session 15 (suite 2) : incident de collaboration sur le KEYMAP — le mapping de Thierry est intact ; seul le fix Alt (demandé explicitement) diffère de HEAD

**Fait** : `keyboard.ts` — le KEYMAP du working tree est celui édité par Thierry (non commité) : `Numpad8=yawLeft`, `Numpad5=yawRight`, `Numpad4=rollRight`, `Numpad6=rollLeft`, `ArrowRight=pitchUp`, `NumpadEnter=pitchDown`. L'agent n'y a plus aucun diff : son édition fautive du bloc rotations (faite sans « applique » explicite sur le mapping) a été écrasée par l'édition parallèle de Thierry. Seul changement de l'agent dans ce fichier, demandé explicitement : le fix Alt (`preventDefault` au keydown + `resetInputs` au `blur`). ARCHITECTURE.md §10 inchangé (extrait KeyW/Space/Numpad4 toujours correct). Vérifié : `tsc --noEmit` sans erreur hors démo/layout.

**Appris / incidents** : incident de collaboration — l'agent a réécrit le KEYMAP sans autorisation explicite sur ce mapping, sur une mauvaise interprétation de « 8 ne doit pas faire arrowRight » ; le fichier étant édité en parallèle par Thierry, les éditions se sont écrasées. Règles retenues : (1) l'agent ne touche JAMAIS au KEYMAP sans « applique » explicite ; (2) avant toute édition, `git diff` pour voir qui a modifié le fichier entre-temps ; (3) la confusion initiale venait des commentaires décalés du commit `137a61f` (ligne `ArrowRight` commentée « 8, numpad ») — à réaligner un jour, sur demande uniquement. Rappel : NumLock OFF = le pavé émet des flèches (ex. 6 → `ArrowRight`).

**Prochaine étape** : commit + push par Thierry (son nouveau mapping + fix Alt + docs + journal). Test visuel sur `/play`, NumLock ON. Ensuite au choix : `stopPower` dédié pour Espace, ou prochain bloc (HUD, props…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-19 — Session 16 : freins dédiés et plus doux (Espace / Alt)

**Fait** : `ShipSheet` gagne `stopAllBrakePower` (8 u/s²) et `stopAllSpinBrakePower` (1 rad/s² — remplace `spinBrakePower`), noms alignés sur les intentions `stopAllTranslation`/`stopAllRotation` (proposition Thierry) ; `newton.ts` : le frein Espace lit `ship.stopAllBrakePower`, le frein Alt lit `ship.stopAllSpinBrakePower` (la rétrofusée S garde `brakePower`, inchangée) ; valeurs posées dans `PlayerShip.spawnPlayer()`. Vérifié : `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk recompilé servi contient `ship.stopAllBrakePower * dt` + `ship.stopAllSpinBrakePower * dt` et plus aucun `spinBrakePower` ; playtest Thierry OK (« ça marche » — arrêts doux ressentis en jeu). Non commité : 3 fichiers modifiés, Thierry committera.

**Appris / incidents** : rien de cassé. Le serveur dev orphelin (port 3000) recompile bien tout seul — les chunks servis se lisent dans `.next/dev/static/chunks/` (pas `.next/static/`). Règle 8 : aucun doc racine ne citait `spinBrakePower` hors entrées historiques du JOURNAL — rien à corriger côté docs.

**Prochaine étape** : commit + push par Thierry. Ensuite au choix : prochain bloc (HUD carte des touches, props/collisions pour l'acte 0…) ou autre.

**Règle du projet** : une session = une victoire.

---

## 2026-11-19 — Session 16 (suite) : freinage par axe avec lock — RETENU pour ce soir, PAS appliqué

**Fait** : aucun fichier de code modifié. Mécanisme de jouabilité retenu à la demande de Thierry (plan détaillé en chat) : par axe (3 translations locales + 3 rotations), si la poussée demandée est **opposée à la vitesse courante** de l'axe, elle décélère jusqu'à 0 et s'y arrête (jamais de changement de signe) tant que la touche est maintenue ; **relâcher + réappuyer** pour repartir dans l'autre sens ; depuis l'arrêt, un seul appui part directement. Double-clic pour désactiver le mécanisme = second temps, non implémenté. Implémentation prévue (3 fichiers, 2 sous-pas) : `brakeLock: Vec3` + `spinBrakeLock: Vec3` dans `ShipSheet`, init à `{0,0,0}` dans `PlayerShip.spawnPlayer()`, logique dans `newton.ts` — poussée × vitesse < 0 → lock = 1, reset quand les 2 touches de l'axe sont relâchées, clamp de la vitesse à 0 tant que lock actif (pas besoin de détecter le keydown : à vitesse 0 il n'y a pas de sens opposé). Sous-pas A = translation, sous-pas B = rotation. `keyboard.ts` / `state.ts` / `intents.ts` inchangés. Point doc (règle 8) : la partie rotation touche VISION.md « assistance de vol = translation seule, jamais la rotation » — décision Thierry : sa demande explicite prime, VISION.md + ARCHITECTURE.md §newton à mettre à jour à l'application.

**Appris / incidents** : rien de cassé. Rappel : 4 fichiers non commités (freins doux session 16 + ce journal) — Thierry committe et pushe avant ce soir.

**Prochaine étape** : ce soir — commit + push, puis appliquer le freinage par axe sur « applique » (sous-pas A translation → vérif `tsc` / `GET /play` 200 / chunk / playtest → sous-pas B rotation → même vérif), maj des docs, commit + push.

**Règle du projet** : une session = une victoire.

---

## 2026-11-19 — Session 16 (suite 2) : convention de repères gravée dans le code + lock anti-inversion sur les 6 axes (jouable)

**Fait** : renommages de lisibilité dans `newton.ts` (`shipThrust*` → `shipLocalThrust*`, `forward/right/up X/Y/Z` → `worldForward/worldRight/worldUp X/Y/Z`, `rx/ry/rz` → `worldShipRotationX/Y/Z`) + commentaire FRAME CONVENTION en en-tête (sans « Local » = monde, avec « Local » = vaisseau) + commentaires Step 1-4 au-dessus des blocs. Lock anti-inversion appliqué sur les 6 axes (`lockInverseSpeedAxisX/Y/Z` + `lockInverseSpinAxisX/Y/Z` dans `ShipSheet`, init 0 dans `PlayerShip`) : `shipLocalVelocityX/Y/Z` calculé en Step 3.5 (velocity projetée sur les axes du vaisseau), détection `poussée × vitesse < 0` → lock = 1, clamp à 0 tant que la touche est maintenue, reset quand les 2 touches de l'axe sont relâchées. VISION.md + ARCHITECTURE.md synchronisés (règle 8, ajout daté du 19 nov. 2026). Vérifié : `tsc --noEmit` propre hors démo, `GET /play` → 200. Playtest Thierry : **ça marche** (arrêt à 0 maintenu ; relâcher + réappuyer pour repartir dans l'autre sens).

**Appris / incidents** : la confusion sur les repères venait d'une convention implicite — désormais écrite dans le code (les noms disent le frame). Le lock, d'abord jugé trop complexe, a été compris une fois nommé et découpé en étapes lisibles. **Idée notée pour plus tard (pas pour ce soir, décision Thierry)** : le lock fait un peu « magique » — l'arrêt à 0 est un clamp instantané. Il faudrait que la décélération jusqu'à 0 (ou l'accélération jusqu'à 0) se fasse **progressivement**, le moteur devenant de moins en moins puissant près de 0 en respectant les capacités du vaisseau (ex. poussée réduite quand |vitesse| < seuil) — mais ça complique, à discuter avant d'implémenter.

**Prochaine étape** : commit + push par Thierry (5 fichiers code + VISION.md + ARCHITECTURE.md + ce journal). Ensuite au choix : affiner le lock vers une décélération progressive (idée ci-dessus), HUD carte des touches, props/collisions pour l'acte 0.

**Règle du projet** : une session = une victoire.

---

## 2026-11-20 — Session 17 : nommage parlant des booléens de détection du lock anti-inversion

**Fait** : `newton.ts` — le calcul `poussée × vitesse < 0` est désormais porté par 6 booléens nommés : `flagOppositeForceDetectedX/Y/Z` (translation) et `flagOppositeRotationDetectedX/Y/Z` (rotation) ; les 6 lignes de lock les utilisent (`if (ship.lockInverseSpeedAxisX === 0 && flagOppositeForceDetectedX) …`). Aucun comportement changé. Vérifié : `tsc --noEmit` propre hors démo Terre2065 (préexistant).

**Appris / incidents** : la lisibilité venait du calcul nu (`a * b < 0`) restait opaque — un nom de flag qui dit ce qui est détecté règle le problème. Noms choisis par Thierry après plusieurs propositions (évité : 9 variables renommées en `shipWorld*`, refactor en 3 vecteurs, `flagOppositeForceDetected` seul — refusés).

**Prochaine étape** : commit + push par Thierry. Ensuite au choix : verrous en `boolean` (`true/false` au lieu de `1/0`), affiner le lock vers une décélération progressive, HUD carte des touches.

**Règle du projet** : une session = une victoire.

---

## 2026-11-20 — Session 17 (suite) : restructuration lisible du lock translation (clamp AVANT Step 4)

**Fait** : `newton.ts` — les 3 blocs de clamp des axes verrouillés passent AVANT Step 4 et réutilisent `shipLocalVelocityX/Y/Z` (Step 3.5) au lieu de recalculer une projection `v` ; nouveau `appliedThrustX/Y/Z` (0 si axe verrouillé) utilisé par Step 4. Fini le « ajouter puis retirer » : à la lecture, « axe verrouillé → vitesse à 0 → poussée seulement sur les axes libres ». Comportement identique frame par frame (clamp avalait de toute façon toute la composante, poussée comprise). Vérifié : `tsc --noEmit` propre hors démo.

**Appris / incidents** : le code fonctionnait mais était illisible à l'œil (apply-then-remove) — Thierry a eu raison de pousser ; l'ordre clamp-first + poussée effective est à la fois plus clair et plus économe.

**Prochaine étape** : commit + push par Thierry (newton.ts + ce journal). Ensuite au choix : même restructuration côté rotation (les 3 lignes spin sont déjà claires), verrous en `boolean`, lock progressif, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-20 — Session 17 (suite 2) : lock translation en décélération progressive (demande explicite Thierry)

**Fait** : `newton.ts` — le clamp instantané des axes verrouillés (translation) est remplacé par un freinage progressif : `dv = -sign(shipLocalVelocity) * min(|shipLocalVelocity|, brakePower*dt)`, réinjecté le long de l'axe du vaisseau → l'axe décélère jusqu'à 0 sans jamais s'inverser tant que la touche est maintenue. `appliedThrustX/Y/Z` (0 si verrouillé) conservé : pas de poussée contre le frein. Rotation : clamp à 0 conservé (inchangé). `ARCHITECTURE.md` (2 passages) + `VISION.md` synchronisés (règle 8, ajouts datés du 20 nov. 2026). Vérifié : `tsc --noEmit` propre hors démo.

**Appris / incidents** : l'idée « décélération progressive au lieu du clamp magique » était notée « pour plus tard » depuis le 19 nov. — Thierry l'a demandée explicitement. Côté lecture : `dv` nommé + commentaire = le frein se comprend sans refaire le calcul.

**Prochaine étape** : commit + push par Thierry (newton.ts + ARCHITECTURE.md + VISION.md + ce journal), playtest sur /play (freinage doux ressenti). Ensuite au choix : même traitement progressif côté rotation, verrous en `boolean`, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-20 — Session 17 (suite 3) : modif demandée pour demain — débrayage automatique du lock à l'arrêt

**À faire (demande Thierry, 20 nov. 2026)** : actuellement, quand on pousse à contre-courant, l'axe freine jusqu'à 0 puis **reste bloqué** : il faut relâcher + réappuyer pour repartir dans l'autre sens. Comportement voulu : le lock se **débraye tout seul dès que la vitesse de l'axe atteint 0** — comme ça, une touche maintenue (appuyée « avant » l'arrêt) relance directement dans le nouveau sens, sans re-appui. Implémentation pressentie : **facile, ~2 lignes par axe** dans `newton.ts` — dans le bloc de freinage, si la vitesse restante est 0 → `lockInverseSpeedAxisX = 0` (idem Y/Z ; à décider pour la rotation). L'anti-inversion reste garanti : on ne passe jamais sous 0 tant que le lock est actif.

**Prochaine étape** : commit + push par Thierry (session 17 complète). Demain : implémenter le débrayage auto, `tsc --noEmit`, playtest sur `/play`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 : lock anti-inversion à 3 états (double-clic = débrayage à tout moment)

**Fait** : `newton.ts` — le lock des 6 axes passe à 3 états (0 armé / 1 verrouillé / 2 déverrouillé) : relâcher les 2 touches d'un axe verrouillé passe le lock à 2, le réappui applique alors la poussée pleine et inverse librement à n'importe quel moment (plus de re-lock, car l'enclenchement exige lock === 0) ; réarmement 2 → 0 dès qu'une poussée pressée ne s'oppose plus à la vitesse (changement de signe). Pas de débrayage auto à 0 pour une touche maintenue (demande du 20 nov. abandonnée au profit des scénarios 1+2 de Thierry : touche maintenue = freinage jusqu'à 0 et on y reste). `sheets.ts` : commentaires 0/1/2. VISION.md:10 + ARCHITECTURE.md:587/1120 synchronisés (règle 8, daté 21 nov. 2026). Vérifié : `tsc --noEmit` propre hors démo/layout ; `GET /play` → 200 ; chunk dev servi contient `lockInverseSpeedAxisZ === 1) … = 2` et les lignes de réarmement (translation + rotation).

**Appris / incidents** : rien de cassé. Leçon de pédagogie : la ligne `flagOpposite = thrust * speed < 0` est un NIVEAU réévalué chaque frame, pas un front — c'est pourquoi le réappui re-verrouillait avec un lock à 2 états, et pourquoi il faut le 3ᵉ état (mémoire « déjà verrouillé pendant ce contre-courant »).

**Prochaine étape** : playtest sur `/play` par Thierry (scénario 1 : S maintenu → arrêt à 0 maintenu ; scénario 2 : double-clic sur S → inversion immédiate ; puis Z long → re-verrouillage jusqu'à 0), puis commit + push (newton.ts + sheets.ts + VISION.md + ARCHITECTURE.md + ce journal).

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite) : commentaires français de newton.ts traduits en anglais (tous justes)

**Fait** : `newton.ts` — tous les commentaires français relus et traduits en anglais (règle 5) : `cosinus/sinus` → `cos/sin`, `roulis/lacet/tangage` → `roll/yaw/pitch`, et les 3 commentaires du lock à 3 états (enclenchement, relâchement → 2, réarmement 2 → 0). Deux petites précisions de formulation au passage : l'enclenchement « verrouille l'axe » (pas la décélération) et le réarmement couvre aussi le cas vitesse = 0. Aucun code touché. Vérifié : plus aucun mot français dans newton.ts, `tsc --noEmit` propre hors démo.

**Appris / incidents** : rien de cassé. Tes commentaires étaient tous justes — la traduction n'a changé que la formulation, pas le sens.

**Prochaine étape** : playtest des scénarios 1+2 sur `/play`, puis commit + push par Thierry (newton.ts + sheets.ts + VISION.md + ARCHITECTURE.md + ce journal).

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 2) : `appliedRotationThrust` — la section rotation devient symétrique de la translation

**Fait** : `newton.ts` — ajout du calcul manquant côté rotation (demande Thierry) : `spinDemandX/Y/Z` (demande brute par axe), `appliedRotationThrustX/Y/Z = lock===1 ? 0 : spinDemand` (nom choisi par Thierry), clamp des axes verrouillés déplacé AVANT l'intégration (ordre « frein d'abord, poussée effective ensuite », comme en translation). Comportement inchangé, prouvé par script : 105 cas (vitesse × demande × lock 0/1/2), écart max old vs new = 0. Vérifié : `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `appliedRotationThrustX`. Le frein de rotation reste un clamp instantané (décision du 20 nov.) — le rendre progressif reste une proposition ouverte, non demandée.

**Appris / incidents** : rien de cassé. Leçon : déplacer le clamp avant l'intégration ne change rien (le clamp avalait de toute façon la composante) — la symétrie de lecture est gratuite.

**Prochaine étape** : playtest sur `/play` (rien ne doit avoir changé en jeu), puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 3) : renommage spinDemand → rotationDemand (demande Thierry)

**Fait** : `newton.ts` — `spinDemandX/Y/Z` renommé en `rotationDemandX/Y/Z` (13 occurrences, replace_all), commentaire compris. Pur renommage, zéro changement de comportement. Vérifié : plus aucun `spinDemand` dans `src/`, `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `rotationDemandX`.

**Appris / incidents** : rien de cassé.

**Prochaine étape** : commit + push par Thierry (tout le chantier session 18 : newton.ts, sheets.ts, VISION.md, ARCHITECTURE.md, JOURNAL.md), playtest des scénarios 1+2.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 4) : frein du lock en rotation rendu progressif (demande Thierry)

**Fait** : `newton.ts` — le clamp instantané des axes de spin verrouillés est remplacé par un freinage progressif `dw = -sign(w) * min(|w|, turnPower*dt)` sur chacun des 3 axes (même pattern que le `dv` de translation ; `turnPower` comme puissance de freinage du spin, aucun nouveau champ). `appliedRotationThrust` reste à 0 tant que lock = 1. VISION.md:10 + ARCHITECTURE.md:587/1120 synchronisés (règle 8, 21 nov. 2026). Vérifié : script de simulation — lock=1 depuis le spin max (1.5 rad/s) : atteint exactement 0 en 30 frames (0,5 s), jamais négatif (pas d'inversion tant que la touche est maintenue) ; lock=2 : le spin franchit 0 (inversion libre). `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi conforme.

**Appris / incidents** : rien de cassé. Le clamp instantané en rotation (décision du 20 nov.) est donc remplacée le jour même par le freinage progressif — décision Thierry du 21 nov.

**Prochaine étape** : playtest sur `/play` (rotation inversée = décélération douce jusqu'à 0, arrêt maintenu ; double-clic = re-spin libre), puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 5) : renommage lockInverseSpinAxis → lockInverseRotationAxis (demande Thierry)

**Fait** : `lockInverseSpinAxisX/Y/Z` renommé en `lockInverseRotationAxisX/Y/Z` partout (23 occurrences : newton.ts ×15, PlayerShip.ts ×3, sheets.ts ×3, ARCHITECTURE.md ×2). Commentaire de sheets.ts corrigé au passage (règle 8) : « clamped at 0 » → « braked progressively to 0 » depuis le suite 4. Pur renommage. Vérifié : plus aucun `lockInverseSpin` dans src/ ni les docs, `tsc --noEmit` propre hors démo, `GET /play` → 200, chunk servi contient `lockInverseRotationAxisX`.

**Appris / incidents** : rien de cassé. Le typage strict a listé toutes les occurrences à la compilation — le renommage est resté sûr.

**Prochaine étape** : commit + push par Thierry (chantier session 18 complet), playtest des scénarios 1+2 sur `/play`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 6) : vaisseau « shift-dart » importé (modèle Mistral de tempVaisseaux/) + plumes RCS selon la poussée

**Fait** : import des 2 fichiers de `tempVaisseaux/` (commentaires FR→EN, règle 5) : `models/ships/shared/ThrusterKit.tsx` (kit partagé : `ShipCommands` + canaux `strafe`/`lift` ajoutés, `<Thruster/>` plume de gaz, `<ShipEnv/>`) et `models/ships/ShiftDart.tsx` (coque, composant `Ship`→`ShiftDart`, table RCS complétée de 6 tuyères strafe/lift). Câblage : `Entities.tsx` — `modelRegistry` gagne `"shift-dart"`, tous les modèles reçoivent `ctlRef`, `ShipMirror` remplit `ctl.current` depuis `ship.intent` chaque frame (thrust/trans/strafe/lift/pitch/yaw/roll) ; `PlayerShip` → `model: "shift-dart"` ; `Scene.tsx` monte `<ShipEnv />`. ARCHITECTURE.md règle 3 complétée (sous-bullet daté 21 nov.). Vérifié : `tsc --noEmit` propre hors démo/layout/tempVaisseaux ; `GET /play` → 200 ; chunk servi contient `ShiftDart` + `strafe-L`. Effet attendu en jeu : pousser dans une direction → tuyères concernées crachent du gaz dans la direction opposée (plume proportionnelle à l'intensité).

**Appris / incidents** : `tempVaisseaux/` fait échouer `tsc --noEmit` (module `./shared/ThrusterKit` introuvable depuis la racine) — dossier temporaire à supprimer une fois l'import validé (décision Thierry). Le crayon `FalconMk2` reste dans la bibliothèque, toujours sélectionnable via `model: "falcon-mk2"`.

**Prochaine étape** : playtest sur `/play` (Z → flamme du moteur principal à l'arrière ; S → tuyères de frein avant ; Q/D et Maj/Ctrl → tuyères strafe/lift latérales/verticales ; rotations → paires RCS symétriques ; signe du roulis à valider) ; supprimer `tempVaisseaux/` si OK ; commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 7) : renommage FalconMk2 → ShiftSimple (demande Thierry)

**Fait** : `models/ships/FalconMk2.tsx` → `models/ships/ShiftSimple.tsx` (git mv), composant `FalconMk2` → `ShiftSimple`, clé de registre `"falcon-mk2"` → `"shift-simple"` dans `Entities.tsx`, et toutes les références d'ARCHITECTURE.md (arbre, exemples JSON, prose) mises à jour (règle 8). Aucun vaisseau n'utilisait plus la clé (le joueur est en `"shift-dart"`). Vérifié : plus aucun « falcon » dans src/ ni les docs (hors historique JOURNAL), `tsc --noEmit` propre hors démo/tempVaisseaux, `GET /play` → 200, chunk servi contient `shift-simple`.

**Appris / incidents** : rien de cassé.

**Prochaine étape** : commit + push par Thierry (dont le renommage git mv), playtest des plumes RCS sur `/play`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 8) : la plume de gaz suit la poussée EFFECTIVE (s'éteint à l'arrêt d'un axe verrouillé)

**Fait** : bug signalé par Thierry — après inversion d'un axe verrouillé, le gaz continuait d'être éjecté même vaisseau immobilisé (le ctlRef était rempli depuis l'intent brut). Fix : `newton.ts` écrit chaque frame `ship.visualThrust` (-1..1/axe, frein du lock inclus : plein gaz tant que l'axe bouge, **0 à l'arrêt**) et `ship.visualRotation` (idem en rotation) ; `ShipMirror` remplit le `ctlRef` depuis ces valeurs effectives au lieu de `ship.intent`. Nouveaux champs `visualThrust`/`visualRotation: Vec3` dans `ShipSheet` + init dans `PlayerShip`. ARCHITECTURE.md (sous-bullet maquettes animées) corrigé (règle 8). Vérifié : `tsc --noEmit` propre hors démo/tempVaisseaux, `GET /play` → 200, chunk contient `visualThrust`. Comportement : S maintenu contre la vitesse → plumes de frein tant que ça décélère, **plus de gaz à 0** ; double-clic → lock=2 → la demande repasse → plume dans le nouveau sens.

**Appris / incidents** : rien de cassé. Le choix « plume = intent même pendant le lock » (acté ce matin) est révisé par Thierry l'après-midi : la plume reflète désormais la poussée réellement appliquée.

**Prochaine étape** : playtest sur `/play` (vérifier que le gaz s'éteint bien à l'immobilisation sur les 6 axes), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 9) : incident de collaboration — application sans « applique » explicite

**Fait** : l'agent a appliqué la correction « plume = poussée effective » (suite 8) sur simple signalement du bug, sans « applique » explicite. **Décision Thierry : trop tard, on laisse le changement tel quel** (pas de revert). Aucun fichier modifié suite à l'incident.

**Appris / incidents** : règle réaffirmée — l'agent n'écrit un fichier que sur « applique » explicite ; un bug signalé = on propose le code en chat, on attend le mot magique. Le working tree contient tout le chantier du jour non commité : Thierry relit (`git diff`), garde ou revert, puis commit + push.

**Prochaine étape** : Thierry relit le chantier session 18, playtest des plumes sur `/play`, commit + push.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 10) : `scene.environmentIntensity = 0.35` — l'env du ShipEnv éblouissait vaisseau et planète

**Fait** : 1 ligne ajoutée dans `ShipEnv` (`models/ships/shared/ThrusterKit.tsx`) après `scene.environment = rt.texture` : `scene.environmentIntensity = 0.35` — tamise les reflets d'environnement pour toute la scène (la coque blanche du ShiftDart passait au blanc pur, la planète aussi). Appliqué sur « applique » explicite de Thierry. Vérifié : `tsc --noEmit` propre hors démo/tempVaisseaux, `GET /play` → 200.

**Appris / incidents** : `scene.environment` s'applique à TOUS les meshStandardMaterial (vaisseau + planète) — d'où la double cause du blanc brûlé. `environmentIntensity` (three ≥ r155) est le réglage global le plus propre.

**Prochaine étape** : playtest visuel sur `/play` (vaisseau moins blanc, planète ok), ajuster 0.35 si besoin, commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 11) : signe visuel du lacet inversé (numpad 4 ↔ 6)

**Fait** : `Entities.tsx`, 1 ligne (sur « applique » explicite) : `ctl.yaw = -ship.visualRotation.y` — la table RCS du kit avait le lacet en miroir par rapport à notre convention ; touche 4 et 6 échangent leurs tuyères. La physique est inchangée (seul le canal visuel est inversé, frein de lock compris). Vérifié : `tsc` propre hors démo/tempVaisseaux, `GET /play` → 200, chunk servi contient `ctl.yaw = -ship.visualRotation.y`.

**Appris / incidents** : rien de cassé. À vérifier en jeu : 4 → nez à gauche + gaz des tuyères miroir ; idem pour 5/8 (tangage), Entrée (roulis), Q/D, Maj/Ctrl — si un autre axe est inversé, même fix d'une ligne au miroir.

**Prochaine étape** : playtest des 6 axes sur `/play`, commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 12) : strafe X — 2 tuyères par flanc (avant + arrière) au lieu d'une seule

**Fait** : `ShiftDart.tsx`, table RCS (sur « applique » explicite) : `strafe-L`/`strafe-R` remplacées par 4 tuyères `strafe-L-F`, `strafe-L-R`, `strafe-R-F`, `strafe-R-R` (z = -0.65 et 1.75, coiffes avant/arrière des réservoirs extérieurs, symétriques autour du centre de masse). Raison physique : une seule tuyère par flanc créait un couple de lacet en strafe ; la paire avant+arrière annule le couple → translation latérale pure. Vérifié : `tsc` propre hors démo/tempVaisseaux, `GET /play` → 200, chunk contient `strafe-L-F`/`strafe-R-R`. Note : le lift (4 tuyères toutes à z = 0.6) a le même défaut potentiel — à traiter pareil si demandé.

**Appris / incidents** : rien de cassé.

**Prochaine étape** : playtest Q/D sur `/play` (4 plumes, pas de lacet parasite), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 13) : vraie tuyère 3D (cloche) sur chaque RCS + repositionnement des strafe (sur « applique »)

**Fait** : (1) `ThrusterKit.tsx` `<Thruster/>` — ajout d'une **cloche de tuyère 3D** (`cylinderGeometry [0.05, 0.078, 0.08]`, métal sombre) autour du trou, axe local +Y = direction du jet ; la plume démarre à la sortie de la cloche (`y 0.08` au lieu de `0.012`). Le kit étant partagé, tous les vaisseaux gagnent la tuyère 3D. (2) `ShiftDart.tsx` — tuyères strafe replacées sur le **flanc cylindrique** des réservoirs (x = ±1.62, coque perpendiculaire au jet), z = 0.0 et 1.1 (symétriques, pas de couple). Vérifié : `tsc` propre hors démo/tempVaisseaux, `GET /play` → 200, chunk conforme.

**Appris / incidents** : rien de cassé. Leçon : poser une tuyère là où la coque est perpendiculaire au jet, sinon la plaque flotte / le jet semble sortir de biais.

**Prochaine étape** : playtest visuel sur `/play` (cloches visibles, plumes centrées, Q/D → 2 plumes par flanc), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 14) : lift Y en 2×4 (8 tuyères) comme le strafe (sur « applique »)

**Fait** : `ShiftDart.tsx` — les 4 tuyères lift (toutes à z=0.6) remplacées par **8** : `lift-{L,R}-{B,T}-{F,R}` (bas/haut × gauche/droite × avant z=0.0 / arrière z=1.1) → 4 en bas (gaz vers le bas quand on monte) + 4 en haut (gaz vers le haut quand on descend), symétriques en x et z → translation verticale pure, sans couple de tangage/roulis. Vérifié : `tsc` propre hors démo/tempVaisseaux, `GET /play` → 200, les 8 ids `lift-*` présents dans le chunk servi.

**Appris / incidents** : rien de cassé. La table RCS fait maintenant 16 tuyères d'origine + 4 strafe + 8 lift = 28 RCS.

**Prochaine étape** : playtest Maj/Ctrl sur `/play` (4 plumes en même temps, vaisseau qui monte/descend sans tourner), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 15) : repositionnement des tuyères lift (sur « applique »)

**Fait** : `ShiftDart.tsx` — les 8 tuyères lift remises à plat sur la coque : rangée avant z=0.1 (les anciennes z=0.6 déplacées à l'avant), rangée arrière z=1.0 (symétrique autour du centre z≈0.55) ; dessus y=0.23 / dessous y=-0.47 (collés au sommet/fond des réservoirs, miroirs par rapport au centre) ; x=±0.54 inchangé. Vérifié : `tsc` propre, `GET /play` → 200, chunk contient `lift-L-B-F", pos: [-0.54, -0.47, 0.1]`.

**Appris / incidents** : rien de cassé. Règle visuelle retenue : poser chaque tuyère là où la coque est perpendiculaire au jet, et miroir haut/bas par rapport au centre du vaisseau.

**Prochaine étape** : playtest Maj/Ctrl sur `/play` (tuyères bien sur la coque, 4 plumes simultanées), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 16) : rangées strafe/lift centrées sur l'axe du vaisseau (z=0) — sur « applique »

**Fait** : `ShiftDart.tsx` — seules les valeurs de z changent : strafe z 0.0/1.1 → **-0.4/+0.4**, lift z 0.1/1.0 → **-0.45/+0.45** (les deux paires de rangées sont maintenant symétriques autour de l'axe du vaisseau z=0, et non plus décalées vers l'arrière à z≈0.55). Commentaires mis à jour. Vérifié : `tsc` propre, `GET /play` → 200, source et chunk conformes (`[-1.62,-0.18,-0.4]`, `[-0.54,-0.47,-0.45]`).

**Appris / incidents** : rien de cassé. Règle visuelle : une paire avant/arrière de tuyères doit être symétrique par rapport à l'axe longitudinal du vaisseau (z=0), pas par rapport au réservoir.

**Prochaine étape** : playtest visuel + Q/D/Maj/Ctrl sur `/play`, commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 17) : incident — mauvais RCS déplacés, revert partiel (demande explicite Thierry)

**Fait** : l'agent avait centré en z les deux familles (strafe ET lift) ; Thierry visait seulement les RCS de l'axe Y (lift 2×4). **Revert** des strafe à z = 0.0/1.1 (comme avant), les lift restent centrés à z = -0.45/+0.45. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes dans la source.

**Appris / incidents** : quand Thierry dit « celles à l'avant/à l'arrière », préciser DE QUEL GROUPE de tuyères il parle avant d'éditer — ou mieux, il désigne, l'agent ne devine pas. Leçon retenue : scope = le groupe nommé (ici l'axe Y), pas « toutes les paires front/rear ».

**Prochaine étape** : playtest visuel sur `/play` (lift centrés, strafe comme avant), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 18) : lift recentrés à z = ±0.4 (ne dépassent plus la coque en -Z) — sur « applique »

**Fait** : `ShiftDart.tsx` — les 8 tuyères lift passent de z = ±0.45 à **z = ±0.4** : toujours symétriques autour de l'axe du vaisseau (z = 0), mais la cloche (rayon 0.08) ne dépasse plus du cylindre des réservoirs (qui commence à z = -0.5) en -Z. Strafe inchangés (z = 0.0/1.1, revert suite 17). Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : rien de cassé. Marge de sécurité notée : une tuyère posée à z doit avoir |z| ≤ (début du cylindre + rayon de la cloche) pour ne pas dépasser de la coque.

**Prochaine étape** : playtest Maj/Ctrl sur `/play` (tuyères centrées, plus rien qui dépasse en -Z), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 19) : lift recentrés sur l'axe des réservoirs internes (z = 0.2 / 1.0) — sur « applique »

**Fait** : `ShiftDart.tsx` — les 8 tuyères lift passent de z = ±0.4 à **z = 0.2 (avant) / 1.0 (arrière)**. Motif : les lift sont posées sur les réservoirs internes (`Tank`, centre z = 0.6, corps z = -0.39..1.59), pas sur le fuselage (centre z = -0.3) ; à z = ±0.4 la paire était décalée de 0.6 vers l'avant et la rangée avant tombait sur la base du cône. Pair centrée : (0.2+1.0)/2 = 0.6 = axe du réservoir, les deux rangées sur la partie droite du cylindre, rien ne dépasse. Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : « centré sur l'axe du vaisseau » se lit visuellement sur la pièce qui porte la tuyère (réservoir, pas fuselage octaédrique) — repère utile : les strafe sur réservoirs externes (centre z = 0.55) sont à z = 0.0/1.1.

**Prochaine étape** : playtest visuel Maj/Ctrl sur `/play` (4 plumes dessus/dessous centrées sur les réservoirs), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 20) : lift encore reculés vers l'arrière (z = 0.5 / 1.3) — sur « applique »

**Fait** : `ShiftDart.tsx` — les 8 tuyères lift passent de z = 0.2/1.0 à **z = 0.5 (avant) / 1.3 (arrière)**, décalage +0.3 vers l'arrière (+Z) demandé visuellement par Thierry. Paire toujours symétrique (centre 0.9, aucun couple de tangage), les deux rangées restent sur le corps droit du réservoir interne (z -0.39..1.59 ; rangée arrière à 0.21 de la limite sûre 1.51 avant le cône arrière). Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : rien de cassé. Limite notée : recul max propre des lift = z 0.7 / 1.5 (cloche de rayon 0.08 contre le cône arrière à 1.59).

**Prochaine étape** : playtest visuel Maj/Ctrl sur `/play` (plumes bien vers l'arrière des réservoirs), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 21) : lift placés ENTRE les anneaux orange et noir des réservoirs (z = 0.3 / 0.9) — sur « applique »

**Fait** : `ShiftDart.tsx` — les 8 tuyères lift passent de z = 0.5/1.3 à **z = 0.3 (avant) / 0.9 (arrière)**, pour être entre les deux anneaux du réservoir interne : anneau orange (ACCENT, local z -0.6) = monde z 0.06 ± 0.072 → finit à z ≈ 0.13 ; anneau noir (DARKMETAL, local z +0.6) = monde z 1.14 ± 0.04 → commence à z ≈ 1.10. Zone sûre avec la cloche (0.08) : 0.21..1.02 ; 0.3/0.9 sont dedans avec marge ≥ 0.17. Centre de paire = 0.6 = axe du réservoir : aucun couple de tangage. Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : rien de cassé. Les anneaux du `Tank` sont le repère visuel de placement des tuyères sur les réservoirs internes (zone peinte entre orange et noir).

**Prochaine étape** : playtest visuel Maj/Ctrl sur `/play` (4 plumes entre les deux anneaux sur chaque réservoir), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 22) : lift affinés — avant z = 0.4 (léger recul), arrière z = 1.0 (au plus près de l'anneau noir) — sur « applique au mieux »

**Fait** : `ShiftDart.tsx` — les 8 tuyères lift passent de z = 0.3/0.9 à **z = 0.4 (avant, très légèrement reculé) / 1.0 (arrière, reculé au max : bord de cloche à 1.08, anneau noir à 1.10)**. Toujours entre les deux anneaux du réservoir interne. Centre de paire = 0.7 (léger désaxage vs axe réservoir 0.6 → couple de tangage négligeable en lift). Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : rien de cassé. Placement lift final visé : entre anneau orange (z 0.13) et anneau noir (z 1.10), arrière à 1.0.

**Prochaine étape** : playtest visuel Maj/Ctrl sur `/play` (plumes bien entre les anneaux, arrière au ras du noir), commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 23) : lift arrière au dernier cran (z = 1.02) — placement FINAL — sur « applique »

**Fait** : `ShiftDart.tsx` — les 4 tuyères `lift-*-R` passent de z = 1.0 à **z = 1.02** (dernier cran : bord de plaque à 1.10 = départ de l'anneau noir, safe max 1.0195). Avant inchangé à z = 0.4. Placement lift final : **avant z = 0.4, arrière z = 1.02**, entre les anneaux orange (0.13) et noir (1.10) des réservoirs internes. Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : rien de cassé. Placement acté par Thierry : « c'est bon ».

**Prochaine étape** : commit + push par Thierry de tout le chantier session 18 (ShiftDart, ThrusterKit, newton, Entities, JOURNAL…).

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 24) : lift arrière z = 1.05 (mord l'anneau noir) — sur « applique »

**Fait** : `ShiftDart.tsx` — les 4 tuyères `lift-*-R` passent de z = 1.02 à **z = 1.05** : la plaque (rayon 0.08, span 0.97..1.13) chevauche maintenant l'anneau noir (z 1.10..1.18) de 0.03, visible à l'écran (Thierry : « actuellement ça ne mord pas » à 1.02). Avant inchangé à z = 0.4. Commentaire corrigé. Vérifié : `tsc` propre, `GET /play` → 200, coordonnées conformes.

**Appris / incidents** : rien de cassé. À z = 1.02 le bord de plaque (1.10) arrive pile au départ de l'anneau sans chevauchement visible.

**Prochaine étape** : playtest visuel Maj/Ctrl sur `/play`, puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 18 (suite 25) : CLÔTURE — placement des lift acté (avant z = 0.4, arrière z = 1.05, mord l'anneau noir) — demandé par Thierry

**Fait** : placement des 8 tuyères lift finalisé au fil des suites 19-24 (z = ±0.4 → 0.2/1.0 → 0.5/1.3 → 0.3/0.9 → 0.4/1.0 → 0.4/1.02 → **0.4/1.05**) : entre l'anneau orange (z 0.13) et l'anneau noir (z 1.10..1.18) des réservoirs internes, rangée arrière qui mord l'anneau noir de 0.03. `tsc` propre, `/play` → 200 à chaque étape. Rien d'autre modifié ce soir.

**Appris / incidents** : rien de cassé. Le couple de placement qui marche : repérer la pièce qui porte la tuyère (réservoir interne, axe z = 0.6) et ses anneaux peints comme bornes visuelles. `tempVaisseaux/` toujours présent (fait échouer `tsc` hors filtre) — décision de suppression toujours en attente.

**Prochaine étape** : demain — **dédoubler les RCS des réservoirs externes pour les rotations** (les `roll-*` actuels, 4 tuyères à x = ±1.3, z = 0.55 sur les pods externes, seront doublés pour plus de couple de roulis). Puis commit + push par Thierry du chantier session 18.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 19 : RCS roll des pods externes dédoublés (8 → 16 tuyères) — sur « on reprend »

**Fait** : `ShiftDart.tsx` — les tuyères `roll-*` passent de 2 à **4 rangées en z** sur chaque pod externe : z = **0.0 (F) / 0.37 (M1) / 0.73 (M2) / 1.1 (R)** au lieu de 0.0/1.1. 8 → **16 tuyères** (4 combos R-B/R-T/L-T/L-B × 4 rangées). Espacement régulier (1.1/3 ≈ 0.3667 arrondi à 0.37/0.73), toutes dans le cylindre du pod (z -0.5..1.6), y inchangés (-0.427 bottom / 0.067 top = surface exacte du cylindre). Centre de chaque paire symétrique = 0.55 = axe du pod externe → **aucun couple de tangage parasite**. Nommage : F/R conservés (stabilité des ids), M1/M2 ajoutés. Commentaire de bloc réécrit. Vérifié : `tsc` propre sur les fichiers vaisseau (seul `tempVaisseaux/` échoue, connu), `GET /play` → 200, les 16 ids `roll-*` présents dans le chunk compilé (`.next/dev/static/chunks/src_*.js`).

**Appris / incidents** : les symlinks pnpm de `node_modules/` étaient cassés (cible = ancien chemin `Programmations/Javascript/` sans `Web/`) → `rm -rf node_modules && pnpm install --prefer-offline` a tout réparé (1m40, offline depuis le store). À noter si le projet est encore déplacé un jour.

**Prochaine étape** : playtest visuel du roulis sur `/play` (flèches gauche/droite + NumpadEnter : 8 plumes de roulis au lieu de 4), ajuster `turnPower` dans `PlayerShip.ts` si Thierry veut que la physique suive le visuel. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 20 : REVERT du dédoublement des roll (16 → 8 tuyères, 2x2) — demande explicite Thierry

**Fait** : `ShiftDart.tsx` — retour arrière sur la session 19 : les `roll-*` repassent à **2 rangées en z** (avant **0.0** / arrière **1.1**) × top/bottom × gauche/droite = **8 tuyères (2x2 par côté)**, ids F/R uniquement (M1/M2 supprimés). Paires symétriques centrées sur z = 0.55 = axe des pods externes → aucun couple de tangage. Commentaire réécrit. Vérifié : `tsc` propre sur les modèles, `GET /play` → 200, chunk compilé ne contient plus que les 8 ids `roll-*-F` / `roll-*-R`.

**Appris / incidents** : rien de cassé. Leçon : Thierry veut les RCS roll en 2x2 (avant/arrière), pas 2x4 — ne pas re-proposer le dédoublement sans demande explicite.

**Prochaine étape** : playtest visuel du roulis sur `/play`, puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 21 : roll arrière reculés à z=1.2 (paire symétrique du centre du vaisseau, z=0.6) — sur demande Thierry (« recule un peu ceux à l'arrière »)

**Fait** : `ShiftDart.tsx` — les 4 tuyères `roll-*-R` passent de z=1.1 à **z=1.2** (roll seulement, strafe arrière restent à 1.1 — scope confirmé par Thierry). Paire avant/arrière centrée sur **(0.0 + 1.2)/2 = 0.6 = axe des réservoirs internes = centre du corps du vaisseau** → symétrique par rapport au centre du vaisseau, aucun couple de tangage. Recul de +0.1 seulement. Cloche (rayon 0.08, span 1.12..1.28) reste sur le cylindre du pod (fin à 1.6, cône arrière 1.6..1.95). Commentaire réécrit. Vérifié : `tsc` propre sur les modèles, `GET /play` → 200, chunk compilé conforme (`roll-R-B-R` pos `[1.3,-0.427,1.2]`).

**Appris / incidents** : rien de cassé. Interprétation retenue (Thierry a répondu « je ne sais pas » pour la valeur exacte) : « centre du vaisseau » = axe du corps principal (réservoirs internes, z=0.6), cohérent avec la règle de la session 18 (« centré se lit sur la pièce qui porte la tuyère »). Si Thierry visait un autre centre, le cran à ajuster est le z des `roll-*-R`.

**Prochaine étape** : playtest visuel du roulis sur `/play`, puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-21 — Session 22 : roll arrière reculés encore un cran (z 1.2 → 1.22) — sur « recule un tout tout petit peu encore »

**Fait** : `ShiftDart.tsx` — les 4 tuyères `roll-*-R` passent de z=1.2 à **z=1.22** (+0.02, « tout tout petit peu »). Paire centrée sur (0.0+1.22)/2 = 0.61. Cloche (span 1.14..1.30) toujours sur le cylindre du pod (fin 1.6). Commentaire ajusté. Vérifié : `tsc` propre sur les modèles, `GET /play` → 200, chunk conforme (`roll-R-B-R` pos `[1.3,-0.427,1.22]`).

**Appris / incidents** : rien de cassé. Cran actuel : roll F z=0.0 / R z=1.22.

**Prochaine étape** : playtest visuel du roulis sur `/play` (« c'est bon » attendu), puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 23 : les plumes RCS reflètent l'accélération RÉELLE (pas la demande brute) — tiny plume à vitesse max — sur « on reprend »

**Fait** : `newton.ts` — `visualThrust` et `visualRotation` ne reflètent plus la demande brute des touches, mais l'accélération RÉELLE de ce frame (delta-v / dt projeté sur les axes du vaisseau, delta-w / dt pour le spin). Principe : une plume = du gaz éjecté = une force appliquée = une accélération. Comportement :
- **Touche pressée + accélération réelle** (ex. W depuis l'arrêt) → plume pleine (proportionnelle à l'accélération réelle).
- **Touche maintenue mais plus d'accélération** (vitesse max atteinte, ou spin à maxTurnRate) → plume TINY (0.1) — info visuelle qu'on se déplace/tourne encore dans cette direction, sans suggérer une accélération qui n'existe pas.
- **Axe verrouillé (lock=1)** → inchangé : frein visible tant que le vaisseau bouge encore, 0 à l'arrêt.
- **Aucune touche sur l'axe** → 0, aucune plume même en dérivant (l'inertie ne brûle pas de gaz).

Implémentation : `prevVx/Y/Z` et `prevWx/Y/Z` sauvegardés en début de frame ; `actualAccelX/Y/Z` et `dwx/y/z` calculés après le speed cap / le spin brake ; `visualThrust`/`visualRotation` réécrits avec le plancher `TINY_PLUME = 0.1` / `TINY_SPIN = 0.1` quand `demand ≠ 0` mais `|actual| ≤ 0.01`. Aucun changement dans `Entities.tsx` (lit déjà `visualThrust`/`visualRotation`), ni dans `ThrusterKit.tsx` (seuil de visibilité 0.02 < 0.1, la tiny plume reste visible). Sign convention vérifiée : `actualAccelZ` projeté sur `worldForward` a le même signe que `shipLocalThrustZ` (accélérer vers l'avant = positif des deux côtés).

Vérifié : `tsc --noEmit` propre sur les fichiers modifiés (seuls `Terre2065.tsx` et `tempVaisseaux/` échouent, préexistant/connu) ; `GET /play` → 200 ; le chunk compilé contient `TINY_PLUME`, `TINY_SPIN`, `actualAccelX/Y/Z` ; simulation 300 frames : accélération → vis=±1.0, à vitesse max avec W maintenu → vis=0.1, après relâchement en dérive → vis=0, freinage verrouillé → vis=∓1.0 jusqu'à l'arrêt.

**Appris / incidents** : rien de cassé. Le signe de `actualAccel` projeté sur les axes du vaisseau est cohérent avec `shipLocalThrust` (même convention : positif = vers l'avant/haut/droite). Piège évité : le delta-v est en coordonnées monde, il faut le projeter sur `worldForward/Right/Up` pour obtenir l'accélération en frame vaisseau.

**Prochaine étape** : playtest visuel sur `/play` — maintenir W jusqu'à vitesse max : la plume avant doit rétrécir à une fine lueur ; idem pour le roulis à vitesse de spin max. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 23 (suite) : la tiny plume indique le MOUVEMENT sur l'axe (pas seulement la touche maintenue) — correction demandée par Thierry

**Fait** : `newton.ts` — correction de la condition de la tiny plume : ce n'est plus « demande ≠ 0 » (touche enfoncée) mais « vitesse non nulle sur l'axe » (`|shipLocalVelocity| > 0.01` en translation, `|angularVelocity| > 0.01` en rotation). Résultat : même après avoir relâché la touche, si le vaisseau dérive encore sur un axe (ou tourne), la tiny plume (0.1) reste allumée dans la direction du mouvement — info visuelle « il y a déplacement/rotation en cours sur cet axe ». Dès que l'axe est à l'arrêt : plus de plume. Priorité : accélération réelle > tiny (mouvement sans accélération) > 0 (repos). Le cas « touche maintenue à vitesse max » donne la même tiny plume qu'avant (le signe est le même : celui de la vitesse = celui de la demande dans ce cas).

Vérifié : `tsc` propre sur newton.ts ; `GET /play` → 200 ; simulation : à vitesse max avec W → vis=0.1, en dérive sans touche → vis=0.1 (le nouveau comportement voulu), freinage verrouillé → vis=∓1.0 jusqu'à l'arrêt, au repos sans touche → vis=0, première frame de W depuis l'arrêt → vis=1.0.

**Prochaine étape** : playtest visuel sur `/play` — couper les moteurs en pleine vitesse : les tiny plumes doivent rester visibles tant que le vaisseau dérive. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 23 (suite 2) : les tiny plumes n'étaient pas visibles (opacité 0.095) — floor de rendu dans ThrusterKit — signalé par Thierry

**Fait** : `ThrusterKit.tsx` — le Thruster avait `opacity = min(0.9, f*0.95)` : à f=0.1 (tiny plume) → opacité 0.095, invisible sur le fond noir. Correction : floor d'opacité à **0.3** (`max(0.3, f*0.95)`) et longueur minimale **0.28** (`max(0.16+f*1.4, 0.28)`) quand la plume est allumée. Les plumes pleines (f ≥ ~0.67) sont inchangées. Le moteur principal (`MainEngine` dans ShiftDart.tsx) avait déjà une base d'opacité à 0.3, il était visible — pas touché.

Vérifié : `tsc` propre ; `GET /play` → 200 ; chunk compilé contient le `Math.max(0.3, …)`. À f=0.1 : opacité 0.3, longueur 0.3 → petite plume visible. À f=1 : opacité 0.9, longueur 1.56 → inchangé.

**Prochaine étape** : playtest visuel sur `/play` — dérive sans touche : les tiny plumes doivent maintenant apparaître comme de petites lueurs. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 23 (suite 3) : lissage progressif des plumes (plus d'à-coup) — demandé par Thierry

**Fait** : `ThrusterKit.tsx` + `ShiftDart.tsx` (MainEngine) — ajout d'un lissage exponentiel de l'intensité affichée : `smoothed += (target - smoothed) * (1 - exp(-dt*12))` dans le `useFrame` de chaque `Thruster` et du moteur principal. Constante ~12/s → la plume met ~200 ms à passer de pleine à tiny (ou l'inverse) au lieu de snapper instantanément quand l'accélération démarre/arrête (vitesse max, spin max). Le `useFrame` du Thruster prend maintenant `(state, dt)` pour le delta réel. Aucun changement de physique — c'est purement visuel, dans la couche 3D.

Vérifié : `tsc` propre sur les 3 fichiers ; `GET /play` → 200 ; chunk compilé contient `smoothed` (×7). Comportement attendu : à vitesse max avec W maintenu, la plume avant rétrécit progressivement en ~200 ms jusqu'à la tiny lueur ; idem pour le moteur principal et les plumes de rotation.

**Prochaine étape** : playtest visuel sur `/play` — vérifier que la réduction de plume est bien progressive. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 : la VRAIE Terre (textures NASA Blue Marble, normal map, nuages, atmosphère) — SANS rotation ni collision — demandé par Thierry

**Fait** : `Earth.tsx` réécrit + 4 textures dans `public/textures/` + `<Suspense>` autour de `<Earth/>` dans `Scene.tsx` (useTexture suspend). Textures téléchargées depuis le repo three.js `examples/textures/planets/` (données NASA Blue Marble, domaine public — eoimages.gsfc.nasa.gov injoignable en timeout depuis ici) : `earth_atmos.jpg` (albedo 2048², 512 Ko), `earth_normal.jpg` (normal map = relief montagnes/océans, 337 Ko), `earth_clouds.png` (nuages 1024² avec alpha, 226 Ko), `earth_specular.jpg` (gardée au cas où). 3 couches dans un `<group position={[0,0,-20]}>` :
1. **surface** : sphère 64×64, `meshStandardMaterial` map + normalMap (normalScale 0.85) → relief réel ; roughness 0.85.
2. **nuages** : sphère scale 1.012, map clouds `transparent depthWrite={false}`, dérive lente via `clouds.offset.x += dt*0.004` dans `useFrame` (wrapS=RepeatWrapping, offset % 1) — c'est le vent des nuages, PAS la rotation de la planète.
3. **atmosphère** : sphère scale 1.18, `meshBasicMaterial` bleu `#3d7bff`, `side: BackSide`, `blending: Additive`, opacity 0.28, depthWrite false → liseret bleu autour du limbe (seules les faces arrière du shell rendu = halo).

`colorSpace = SRGBColorSpace` sur map et clouds (three r187). `specularMap` retiré : plus dispo sur MeshStandardMaterial en r187 — le relief vient du normal map. **Pas de rotation de la planète** (commit séparé, Thierry veut comprendre ce code). **Pas de collision** (commit séparé).

Vérifié : `tsc --noEmit` propre (hors tempVaisseaux/Terre2065 connus) ; `GET /play` → 200 ; les 4 URLs `/textures/…` → 200 ; chunk compilé référence `earth_atmos`/`earth_clouds`.

**Appris / incidents** : `meshStandardMaterial` n'a plus `specularMap` en three r187 (workflow metalness/roughness) — le specular map est pour `MeshPhongMaterial`. Le normal map suffit pour le relief. NASA eoimages.gsfc.nasa.gov timeout depuis cette machine → textures three.js (NASA-derived) à la place.

**Prochaine étape** : commit de cette planète (sans rotation/collision), puis playtest visuel sur `/play`. Ensuite : rotation permanente de la planète (code expliqué à Thierry), puis collision sphère dans `newton.ts`, puis champ d'étoiles infini qui suit le vaisseau.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite) : atmosphère trop épaisse/plate + planète trop petite — corrigé — signalé par Thierry

**Fait** : `Earth.tsx` + nouveau `src/game/core/world.ts`.
- **Planète agrandie** : `EARTH.radius` 5 → **20**, position `[0,0,-20]` → **`[0,0,-60]`** (le vaisseau démarre à z=-10, donc ~30 unités au-dessus de la surface, diamètre apparent ~44° dans le FOV 75° — une vraie planète qui domine le ciel). Constantes dans `game/core/world.ts` (nombres purs, sans three.js — réutilisées par la future collision).
- **Atmosphère progressive** : le shell plat `BackSide` opacity 0.28 scale 1.18 est remplacé par un **ShaderMaterial fresnel** sur une coque fine scale **1.06** : `intensity = pow(1 - abs(dot(vNormal, (0,0,1))), 3.0)` en view space, `BackSide` + `AdditiveBlending`. Le point chaud est au limbe externe de la coque, décroissance douce vers 0 vers la planète → liseret fin et progressif (plus un anneau plat épais).

Vérifié : `tsc` propre (hors tempVaisseaux/Terre2065) ; `GET /play` → 200 ; chunk compilé contient le shader (`uPower` ×9). Non commité : Thierry committera.

**Prochaine étape** : playtest visuel sur `/play` (taille planète + finesse du liseret). Puis rotation permanente de la planète (code expliqué), puis collision, puis étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 2) : échelle planète + liseret encore trop intense/peu progressif (screenshot Thierry) — corrigé

**Fait** : `world.ts` — `EARTH.radius` 20 → **30** (position inchangée [0,0,-60]) : diamètre apparent ~62° (vs 44°) depuis le spawn du vaisseau. Rappel d'échelle : chasseur ~15 m vs Terre 12 742 km → ratio ~850 000×, impossible en unités de jeu (le vaisseau fait ~6 unités) → on rend la planète visuellement énorme à la place. `Earth.tsx` atmosphère : coque scale 1.06 → **1.15** (anneau plus large = dégradé plus étalé), `uPower` 3.0 → **3.5**, nouveau `uPeak = 0.45` qui **cappe l'intensité max** (le ring était saturé/néon à cause du additif sur fond noir), couleur `#4a8cff` → `#3a6fd8` (bleu plus profond, moins vif). Résultat attendu : liseret fin au limbe externe, fondu progressif vers la planète, intensité max ~45 %.

Vérifié : `tsc` propre ; `GET /play` → 200 ; chunk contient `uPeak`.

**Prochaine étape** : playtest visuel (taille + liseret). Puis rotation planète, collision, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 3) : liseret « décollé » de la planète (bande noire entre les deux, screenshot) — fresnel inversé — corrigé

**Fait** : `Earth.tsx` — le fresnel `pow(1-|dot|, p)` peakait au bord EXTERNE de la coque et valait ~0 au limbe de la planète → bande noire entre planète et anneau. Inversion : `intensity = pow(uCoef - dot(vNormal, (0,0,1)), uPower) * uPeak` avec coque BackSide (dot négatif côté lointain) → le pic est au limbe de la planète (coef+|dot| max, masqué au centre par la profondeur) et décroît vers `coef^p` au bord externe de la coque. Coque scale 1.15 → **1.10** (moins grande), uCoef 0.58, uPower 3.0, uPeak 0.55, couleur #3a6fd8. Résultat attendu : liseret collé au contour de la planète, fondu progressif vers l'espace.

Vérifié : `tsc` propre ; `/play` → 200 ; chunk contient `uCoef`.

**Prochaine étape** : playtest visuel du liseret. Puis rotation planète, collision, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 4) : liseret asymétrique (sPricing selon l'angle, "pas le même centre") — vrai vecteur view par fragment — corrigé

**Fait** : `Earth.tsx` — le fresnel utilisait l'axe view fixe `(0,0,1)` : dès que la planète n'est pas au centre de l'écran, le rim n'était plus symétrique autour d'elle (visible d'un côté, invisible de l'autre). Correction : `vViewDir = normalize(-mvPosition.xyz)` par fragment (vrai vecteur fragment→caméra) et `d = clamp(-dot(vNormal, vViewDir), 0, 1)` sur la coque BackSide → `d` vaut 0 au bord externe de la coque et croît vers le limbe de la planète (occlu au-delà) → pic au limbe, fondu à 0 vers l'extérieur, **symétrique autour de la planète de n'importe quel angle** (même centre, même diamètre). Coque scale 1.10 → **1.08**, uPower 1.0, uPeak 1.6, couleur #3a6fd8.

Vérifié : `tsc` propre ; `/play` → 200 ; chunk contient `vViewDir`.

**Prochaine étape** : playtest visuel du liseret sous plusieurs angles. Puis rotation planète, collision, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 5) : inversion des touches Numpad8 / Numpad5 — demande Thierry

**Fait** : `keyboard.ts` — `Numpad8` passe de `pitchUp` à **pitchDown**, `Numpad5` de `pitchDown` à **pitchUp**. Une seule table KEYMAP modifiée, keydown/keyup restent cohérents.

Vérifié : `tsc` propre ; `/play` → 200.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 6) : liseret un peu plus sombre et fondu 25% plus progressif — demande Thierry

**Fait** : `Earth.tsx` — `uPeak` 1.6 → **1.4** (≈12 % plus sombre) ; coque atmosphère scale 1.08 → **1.10** (anneau de fondu 25 % plus large : le dégradé s'étale sur plus de distance, s'estompe plus progressivement vers l'espace).

Vérifié : `tsc` propre ; `/play` → 200.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 7) : liseret toujours pas progressif en vue rapprochée (screenshot) — shader basé sur l'angle du rayon de vue, pas sur la normale — corrigé

**Fait** : `Earth.tsx` — le fresnel sur normale sature quand la caméra est proche/à l'intérieur de la coque (dot ≈ −1 partout → bande uniforme à bords durs). Remplacé par un shader qui calcule **l'angle θ du rayon de vue par rapport au centre de la planète** : `t = (θ_shell − θ)/(θ_shell − θ_planet)`, `intensity = pow(t, uPower) * uPeak`. θ_planet = asin(R/D) (limbe planète), θ_shell = asin(R_shell/D) (silhouette coque, π si caméra dedans), mis à jour chaque frame dans `useFrame` avec la matrice view caméra et D = distance caméra→planète. Résultat : le pic est exactement au limbe de la planète, fondu linéaire progressif vers l'extérieur, symétrique à toute distance et tout angle — même en orbite basse (caméra dans la coque). Coque 1.10, uPeak 1.4 (sombre), uPower 1.0.

Vérifié : `tsc` propre ; `/play` → 200 ; chunk contient `uThetaPlanet`/`uThetaShell`.

**Prochaine étape** : playtest visuel du liseret en orbite basse et de loin. Puis rotation planète, collision, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 8) : liseret trop clair vs texture sombre (screenshot) — ambient up + liseret down — demande Thierry

**Fait** : `Sun.tsx` — `ambientLight` 0.5 → **0.85** (la face nuit de la Terre garde sa texture lisible, éclairage plus uniforme) ; `Earth.tsx` — `uPeak` 1.4 → **1.2** (liseret un peu moins vif, sous le niveau de la texture éclairée). Les deux ensemble pour équilibrer le contraste planète/liseret.

Vérifié : `tsc` propre ; `/play` → 200.

**Prochaine étape** : playtest visuel. Puis rotation planète, collision, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 9) : nuages ralentis de 60% — demande Thierry

**Fait** : `Earth.tsx` — vitesse de dérive `0.004` → **`CLOUD_DRIFT_SPEED = 0.0016`** (constante nommée en haut du fichier, ×0.4 = 60 % plus lent), utilisée dans le `useFrame` des nuages. Thierry a ses propres réglages de liseret en live (uColor #3769ce, uPower 1.8, uPeak 0.8).

Vérifié : `tsc` propre ; `/play` → 200.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 (suite 10) : relief géométrique réel sur les continents — demande Thierry

**Fait** : `Earth.tsx` — la sphère surface passe en 128×128 segments et le matériau gagne `displacementMap={map}` (l'albédo sert de heightmap via son canal vert : océans sombres = bas, continents = hauts) + `displacementScale = RELIEF_SCALE = 0.5` + `displacementBias = -0.12` (constantes nommées en haut du fichier). Les sommets sont réellement déplacés → relief 3D visible en orbite basse, en plus du normal map (relief d'éclairage). Nuages relevés à scale 1.02 pour ne pas traverser les montagnes. `world.ts` : ajout de `EARTH_SURFACE_MAX = radius + 0.5` pour la future sphère de collision. (Pas de heightmap dédiée téléchargée : NASA/unpkg injoignables ou 404, pas de PIL/ImageMagick — l'albédo fait l'affaire.)

Vérifié : `tsc` propre ; `/play` → 200 ; chunk contient `displacementScale`/`RELIEF_SCALE`.

**Prochaine étape** : playtest visuel du relief en volant bas. Puis rotation planète, collision, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-22 — Session 24 — CLÔTURE : chantier « plumes réalistes + vraie Terre » terminé et commité (f0cfbea, 507fbf7) — on reprend demain

**Bilan de la session** (2 commits Thierry, working tree clean, up to date with origin) :

1. **Plumes RCS réalistes** (`newton.ts`, `ThrusterKit.tsx`, `ShiftDart.tsx`) : les plumes reflètent l'accélération RÉELLE (delta-v/dt projeté sur les axes du vaisseau), pas la demande brute. 3 niveaux : pleine (accélération) / tiny 0.1 (mouvement ou rotation en cours sans accélération, même sans touche — info de dérive) / 0 (repos). Lissage exponentiel (~12/s, ~200 ms) pour un rétrécissement progressif. Floor de rendu (opacité 0.3, longueur 0.28) pour que la tiny plume reste visible.
2. **Vraie Terre** (`Earth.tsx`, `world.ts`, `Scene.tsx`, `Sun.tsx`, `public/textures/`) : textures NASA Blue Marble (albedo + normal map + nuages PNG), sphère 128×128 avec **displacementMap** (relief 3D réel des continents, `RELIEF_SCALE=0.5`), nuages qui dérivent (`CLOUD_DRIFT_SPEED=0.0006`, 60 % plus lent), atmosphère par **shader à angle de rayon de vue** (pic au limbe, fondu progressif, symétrique à toute distance — réglages Thierry : uColor #3769ce, uPower 1.8, uPeak 0.8, coque 1.10), planète radius 30 en [0,0,-60] (échelle « chasseur vs planète » truquée visuellement), ambient 0.85 pour la face nuit lisible. Inversion Numpad8/Numpad5 (pitch).

**Réglages live de Thierry** (tous en constantes nommées, tweakables en HMR) : `Earth.tsx` → `SHELL_SCALE`, `uColor/uPower/uPeak`, `CLOUD_DRIFT_SPEED`, `RELIEF_SCALE/RELIEF_BIAS` ; `world.ts` → `EARTH.position/radius` ; `Sun.tsx` → `ambientLight intensity`, `directionalLight` ; `keyboard.ts` → `KEYMAP`.

**Prochaine étape demain** (dans l'ordre prévu) :
1. **Rotation permanente de la planète** — code à expliquer à Thierry (probablement `useFrame` + `group.rotation.y += dt * vitesse` sur le `<group>` de Earth, avec la vitesse en constante nommée) ;
2. **Collision sphère Terre** dans `newton.ts` avec `EARTH` + `EARTH_SURFACE_MAX` + `SHIP_COLLISION_RADIUS` de `world.ts` (repousser à la surface + supprimer la composante de vitesse entrante) ;
3. **Champ d'étoiles infini** dans `Stars.tsx` (group d'étoiles qui suit le vaisseau chaque frame, rayon ~200) pour ne plus pouvoir sortir dans le noir.

**Règle du projet** : une session = une victoire.

---

## 2026-11-24 — Session 25 : newton.ts découpé en hub + 3 sous-fonctions (refactor pur, « applique » explicite)

**Fait** : après un faux départ (collision appliquée sur simple « on reprend » → revert demandé par Thierry, règle réaffirmée : jamais d'écriture sans « applique »), la collision a d'abord été posée en simple commentaire PLAN en français dans `newton.ts` (déplacé en fin de boucle à la demande de Thierry : « après tout le mouvement »). Puis sur « applique » : `newton.ts` restructuré en hub — `updateShips(dt)` (seul export, contrat `loop.ts` inchangé) appelle par vaisseau `integrateTranslation(ship, dt)` → `integrateRotation(ship, dt)` → `resolvePlanetCollision(ship)` (cette dernière ne contient encore que le bloc PLAN en français ; le code collision viendra à part). Tout reste dans le fichier (pas de helper externe, décision session 13). **Preuve d'équivalence** : old (HEAD) vs new compilés séparément, 200 scénarios aléatoires × 120 frames × 24 champs comparés à chaque frame = 576 000 comparaisons, **écart max = 0 (identique bit à bit)**. Vérifié : `tsc --noEmit` propre hors Terre2065/tempVaisseaux ; `GET /play` → 200, chunk servi contient `integrateTranslation`/`integrateRotation`/`resolvePlanetCollision`. ARCHITECTURE.md (arbre §physics) synchronisé (règle 8). Non commité : Thierry committera.

**Appris / incidents** : (1) « on reprend » ≠ autorisation d'écrire — l'agent ne touche un fichier que sur « applique » explicite, même pour du « petit ». (2) Le bloc PLAN en français a d'abord été mis dans `world.ts` (la ressource jointe) au lieu de `newton.ts` — « le fichier » visé était celui du code, pas la ressource. (3) Nommage : les noms courts (`nx`, `vDotN`) sont refusés — convention du projet = noms longs explicites (`outwardNormalX`, `velocityAlongOutwardNormal`…), on n'est pas limité en caractères. (4) Un refactor de 350 lignes ne se valide pas à la relecture seule : preuve numérique old-vs-new obligatoire avant commit (fait ici : 0 différence).

**Prochaine étape** : sur « applique » suivant, écrire la vraie collision dans `resolvePlanetCollision` (noms longs, commentaires d'abord en français temporaire puis anglais règle 5) : distance centre vaisseau ↔ `EARTH.position` < `EARTH_SURFACE_MAX + SHIP_COLLISION_RADIUS` → repousse radiale + suppression de la composante entrante de velocity. Vérifs : script headless (pas de pénétration, pas d'énergie ajoutée, arrêt frontal), `tsc`, `/play` 200, playtest. Puis commit + push par Thierry. Ensuite : rotation permanente de la planète, étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-24 — Session 25 (suite) : renommage `integrate*` → `update*` (« va pour update » de Thierry)

**Fait** : `integrateTranslation` → `updateTranslation`, `integrateRotation` → `updateRotation` (définition + appel dans le hub + commentaire STRUCTURE + ligne d'arbre ARCHITECTURE.md ; 0 occurrence de l'ancien nom restante). Verbe `update` retenu pour sa cohérence avec `updateShips`/`updatePlayer` (« écrit dans la photo à ce tick »). Pur renommage. Vérifié : `tsc` propre hors préexistant, `/play` → 200, chunk servi contient `updateTranslation`. **Retenu par Thierry** : `resolvePlanetCollision` → `updatePlanetCollision` (famille `update*`) — renommage propagé (newton.ts ×3, ARCHITECTURE.md), 0 occurrence de l'ancien nom, `tsc` propre, `/play` 200, chunk conforme. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé.

**Prochaine étape** : « applique » pour écrire la vraie collision dans `updatePlanetCollision` (noms longs, commentaires d'abord en français temporaire).

---

## 2026-11-24 — Session 25 (suite 2) : la vraie collision planète écrite dans `updatePlanetCollision` — sur « applique »

**Fait** : `newton.ts` — `updatePlanetCollision(ship)` (appelée en dernier par le hub, après tout le mouvement) : sphère vs sphère avec `EARTH` / `EARTH_SURFACE_MAX` / `SHIP_COLLISION_RADIUS` de `world.ts` (import ajouté en tête de fichier). Noms longs validés avec Thierry : `offsetFromPlanetCenterX/Y/Z`, `distanceToPlanetCenter` (garde 1e-6), `touchingDistance` = 32, `outwardNormalX/Y/Z`, `velocityAlongOutwardNormal`. Si pénétration : repousse le centre du vaisseau exactement sur la sphère de contact le long de la radiale + suppression de la composante entrante de la vitesse (v·n < 0) → glissade, pas de rebond, pas d'énergie ajoutée. Commentaires écrits en FRANÇAIS temporaire (marqués comme tels, à traduire en anglais règle 5). Docs resynchronisées (règle 8) : `world.ts` (en-tête + note EARTH_SURFACE_MAX), `Earth.tsx` (en-tête « No collision yet » + note RELIEF_SCALE), ARCHITECTURE.md (puce « La collision avec la planète » dans §newton, datée 24 nov. 2026). Vérifié : `tsc --noEmit` propre hors préexistant ; **test headless du vrai code compilé : 11/11 OK** (frontal : posé à dist=32.000000, z=-28, v=0 ; oblique : jamais de pénétration, jamais d'énergie ajoutée, v·n ≥ 0 en contact, échappement tangentiel ; loin et spawn : inchangés ; 10 s à pleine poussée dans la planète : collé à 32 sans NaN ; 100 scénarios aléatoires × 240 frames près de la planète : dist ≥ 32 partout, 0 NaN) ; `GET /play` → 200, chunk servi contient `updatePlanetCollision`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Rappel : la collision ne produit aucune plume (l'impact n'est pas du gaz) — `visualThrust` est calculé avant, inchangé.

**Prochaine étape** : playtest sur `/play` (voler vers la Terre à fond : glissade sans rebond ni traversée, frontal et en biais). Puis commit + push par Thierry. Ensuite : rotation permanente de la planète (Earth.tsx), puis champ d'étoiles infini (Stars.tsx).

---

## 2026-11-24 — Session 25 (suite 3) : clarification « distances signées » vs « proportions » dans `updatePlanetCollision` — demande Thierry « change pour que ce soit clair »

**Fait** : renommage dans `newton.ts` pour distinguer les deux familles : `offsetFromPlanetCenterX/Y/Z` → **`signedDistanceFromPlanetCenterX/Y/Z`** (position − position = distance signée sur chaque axe, en unités de jeu) ; `outwardNormalX/Y/Z` → **`outwardDirectionX/Y/Z`** (chaque distance divisée par la distance totale = proportions entre −1 et +1, X²+Y²+Z² = 1) ; `velocityAlongOutwardNormal` → **`velocityAlongOutwardDirection`**. Commentaires FR temporaires réécrits en ce sens (« ce sont des UNITÉS, pas des proportions » / « ce sont des PROPORTIONS »). Pur renommage + commentaires. Vérifié : 0 occurrence des anciens noms, `tsc` propre hors préexistant, test headless re-joué 3/3 OK (frontal posé à 32/v=0, ram 10 s collé à 32, oblique sans pénétration ni énergie ajoutée), `/play` → 200, chunk contient les nouveaux noms. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Vocabulaire retenu avec Thierry : offset = distances signées (unités) → distance totale (Pythagore 3D) → direction = proportions (−1..+1). Les intentions 0-1 restent une troisième famille (réglages, pas des vecteurs).

**Prochaine étape** : inchangée — playtest `/play`, commit + push par Thierry, puis rotation planète et étoiles infinies.

---

## 2026-11-24 — Session 25 (suite 4) : « recommence » — renommage distances/proportions réappliqué sur l'édition de Thierry

**Fait** : Thierry avait réédité `newton.ts` en parallèle (ses commentaires « Calcul de la distance min… » et « Si collision => Repousse le vaisseau + annulation de sa vitesse » présents, mon renommage de la suite 3 écrasé — même mécanisme que l'incident session 15). Sur « recommence », le renommage a été réappliqué EN PRÉSERVANT ses commentaires : `offsetFromPlanetCenter*` → `signedDistanceFromPlanetCenter*` (distances signées, unités), `outwardNormal*` → `outwardDirection*` (proportions −1..+1), `velocityAlongOutwardNormal` → `velocityAlongOutwardDirection` ; commentaires « Vecteur… »/« normale unitaire… » remplacés par « distances signées » / « direction = proportions ». 4 éditions séquentielles (une seule à la fois sur le fichier). Vérifié : 0 ancien nom, commentaires de Thierry intacts, `tsc` propre hors préexistant, tests headless 3/3 OK, `/play` → 200, chunk contient `outwardDirectionX`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé. Règle renforcée : avant toute édition, relire le fichier (ou `git diff`) pour détecter une édition parallèle — ne jamais supposer que le fichier est dans l'état de la dernière vérification.

**Prochaine étape** : inchangée — playtest `/play`, commit + push par Thierry, puis rotation planète et étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-24 — Session 25 (suite 5) : commentaire de la partie 2 réécrit en clair (« vas-y » de Thierry)

**Fait** : dans `updatePlanetCollision`, le commentaire abstrait (« Enlever de la velocity la part qui rentre… / Produit scalaire… ») remplacé par la version plain-language approuvée : « v·direction = vitesse vers la planète — négatif = on y fonce ; on soustrait cette part répartie sur x/y/z selon la direction ; le reste (le long de la surface) est gardé → glissade ; si ≥ 0, rien à enlever ». Changement de commentaire uniquement. Vérifié : `tsc` propre hors préexistant. Non commité : Thierry committera.

**Appris / incidents** : un commentaire trop abstrait bloque la compréhension même quand le code est bon. Explications données en chat : v = part radiale + part tangente ; exemple (3,0,−4)→(3,0,0) avec dir=(0,0,1) ; contrôle dir inclinée (0.6,0,0.8) : v·dir après = 0. Pas de rebond (restitution 0) — option e>0 notée, non appliquée.

**Prochaine étape** : inchangée — playtest `/play`, commit + push par Thierry, puis rotation planète et étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-24 — Session 25 (suite 6) : renommage `outwardDirection*` → `proportionFromPlanetToShipDirection*` (nom choisi par Thierry)

**Fait** : `outwardDirectionX/Y/Z` → `proportionFromPlanetToShipDirectionX/Y/Z` (9 occurrences) et `velocityAlongOutwardDirection` → `velocityAlongPlanetToShipDirection` (4 occurrences), commentaires ajustés (« proportions centre planète → vaisseau », « v·proportions »). Pur renommage. Vérifié : 0 ancien nom, `tsc` propre hors préexistant, tests headless 3/3 OK (frontal/ram/oblique), `/play` → 200, chunk contient `proportionFromPlanetToShipDirectionX`. Non commité : Thierry committera.

**Appris / incidents** : rien de cassé.

**Prochaine étape** : inchangée — playtest `/play`, commit + push par Thierry, puis rotation planète et étoiles infinies.

**Règle du projet** : une session = une victoire.

---

## 2026-11-26 — Session 26 : rotation de la planète (Earth.tsx) + fix du pitch 8/5 par quaternion

**Fait** : deux chantiers, commités par Thierry (`24ef548` FEAT: Earth rotation, `b62cb86` FIX: Correction bug with X Rotation with quaternion). (1) Rotation propre de la planète dans `Earth.tsx` : `planetRef = useRef<THREE.Group>(null)`, `<group ref={planetRef}>` autour de la sphère de surface, `useFrame` qui fait `rotation.y += dt * PLANET_ROTATION_SPEED` (constante réglable à chaud ; Thierry l'a passée ensuite à 0.002). Nuages (dérive propre) et atmosphère (shader view-based) ne tournent pas. Commentaires d'en-tête remis en cohérence. (2) Fix du bug 8/5 signalé par Thierry : diagnostic — avec des Euler XYZ, `rotation.x += d` = rotation autour de l'axe X MONDE, donc plus de vrai looping après un yaw. L'orientation passe de `Vec3` (Euler) à `Quat` (x,y,z,w) : `sheets.ts` (nouveau type `Quat`, `rotation: Quat`), `PlayerShip.ts` (identité `{x:0,y:0,z:0,w:1}`), `newton.ts` (axes monde = colonnes de R(q) dans `updateTranslation` — même matrice qu'avant ; intégration `q_new = q ⊗ dq` + renormalisation à la fin d'`updateRotation`), `Entities.tsx` (`g.quaternion.set(...)`), `CameraRig.tsx` (`new Quaternion(...)` direct, import `Euler` supprimé). Vérifié : `tsc` propre hors préexistant (démo), `/play` → 200, chunk servi contient le nouveau code, test headless 8/8 PASS (yaw puis pitch : axe de l'aile droite fixe à 1e-9 près, nez perpendiculaire à cet axe, quaternion resté unitaire). Fichiers temporaires du test supprimés.

**Appris / incidents** : les angles Euler ne s'intègrent pas axe par axe (`rotation.x += d` = axe X monde) — en rotation 3D libre il faut un quaternion (pas de gimbal lock). Recette test headless sans tsx/ts-node (node 20) : `tsconfig.headless.json` temporaire à la racine + `tsc -p` vers `.headless-build`, puis `node`, tout supprimé après. Une édition a échoué sur une différence de ligne vide (affichage `read_file` vs disque) → relire avec `sed`/`cat -A` avant de réessayer. Thierry édite en parallèle et committe lui-même → relire `git log`/`git status` avant d'écrire. Q/R enregistrées : `useRef` = boîte qui persiste entre les renders sans re-render, pont entre le JSX (crée l'objet 3D) et le `useFrame` (le mute) ; un re-render depuis `Earth` ne toucherait que le sous-arbre d'`Earth`, mais 60 setState/s pour faire tourner la planète serait absurde — d'où la mutation impérative dans `useFrame`, même pattern que la physique du vaisseau. En attente : commentaires français du bloc collision dans `newton.ts` à traduire en anglais (règle 5) ; le commentaire de `PLANET_ROTATION_SPEED` dit encore « ~5 min » alors que la valeur est passée à 0.002.

**Prochaine étape** : playtest `/play` (rotation de la planète visible, looping 8/5 propre même après un yaw), push par Thierry, puis champ d'étoiles infini (`Stars.tsx`), puis traduction en anglais des commentaires de la collision.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 : Terre lisse + textures 8K + nuages au ras du sol (liseret bleu pur), fix shader cloud three r187

**Fait** : `Earth.tsx` — plus de déplacement géométrique (`displacementMap`/`RELIEF_SCALE`/`RELIEF_BIAS` supprimés) : la sphère reste parfaitement lisse, le relief n'est plus que normal map (ombres/éclairage) + albédo (neiges éternelles) ; textures 8K téléchargées depuis Wikimedia Commons (SolarSystemScope, 8192×4096 : `earth_daymap_8k.jpg`, `earth_clouds_8k.jpg` utilisée en `alphaMap` canal vert) pour pouvoir grossir la planète plus tard tout en restant jolie ; `CLOUD_SCALE` 1.02 → **1.005** (~1 pixel de texture au-dessus du sol → les nuages ne rentrent plus dans le liseret) ; le fondu de limbe des nuages (`cloudMat`) est conservé. Fix du bug « nuages invisibles » : dans three r187 `begin_vertex` ne déclare plus `mvPosition`, l'injection shader plantait à la compilation → on calcule soi-même `cloudViewPos = modelViewMatrix * vec4(position, 1.0)` (vérifié hors ligne en assemblant les vrais shaders r187). `world.ts` : `EARTH_SURFACE_MAX = EARTH.radius` ; `newton.ts` : commentaire 31.5 ; `ARCHITECTURE.md` §collision synchronisé (règle 8). Vérifié : `tsc --noEmit` propre hors préexistant (Terre2065/tempVaisseaux) ; collision headless 3/3 OK avec la nouvelle sphère de contact 31.5 (frontal : posé à 31.500000, v=0 ; oblique : jamais sous 31.5, aucune énergie ajoutée ; ram 10 s à fond : collé à 31.5, pas de NaN).

**Appris / incidents** : three r187 — `mvPosition` n'existe qu'après `#include <project_vertex>` ; ne jamais s'ancrer sur les chunks internes pour injecter du GLSL, calculer depuis `position`/`modelViewMatrix` directement. La carte de nuages 8K est un JPG (pas d'alpha) → servie en `alphaMap` (canal vert), et elle reste en linear (pas sRGB). Poids des 8K : 4,5 Mo + 11,6 Mo (OK en local).

**Prochaine étape** : playtest visuel sur `/play` (Terre lisse et détaillée, nuages nets au ras du sol, liseret bleu continu sans blanc ni bande noire), puis commit + push par Thierry. Ensuite au choix : grossir la planète (possible maintenant grâce aux 8K), champ d'étoiles infini (`Stars.tsx`), traduction EN des commentaires de collision dans `newton.ts`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite) : fix de la bande verticale à la couture des textures — wrapS Repeat sur les 3 textures

**Fait** : `Earth.tsx` — la bande verticale de traits blancs sur toute la hauteur du globe était la couture u=0/u=1 des textures équirectangulaires : wrap par défaut `ClampToEdge` (le bord est aplati au lieu de boucler), amplifié par les mipmaps vus de loin. Les 3 textures (`map`, `normalMap`, `clouds`) passent en `wrapS = THREE.RepeatWrapping` avec `needsUpdate = true` (le `wrapS` posé avant sur les nuages n'avait jamais été ré-uploadé, donc jamais actif). Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : dans three.js, modifier `texture.wrapS` après le premier upload GPU ne change rien sans `texture.needsUpdate = true`.

**Prochaine étape** : playtest visuel sur `/play` (plus de bande à la couture ; possiblement une fine ligne de raccord si les bords de l'image 8K ne se matchent pas au pixel près), puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 2) : planète agrandie — radius 30 → 60, centre [0,0,-60] → [0,0,-80]

**Fait** : `world.ts` — `EARTH.radius` 30 → **60**, `EARTH.position` z −60 → **−80** (le spawn (0,0,-10) reste à 10 unités au-dessus de la surface, marge de collision 8.5) ; le rendu (`Earth.tsx`) en hérite automatiquement via `RADIUS`/`POSITION` — seul `CLOUD_SCALE` était codé en dur : il devient `1 + CLOUD_HEIGHT / RADIUS` (`CLOUD_HEIGHT = 0.15`, hauteur constante au-dessus du sol quelle que soit la taille). `newton.ts` : commentaire de `touchingDistance` → 61.5. Apparent depuis le spawn : ~118° de diamètre (vs 62° avant). Vérifié : `tsc` propre hors préexistant ; collision headless 4/4 OK avec les nouvelles constantes (spawn non poussé à dist=70, frontal posé à 61.5/v=0, oblique sans pénétration ni énergie ajoutée, ram 10 s collé à 61.5 sans NaN). Le réglage reste un curseur : `EARTH.radius`/`position` dans `world.ts`, ajustable à chaud (HMR).

**Appris / incidents** : rien de cassé. À surveiller en jouant : à radius 60, voler droit devant depuis le spawn mène au sol en ~1 s à vitesse max — c'est voulu (orbite basse), mais le spawn pourrait être remonté si gênant.

**Prochaine étape** : playtest visuel sur `/play` (planète énorme et nette grâce aux 8K, liseret et nuages toujours propres), ajuster `EARTH.radius` à chaud si besoin, puis commit + push par Thierry. Ensuite au choix : champ d'étoiles infini (`Stars.tsx`), traduction EN des commentaires de collision dans `newton.ts`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 3) : planète encore agrandie (radius 90, centre [0,0,-110]) + anisotropy max sur les textures

**Fait** : `world.ts` — `EARTH.radius` 60 → **90**, `position.z` −80 → **−110** (surface toujours à z = −20, spawn (0,0,-10) à 10 u du sol, marge de collision 8.5 ; diamètre apparent ~128° depuis le spawn). `Earth.tsx` — `texture.anisotropy = gl.capabilities.getMaxAnisotropy()` sur les 3 textures (`map`, `normalMap`, `clouds`) via `useThree`, posé dans le même `useEffect` que le `wrapS` avec `needsUpdate = true` → textures nettes même aux angles rasants en orbite basse. `newton.ts` : commentaire `touchingDistance` → 91.5. Vérifié : `tsc` propre hors préexistant ; collision headless 3/3 OK (spawn dist=100 non poussé, frontal posé à 91.500000 v=0, ram 10 s collé à 91.5 sans NaN).

**Appris / incidents** : rien de cassé. Le rendu ne se dégrade pas avec la taille : 8K textures (~0.07 u/px à radius 90), sphère lisse 128×128 (coût constant), shader atmosphère indépendant de la taille, anisotropy max pour les angles rasants. Seule limite = gameplay (marge au spawn à surveiller si on grossit encore : reculer `position.z` d'autant).

**Prochaine étape** : playtest visuel sur `/play` en volant bas (netteté des textures à l'horizon), puis commit + push par Thierry. Ensuite au choix : champ d'étoiles infini (`Stars.tsx`), traduction EN des commentaires de collision dans `newton.ts`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 — CLÔTURE : état des lieux (commits `e5400e2` « FEAT: new Earth tecture 8k and effect », `d240ef7` « FEAT: Big planet »)

**Fait** : session 27 complète et commitée par Thierry, arbre clean. Bilan de là où on en est — MISSION 1 vaisseau 6DOF pilotable (poussée/rétro Z/S, strafe Q/D, lift Maj/Ctrl, rotations pavé 8/5/4/6 + flèche droite + Entrée, freins dédiés Espace/Alt, locks anti-inversion à 3 états sur les 6 axes, plumes RCS = accélération réelle), caméra collée au repère du vaisseau (quaternion), collision sphère avec la planète (contact à 91.5), Terre 8K lisse (normal map seule) + nuages 8K au ras du sol + liseret bleu propre (fondu de limbe des nuages), planète radius 90 centre [0,0,-110] (~128° apparents), anisotropy max, rotation propre de la planète.

**Appris / incidents** : three r187 — `mvPosition` n'existe qu'après `#include <project_vertex>` (ne jamais s'ancrer sur les chunks internes pour injecter du GLSL : calculer depuis `position`/`modelViewMatrix`) ; `wrapS`/`anisotropy` modifiés après le premier upload → `texture.needsUpdate = true` obligatoire (sinon la couture u=0 reste une bande verticale). Textures 8K ≈ 16 Mo en local.

**Prochaine étape** : push par Thierry, puis au choix — champ d'étoiles infini (`Stars.tsx` : le groupe d'étoiles suivrait le vaisseau pour ne plus pouvoir voler dans le noir), ou traduction EN des commentaires français restants dans `updatePlanetCollision` (`newton.ts`, règle 5, en attente depuis le 26 nov.).

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 4) : champ d'étoiles infini (Stars.tsx)

**Fait** : `Stars.tsx` réécrit — le `<DreiStars>` est enveloppé dans un `<group ref>` que le `useFrame` re-centre chaque frame sur la caméra (`groupRef.current.position.copy(camera.position)`) : la sphère d'étoiles suit le vaisseau, on ne peut plus voler dans le noir. Rayon 300 + depth 50 (coquille 300..350, toujours au-delà de la planète radius 90 vue de partout ; `depthTest` laisse la planète occlure les étoiles derrière elle), count 6000, `fade speed={0}` conservés (étoiles rondes et immobiles). Vérifié : `tsc --noEmit` propre hors préexistant. Règle 8 : ARCHITECTURE.md §décor disait déjà « sphère autour du joueur, il ne s'éloigne jamais » — le code rejoint le doc, rien à corriger.

**Appris / incidents** : drei `Stars` — defaults radius 100 / depth 50 (coquille [radius, radius+depth]), material additif `depthWrite: false` + `depthTest` actif (occlusion par la planète OK), `frustumCulled` OK car la caméra est dans la sphère englobante. Rien de cassé.

**Prochaine étape** : playtest sur `/play` — voler loin dans une direction : le ciel d'étoiles doit rester identique partout, jamais de noir. Puis commit + push par Thierry (Stars.tsx + ce journal). Reste ensuite : traduction EN des commentaires de `updatePlanetCollision` dans `newton.ts`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 5) : commentaires pédagogiques sur les 2 accès à la caméra du <Canvas>

**Fait** : commentaires ajoutés puis **raccourcis en une ligne** (demande Thierry : « clairs, pas hyper longs ») aux deux endroits où on lit la caméra de r3f — `CameraRig.tsx` (« The <Canvas>'s own camera, read from its state — no props needed. ») et `Stars.tsx` (« Each frame, r3f calls this with the Canvas state — `camera` is the Canvas's own camera. »). En dessous : les deux lisent `state.camera` de l'état interne du `<Canvas>` englobant (via React context — pas de props/import) ; c'est le même objet caméra créé par le `<Canvas>` ; `useFrame` reçoit cet état en 1er argument à chaque frame. Rappel tech vérifié dans le dist de fiber : store = zustand v5, PAS Redux. Aucun code changé (commentaires seuls). Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : rien de cassé. Q/R enregistrée pour le futur : `useFrame(({ camera }) => ...)` ≡ `useFrame((state) => state.camera)` — le champ vient de l'état du Canvas, pas d'un composant.

**Prochaine étape** : commit + push par Thierry (CameraRig.tsx, Stars.tsx, ce journal). Ensuite : traduction EN des commentaires de `updatePlanetCollision` dans `newton.ts`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 6) : fix bug étoiles pendant les rotations (scintillement + parallaxe)

**Fait** : diagnostic du bug « pendant les rotations les étoiles se déplacent partout et apparaissent/disparaissent » : (1) à radius 300, le `gl_PointSize` de drei (`size * 30/z * (3+sin)`) passait sous 1 px pour beaucoup d'étoiles → scintillement/pop in-out quand la rotation change leur profondeur de vue ; (2) la caméra orbite le vaisseau (~8.5 u) pendant les rotations → parallaxe visible des étoiles à 300 u. Fix dans `Stars.tsx` : coquille radius **800** depth 100 (parallaxe max ~0.6°, invisible), `factor` **4 → 40** (chaque étoile > ~1.5 px, plus de scintillement), `frustumCulled = false` sur les points (via ref drei), le groupe suit toujours la caméra chaque frame. `Scene.tsx` : `<Canvas camera={{ far: 5000 }}>` pour que la coquille (800..900) ne soit jamais depth-culled. Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : un point 3D de taille < 1 px s'affiche par intermittence selon sa position sous-pixel → toujours viser ≥ 1.5 px pour un ciel d'étoiles ; un skybox qui suit la caméra en position a une parallaxe résiduelle = (orbite caméra / rayon coquille) — la rendre négligeable en poussant la coquille loin.

**Prochaine étape** : playtest sur `/play` — faire des loopings/tonneaux : les étoiles doivent tourner de façon rigide avec le monde, sans scintillement ni pop. Puis commit + push par Thierry. Ensuite : traduction EN des commentaires de `updatePlanetCollision` dans `newton.ts`.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 7) : étoiles moins visibles (count 4000, luminosité ×0.7) + idée notée : fondre les étoiles près de la planète

**Fait** : `Stars.tsx` — `count` 6000 → **4000** puis −15% → **3400** (demande Thierry) et les couleurs des points assombries ×**0.7** dans le `useEffect` (attribut `color` du geometry, `needsUpdate`) : le ciel reste subtil sans réintroduire le scintillement (factor 40 conservé = taille mini ~1.5 px). Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : rien de cassé. **Idée notée par Thierry (PAS implémentée, à discuter avant)** : plus on est proche de la planète ou d'un élément lumineux, moins les étoiles devraient se voir — à faire plus tard, ex. en modulant l'opacité/taille des points selon la distance caméra→planète (constantes `EARTH` de world.ts) dans le `useFrame` de Stars.

**Prochaine étape** : playtest sur `/play` (étoiles discrètes, rotations propres), puis commit + push par Thierry. Ensuite : la traduction EN des commentaires de `updatePlanetCollision` dans `newton.ts`, ou l'idée ci-dessus si on la lance.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 8) : fix liseret à épaisseur variable en proche rotation Y — plafond RIM_ANGLE

**Fait** : `Earth.tsx` — cause : quand la caméra est proche/de dans la coquille (D < R_shell = 99), le code mettait `uThetaShell = π` → le glow s'étalait sur tout le ciel et le bord polygonal de la coquille (64×64) apparaissait comme une ligne dure ; en tournant en Y près de la planète, D oscille autour de 99 → le liseret changeait d'épaisseur selon l'angle. Fix : nouvelle constante `RIM_ANGLE = 0.25` rad (~14°) et `u.uThetaShell.value = Math.min(thetaShell, thetaPlanet + RIM_ANGLE)` — le liseret garde une largeur angulaire constante, l'intensité tombe à 0 avant la silhouette de la coquille (plus de bord dur), à toute distance. Loin, le min garde la bande naturelle (plus fine). Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : une bande « angle du rayon de vue » n'a de largeur constante que si on la cappe — sinon près de la sphère elle diverge (θ_shell → π). Le bord dur venait de la silhouette polygonale de la coquille vue rasante, avec une intensité non nulle au bord.

**Prochaine étape** : playtest sur `/play` proche de la planète en tournant en Y : liseret d'épaisseur constante, sans ligne dure. Ajuster `RIM_ANGLE` à chaud si besoin. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 9) : le soleil reste à distance fixe (comme les étoiles) et devient un disque blanc éblouissant

**Fait** : `Sun.tsx` réécrit — le soleil visible est placé sur la coquille centrée sur la caméra (`SUN_DISTANCE = 800`, même rayon que les étoiles, groupe re-centré chaque frame comme `Stars`) : il est toujours à la même distance et même taille angulaire, quoi que fasse le vaisseau. Rendu : disque quasi blanc `#fffdf4` (`toneMapped={false}` → pleine luminosité, éblouissant) + halo radial chaud additif (sprites, toujours face caméra). La `directionalLight` garde `position = SUN_DIRECTION` [100,50,-100] — la lumière vient toujours de la direction du soleil visuel. Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : depuis l'espace le vrai Soleil est un disque BLANC éblouissant (légèrement chaud) — le jaune vif ne vient que de l'atmosphère terrestre au lever/coucher. `toneMapped={false}` sur un sprite basic = couleur exacte à l'écran.

**Prochaine étape** : playtest sur `/play` — voler loin : le soleil garde taille/distance constantes ; vu de près il est un disque blanc éclatant avec halo. Puis commit + push par Thierry (`Sun.tsx` + ce journal).

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 10) : soleil — bord du disque adouci + flare de rayons pulsant

**Fait** : `Sun.tsx` — (1) le disque n'a plus de contour dur : la texture est un dégradé radial plein au centre qui fond vers transparent AVANT le bord (avant : cercle plein à bord net) ; (2) ajout d'un flare façon « vraies photos NASA » : 4 longues diffractions TRÈS fines + 4 diagonales courtes et faibles (texture canvas, sprite additif scale 320), dont l'opacité pulse lentement dans le `useFrame` (`0.1 + 0.35 * (0.5 + 0.5*sin(t*0.4))`, période ~15 s) → les rayons apparaissent/disparaissent de temps en temps. Note : dans le vide spatial le vrai soleil n'a pas de rayons (artefact d'atmosphère/lentille) — c'est un choix de lisibilité jeu. Vérifié : `tsc --noEmit` propre hors préexistant.

**Appris / incidents** : rien de cassé. Un sprite avec `toneMapped={false}` rend sa couleur exacte (disque blanc pur) ; le halo/flare restent en additif avec tone mapping.

**Prochaine étape** : playtest sur `/play` face au soleil : disque sans bord dur, halo chaud, rayons qui pulsent doucement. Puis commit + push par Thierry (`Sun.tsx` + ce journal).

**Règle du projet** : une session = une victoire.

---

## 2026-11-27 — Session 27 (suite 11) : chargement propre + effet plasma de rentrée atmosphérique (en cours)

**Fait** : (1) `Scene.tsx` — un seul `<Suspense fallback={null}>` englobe TOUTE la scène : plus de planète qui pop 1 s après le reste, tout apparaît d'un coup ; `app/play/page.tsx` — fond `bg-black` derrière la scène (avant : page blanche pendant le chargement des textures 8K). (2) Plasma : `world.ts` ajoute `PLASMA_OUTER_DISTANCE = 110` ; `ShipSheet` (types/sheets.ts) gagne `planetProximity` 0..1, écrit chaque tick par `updatePlanetCollision` (newton.ts, pour CHAQUE vaisseau) : 0 à 110 du centre, 1 au contact (91.5) — testé headless (0/0.5/1 aux bonnes distances, indépendant par vaisseau). `src/components/game/effects/PlasmaGlow.tsx` monté dans chaque `ShipMirror` (Entities.tsx) : patch des matériaux de coque (clonés) en emissive + jumeaux de halo (géométrie ×2.2, BackSide additif, fondu `pow(1-fresnel, 1.2)`), modulé côté planète via `uPlanetDirWorld`. `tsc` propre.

**Appris / incidents** : dans un ShaderMaterial brut, `objectNormal` n'existe pas (chunks internes seulement) → utiliser l'attribut `normal` ; un backtick dans un commentaire casse le template literal GLSL. Le halo en maillage jumeau garde toujours une coupure à sa silhouette ; le bruit haute fréquence fait des taches.

**Prochaine étape** : demain — calculer les ZONES DE CONTACT réelles (distance au sol par sommet/point de la coque, pas seulement la direction) pour n'allumer le blanc QUE là où la coque touche/est au plus près de la planète ; blanc moins visible, rose plus présent et plus estompé ; bords du halo encore plus progressifs. Retirer le `console.log` temporaire de PlasmaGlow. Puis commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-11-28 — Session 28 : plasma de rentrée atmosphérique — version finale validée

**Fait** : `src/components/game/effects/PlasmaGlow.tsx` — halo = 16 maillages jumeaux par coque (scale 1.50..3.16, alpha décroissant, additif, `depthWrite:false`) + peau chaude (scale 1.03) blanche au vrai contact ; côté planète calculé par DISTANCES pures au centre de la planète (`toPlanetSide = clamp(0.5 + (distShipToCenter - distFragmentToCenter)*0.5, 0, 1)`) — robuste vaisseau retourné ; intensité plafonnée à `min(proximity, 0.8)` au contact ; voile côté espace réduit à 0.02 (le plasma ne se lit plus que côté planète). `console.log` TEMP retiré. `world.ts:21` : `PLASMA_OUTER_DISTANCE = EARTH.radius + 10` (=100). Validé visuellement par Thierry (« l'effet me va, on laisse comme ça »). `tsc --noEmit` propre hors préexistant, `/play` → 200.

**Appris / incidents** : ne JAMAIS patcher les matériaux du vaisseau (onBeforeCompile) — si le programme shader échoue, three ne dessine plus le mesh (« vaisseau invisible ») : tout passe par des maillages jumeaux. `AdditiveBlending` ne s'applique que dans la liste transparent (`transparent:true`), sinon disque sombre. Un voile même faible (0.08) s'additionne sur 16 couches additives et devient un cône rouge visible. `pow(x, 0.5)` sur x négatif (arrondi float) = NaN = pixels noirs → toujours `clamp` avant `pow`.

**Prochaine étape** : commit + push par Thierry (`PlasmaGlow.tsx` + ce journal, sur `afcd248`). Puis MISSION 1 : vaisseau pilotable, physique newtonienne (voir VISION.md et le plan de la session du 7 nov.).

**Règle du projet** : une session = une victoire.

---

## 2026-11-28 — Session 28 (suite 2) : physique du plasma (frottement atmosphérique), traductions EN, doc ARCHITECTURE, liste d'idées

**Fait** : `world.ts` ajoute `ATMOSPHERE_DRAG = 0.8` (1/s) ; `newton.ts` ajoute `updateAtmosphericDrag(ship, dt)`, appelée en DERNIER dans le hub `updateShips` : decay linéaire de `velocity` ET `angularVelocity` (facteur `1 - ATMOSPHERE_DRAG * planetProximity * dt`) — la même bande que le plasma (`planetProximity`) freine le vaisseau ; hors atmosphère (proximity = 0) facteur = 1, la rotation reste purement inertielle (décision du 15 nov. non violée). Commentaires français de `updatePlanetCollision` traduits en anglais (règle 5 — dette du 26 nov. soldée ; commentaires seuls, aucun code touché). `ARCHITECTURE.md` : 3 ajouts cohérents sur le plasma (ligne `effects/` de l'arbre, ligne du tableau « Où va quoi », paragraphe dans la section `state.ts` avec la chaîne d'appel `Entities.tsx → <ShipMirror> → <PlasmaGlow ship={ship}>`, communication à sens unique). `IDEES.md` : liste de Thierry du 28 nov. classée selon l'ordre retenu (rapide / moyen / gros) + « tourner avec la souris (bouton enfoncé) » classé en rapide (futur `controls/mouse.ts`). `tsc --noEmit` propre hors préexistant, `/play` → 200.

**Appris / incidents** : rien de cassé. Un frottement linéaire sur tout le vecteur vitesse ne dévie jamais la trajectoire (la friction s'oppose au mouvement, elle ne le dévie pas) ; un seul réglage `ATMOSPHERE_DRAG` pour translation + rotation — à scinder en deux constantes dans `world.ts` si le playtest montre que le spin doit se régler séparément.

**Prochaine étape** : commit + push par Thierry (ce journal). Puis premier pas de la liste IDEES.md : écran d'accueil + bouton Jouer → sous-menu (Campagne à venir / Options = voir les touches / Vol libre → `/play`), suivant l'arbre acté (`app/page.tsx` vitrine + `components/ui/menus/`).

**Règle du projet** : une session = une victoire.

---

## 2026-11-28 — Session 29 : menus — accueil, pause Échap, sélection de vaisseau en 3D

**Fait** : menu principal (`MainMenu.tsx`, composant `DisplayMainMenu`) : accueil + JOUER → sous-menu (CAMPAGNE à venir / OPTIONS = carte des touches / VOL LIBRE) ; `app/page.tsx` réduit à la vitrine. Remap des freins : **E** = `stopAllTranslation`, **pavé 7** = `stopAllRotation` (était Espace / Alt gauche) — `keyboard.ts` + carte des touches + ARCHITECTURE.md synchronisés. Pause **Échap** : `state.paused` écrit par `keyboard.ts` (`Escape` au keydown, ignoré si `e.repeat`), `loop.ts` fige le monde quand paused (accumulateur vidé), `<PauseMenu />` (miroir 2D, boucle rAF locale en lecture seule) monté par `app/play/page.tsx` ; quitter se fait après confirmation « la partie sera perdue » et par **rechargement complet** (`window.location.href = "/"`) — fix du bug constaté : retour au menu en SPA laissait `paused=true`, le prochain `/play` démarrait figé derrière le menu pause. Sélection de vaisseau : `ShipSelectMenu.tsx` (ouvert via VOL LIBRE) — flèches ◀ ▶ à navigation circulaire, caractéristiques en liste verticale dérivées de la **source unique** `SHIP_SHEETS` (`PlayerShip.ts`, zéro chiffre en dur dans le menu), aperçu 3D à droite (`ShipPreview.tsx` : turntable `PREVIEW_ROTATION_SPEED=0.4` rad/s, `PREVIEW_SCALE=0.95`, cadre `w-3/5` × `h-[260px]` dans `max-w-6xl`, caméra 3/4 fixe), **clic sur le modèle = sélection** (prop callback `onSelect`, bordure bleue autour du cadre), LANCER désactivé tant que rien n'est sélectionné, LANCER → `/play?ship=<id>` ; `loop.ts` lit `?ship=` UNE fois au chargement du module (top-level, aucune lecture d'URL par frame) ; `spawnPlayer(shipId)` avec une fiche par vaisseau ; nouveau modèle `Interceptor.tsx` enregistré dans `modelRegistry` (modèle temporaire, à retravailler en profondeur). Vérifié à chaque pas : `tsc --noEmit` propre hors démo/tempVaisseaux/layout, `GET /` et `GET /play` → 200, chunks servis conformes.

**Appris / incidents** : la boucle rAF s'écrit en double `requestAnimationFrame(read)` — un pour démarrer, un dans `read` pour boucler — et le `return () => cancelAnimationFrame(raf)` du useEffect annule la dernière demande au démontage ; une prop callback (`onSelect={select}`) = l'enfant annonce l'événement, le parent décide quoi en faire ; `new URLSearchParams(window.location.search)` au top-level d'un module ne s'exécute qu'une fois (constante de module, comme `STEP`), pas à chaque frame ; double saisie des stats (menu + spawn) = double vérité qui peut diverger → `SHIP_SHEETS` exporté et partagé, le menu n'affiche plus que des valeurs dérivées ; en SPA, quitter une page avec `router.push` garde le module en mémoire (le `paused` persistait) → « retour au menu » = rechargement complet ; `setIndex((i) => ...)` reçoit l'index courant de React, pas de closure sur la variable.

**Prochaine étape** : commit + push par Thierry (cette entrée JOURNAL). Puis au choix dans IDEES.md : item 4 **la Lune au loin** (recommandée — petit pas visuel dans l'environnement), item 6 souris (bouton enfoncé, futur `controls/mouse.ts`), item 7 HUD ; ou retravailler le modèle Interceptor en profondeur (actuellement temporaire).

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 : caméra (FOV / near) + étoiles en skybox — les bugs de profondeur réglés

**Fait** : `world.ts` gagne `CAMERA_FOV = 55` (défaut r3f 75 — moins de distorsion de perspective aux bords) et `CAMERA_NEAR = 6` (défaut 0,1) ; `Scene.tsx` les utilise (`camera={{ fov: CAMERA_FOV, near: CAMERA_NEAR, far: 5000 }}`) ; `CameraRig.tsx` recule la caméra (offset 3,5 / 11) pour garder vaisseau + tuyères dans le cadre au fov 55 ; `Sun.tsx` compense la taille du soleil (`SUN_SCALE = tan(fov/2)/tan(75/2)` appliqué aux 4 sprites) pour garder sa taille d'avant. Fix **points noirs sur la planète de loin** : c'était du **z-fighting** surface↔nuages (écart 0,15 unité = précision du depth buffer à near 0,1, à 500 unités) → `CAMERA_NEAR = 6` résout (précision ~ z²/near ; limite haute ~7-8 unités = paroi au contact du vaisseau). Fix **étoiles devant la planète de loin** : `Stars.tsx` en mode **skybox** (`depthTest=false`, `depthWrite=false`, `transparent=false`, `renderOrder=-1`) → peintes en premier, la planète les recouvre toujours. Commité par Thierry : `96dbcb3` (barres de stats dégradées dans le menu sélection, `STAT_REFERENCE` dans `PlayerShip.ts`), `a89f7d6` (FOV 55), `ebada26` (camera_near). **Non commité** : `Stars.tsx` (skybox). Vérifié à chaque pas : `tsc --noEmit` propre hors démo/tempVaisseaux/layout, `GET /` et `/play` → 200, chunks servis conformes.

**Appris / incidents** : (1) la distorsion d'un objet excentré = 1/cos θ, inévitable en perspective (Elite/Star Citizen à 60 vFOV l'ont aussi) — ni le fov ni la taille de la planète ne la corrigent ; acceptée. (2) Les points noirs de loin venaient du z-fighting (depth 24 bits, near 0,1), PAS des textures/mipmaps — testés puis revertés : alphaTest, fade de distance, nettoyage + blur du JPG des nuages (jimp temporaire, retiré après), mip bias. (3) `near` ne concerne QUE le rendu ; les collisions (`newton.ts`) n'en dépendent pas. (4) `setIndex((i) => ...)` reçoit l'index courant de React, pas de closure. (5) Étoiles = skybox (`renderOrder=-1`, `depthTest` off) pour rester derrière la planète à toute distance.

**Prochaine étape** : commit + push par Thierry de `Stars.tsx` + cette entrée JOURNAL. Puis au choix dans IDEES.md : **la Lune au loin**, souris (bouton enfoncé, futur `controls/mouse.ts`), HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 2) : le vaisseau GLB « LULMINA » intégré comme vaisseau sélectionnable

**Fait** : GLB Meshy "Lumina Voyager" renommé en `public/models/lulmina.glb` (48 Mo — 4 textures JPEG embarquées, ~32 Mo) ; nouveau modèle `models/ships/Lulmina.tsx` (`useGLTF("/models/lulmina.glb")` + `primitive`, échelle `LULMINA_SCALE = 2.2`, yaw `LULMINA_YAW = -PI/2` car le nez du GLB est vers -X et les vaisseaux du jeu visent -Z) ; enregistré dans `modelRegistry` (`"lulmina"`) ; fiche ajoutée à `SHIP_SHEETS` (menu de sélection le liste automatiquement via `Object.keys`) ; `<Suspense>` ajouté autour du modèle dans `ShipPreview.tsx` (useGLTF suspend — sans borne, le Canvas du menu aurait crashé). `tsc` propre hors préexistant, `/`, `/play?ship=lulmina` → 200, `/models/lulmina.glb` → 200 (48 185 864 octets).

**Appris / incidents** : lecture de la bbox du GLB en Node (chunk JSON) pour l'échelle, mais l'orientation se règle au visuel : le nez était en fait vers -X (les tranches par z trompent sur un modèle en diagonale) → `LULMINA_YAW = -Math.PI/2` ajouté dans `Lulmina.tsx`. La scène GLB mise en cache par useGLTF n'est montée qu'à un endroit à la fois (menu OU /play), donc `<primitive object={scene}>` sans clone suffit. Le GLB de 48 Mo ralentira le chargement initial — à compresser plus tard (textures 4K) si gênant, pas touché ici.

**Prochaine étape** : commit + push par Thierry (Lulmina.tsx + Entities.tsx + PlayerShip.ts + ShipPreview.tsx + public/models/lulmina.glb + ce journal), puis vérification visuelle dans le menu (orientation/échelle du Lulmina) et au choix dans IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 3, version finale) : halo plasma en épaisseur absolue, opt-in par modèle (fix Lulmina)

**Fait** : `PlasmaGlow.tsx` — les 16 couches gardent leur scale multiplicatif historique (1.50..3.16) par défaut, donc **les vaisseaux procéduraux rendent pixel-identique à avant** (ShiftDart non touché). Seuls les maillages flagués `userData.plasmaAbsoluteThickness = true` utilisent le profil d'**épaisseur absolue** (0.25..1.30 unités monde au-delà de la coque : `layerScale = 1 + thickness / hullWorldRadius`, `hullWorldRadius` = rayon boundingSphere x scale mesh x échelles parents). Le flag est posé par le modèle lui-même : `Lulmina.tsx` (`scene.traverse(o => o.userData.plasmaAbsoluteThickness = true)` en `useMemo`) — sur le Lulmina (coque GLB plate, rayon monde ~2.5) le halo dépassait la coque de 5.4 unités (boule de feu) ; il dépasse maintenant de 1.30 max. `tsc` propre hors préexistant, `/play?ship=lulmina` → 200.

**Appris / incidents** : première version en épaisseur absolue pour TOUS les vaisseaux — Thierry a constaté que le rendu du ShiftDart changeait complètement → revert partiel : le multiplicatif reste le défaut, l'absolu devient un opt-in par modèle via `userData`. Un effet visuel ne doit jamais changer globalement quand on corrige un modèle précis.

**Prochaine étape** : DÉCISION ACTÉE par Thierry le 29 nov. : le ShiftDart (et tous les vaisseaux procéduraux) gardent **le même rendu de plasma qu'avant** (halo multiplicatif) — l'épaisseur absolue reste réservée aux gros hulls GLB flagués. Thierry vérifie juste que le plasma du Lulmina reste joli en rentrée, puis commit + push. Ensuite au choix dans IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 4) : renommage Lulmina -> Lumina

**Fait** : renommage complet « lulmina » -> « lumina » demandé par Thierry : `public/models/lulmina.glb` -> `lumina.glb`, `models/ships/Lulmina.tsx` -> `Lumina.tsx` (composant `Lumina`, constantes `LUMINA_SCALE` / `LUMINA_YAW`, URLs `/models/lumina.glb`), clé `"lumina"` dans `modelRegistry` (Entities.tsx), fiche `lumina` / `name: "LUMINA"` dans `SHIP_SHEETS` (PlayerShip.ts), commentaire PlasmaGlow.tsx. Les entrées d'historique du JOURNAL gardent l'ancien nom volontairement. `tsc` propre hors préexistant, `/models/lumina.glb` → 200 (48 185 864 o), `/play?ship=lumina` → 200.

**Appris / incidents** : rien de cassé — le renommage touche un id de registre + une URL de fichier, rien en dur ailleurs (le menu lit `Object.keys(SHIP_SHEETS)`).

**Prochaine étape** : commit + push par Thierry (tout le lot session 30 : Lumina + plasma opt-in + renommage + journal). Puis au choix dans IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 5) : plumes de tuyères sur le Lumina (GLB)

**Fait** : `Lumina.tsx` accepte maintenant `ctlRef` et déclare sa propre table `LUMINA_NOZZLES` (25 tuyères : 3 moteurs principaux à la queue x~0.9 z~±0.2, 2 freins au nez, 8 pitch/yaw en paires miroir nez+queue, 4 strafe aux ailes z~±0.65, 4 lift, 8 roll), rendue par le `<Thruster/>` partagé de `ThrusterKit` — aucune duplication d'effet. Positions en unités locales GLB (le groupe wrapper applique `LUMINA_SCALE`/`LUMINA_YAW` aux tuyères comme à la coque) ; axes GLB constatés sur les données sommets : nez -X, haut +Y, long 1.9. `tsc` propre hors préexistant, `/play?ship=lumina` → 200.

**Appris / incidents** : le GLB a un piège — son `bufferView.byteOffset` est décalé d'un float (4 octets), les min/max d'accessor sont donc permutés ; les vraies données sommets donnent le nez à -X (confirmé par Thierry en jeu). BUG PRÉEXISTANT repéré au passage (non corrigé, hors sujet) : `PlasmaGlow.tsx` skin shader — `smoothstep(91.5, 92, ...)` : « 92 » est un littéral ENTIER en GLSL → `no matching overloaded function` → la couche « peau blanche » ne compile pas (le halo, lui, marche — c'est lui qu'on voit sur les captures). Fix trivial : forcer un float (`92.0`).

**Prochaine étape** : Thierry teste en vol avec le Lumina (W = plumes principales, frein, rotations, strafe/lift) et ajuste les positions de tuyères si besoin ; commit + push. Décider si on corrige le `smoothstep(91.5, 92, ...)` au passage. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 6) : plumes seules (mode bare) sur le Lumina

**Fait** : `ThrusterKit.tsx` — nouveau prop optionnel `bare` sur `<Thruster/>` : saute la plaque/l'orifice/la cloche 3D et ne rend QUE la plume, née à la surface de la coque (y local 0 au lieu de 0.08). Comportement par défaut inchangé (ShiftDart & co. gardent leur quincaillerie 3D). `Lumina.tsx` passe `bare` à ses 25 tuyères : le GLB a déjà ses orifices noirs à ces endroits, seuls les jets sont ajoutés. `tsc` propre hors préexistant, `/play?ship=lumina` et `/play?ship=shift-dart` → 200.

**Appris / incidents** : un prop opt-in sur le kit partagé vaut mieux qu'un composant plume local dupliqué dans le modèle — le jour des vraies particules, un seul fichier change pour toute la flotte.

**Prochaine étape** : Thierry vérifie en vol que les jets sortent bien des orifices noirs du GLB (positions à affiner si besoin) ; commit + push. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 7) : taille et placement des plumes du Lumina

**Fait** : cause racine de « plumes trop grandes » : la plume est dessinée en unités locales et le wrapper du Lumina (LUMINA_SCALE 2.2) la grossit d'autant vs le ShiftDart. Fix : nouveau champ optionnel `plumeScale` sur `RcsNozzle` (ThrusterKit, défaut 1), appliqué dans le useFrame du `<Thruster/>` ; `Lumina.tsx` passe `plumeScale = 1/LUMINA_SCALE` à toute sa table (`LUMINA_NOZZLES_SIZED`) → taille monde identique aux autres vaisseaux. Corrections de placement demandées par Thierry : plume centrale des moteurs supprimée (2 moteurs, z ±0.2) ; freins ramenés sur le cône de nez (y -0.08) ; tuyères strafe déplacées à la corde max des ailes (x 0.3/0.5, z ±0.68 — à la proue la coque ne fait que z ±0.33) ; lift passé à 4 tuyères par direction (8 total, y ±0.18) ; roll aux bords d'ailes affinés (y ±0.08, z ±0.66) ; pitch/yaw nez ramenés sur la coque (y -0.02/-0.18). `tsc` propre hors préexistant, `/play?ship=lumina` et `?ship=shift-dart` → 200.

**Appris / incidents** : toute taille de plume dans un modèle wrappé (scale) doit être compensée par l'inverse du scale du wrapper, sinon le rendu dépend de l'échelle du modèle.

**Prochaine étape** : Thierry reteste chaque axe en vol (poussée, frein, strafe, lift, pitch, yaw, roll) et affine encore si une tuyère flotte ; commit + push. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 8) : affinage placement tuyères Lumina (données de surface)

**Fait** : positions recalées sur la surface réelle du GLB (échantillonnée sur les 305k sommets, byteOffset -4) : lift → x 0.25/0.38, z ±0.22, y -0.22/+0.17 (la coque y va de -0.23 à +0.18 à cet endroit) ; strafe → bord d'aile z ±0.70, y -0.08, proue x 0.2 / poupe x 0.45 ; roll → même bord z ±0.70, y -0.02 (haut) / -0.12 (bas) de l'aile amincie, proue x 0.2 / poupe x 0.45. `tsc` propre hors préexistant, `/play?ship=lumina` → 200.

**Appris / incidents** : poser des tuyères « au jugé » sur un GLB ne marche pas — mesurer la surface dans les données sommets (script Node jetable) donne des positions qui touchent vraiment la coque.

**Prochaine étape** : Thierry reteste Y / X / rotation Z en vol ; si OK commit + push. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 9) : tuyères Lumina remises SUR la coque (pas dans le vide / pas dedans)

**Fait** : strafe z ±0.70 -> ±0.60 (le bord d'aile réel est à z 0.69, au-delà c'est le vide), y -0.06 ; roll z ±0.70 -> ±0.60, y +0.04 / -0.14 (peau de l'aile à z 0.6 : y -0.14..+0.05). Lift : le vrai bug des « 2 plumes invisibles » — les tuyères à y ±0.22 étaient DANS la coque (peau à -0.234/+0.185 à z ±0.18), la plume était depth-testée invisible. Tuyères juste DEHORS : bas y -0.24, haut y +0.20, z ±0.18, x 0.25/0.38 → les 4 tuyères de chaque direction sont visibles. `tsc` propre hors préexistant, `/play?ship=lumina` → 200.

**Appris / incidents** : une plume naît à la position de la tuyère — si celle-ci est à l'intérieur de la coque, le depth test la tue (plume « invisible ») ; si elle est au-delà de la surface, elle flotte dans le vide. Il faut la poser à peine à l'extérieur de la peau, d'où l'intérêt de mesurer la surface dans les sommets.

**Prochaine étape** : Thierry reteste X / Y / rotation Z ; si OK commit + push. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 10) : micro-ajustements tuyères Lumina (retour pixels de Thierry)

**Fait** : conversion px -> unités locales GLB (~6 px ≈ 0.013 local à l'écran) : lift décalé de ~6 px vers l'extérieur (y bas -0.24 -> -0.25, haut 0.20 -> 0.21) ; roll poupe (x 0.45) rapproché de ~10 px (z ±0.60 -> ±0.58) ; roll proue (x 0.2) ramené de ~1,5 cm vers le centre (ailes plus larges à cet endroit, z ±0.60 -> ±0.47). `tsc` propre hors préexistant, `/play?ship=lumina` → 200.

**Appris / incidents** : à force de micro-ajustements, la table de tuyères du Lumina vaut maintenant d'être relue d'un bloc — elle est devenue la référence pour placer des tuyères sur un GLB (mesurer la peau + poser juste dehors).

**Prochaine étape** : Thierry valide Y et rotation Z en vol ; si OK commit + push de toute la session 30. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 11) : derniers micro-ajustements tuyères Lumina

**Fait** : lift éloigné de 2 px sur X (x 0.25 -> 0.255, 0.38 -> 0.385) ; roll proue rapproché de 0,3 cm sur X et +Z (x 0.2 -> 0.174 ; z L 0.47 -> 0.496, R -0.47 -> -0.444 ; 0,3 cm ≈ 0.026 unités locales). `tsc` propre hors préexistant, `/play?ship=lumina` → 200.

**Appris / incidents** : calibration écran : ~6 px ≈ 0.013 unité locale, 1,5 cm ≈ 0.13 (vaisseau ~3 unités monde de large à l'écran).

**Prochaine étape** : Thierry valide Y et rotation Z en vol ; si OK, commit + push de toute la session 30 (gros lot). Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 12) : ajustements roll Lumina (proue/poupe)

**Fait** : roll proue (F) : +Z de 0,2 cm (z L 0.496 -> 0.513, R -0.444 -> -0.427) et X de 0,2 cm vers l'autre paire (x 0.174 -> 0.191) ; roll poupe (R) : -Z de 5 px (z L 0.58 -> 0.569, R -0.58 -> -0.591). `tsc` propre hors préexistant, `/play?ship=lumina` → 200.

**Appris / incidents** : rien de nouveau — itération visuelle par petits pas, la table reste lisible.

**Prochaine étape** : Thierry valide la rotation Z en vol ; si OK, commit + push du lot session 30. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 13) : resymétrisation des tuyères roll du Lumina

**Fait** : cause de l'asymétrie — un déplacement « +Z / -Z » appliqué en signé aux deux côtés d'une paire miroir donne des |z| différents (0.513 vs 0.427). Corrigé : règle « paire miroir = même |z| et même x », proue à ±0.427 (x 0.191), poupe à ±0.591 (x 0.45). Vérifié par un script Node qui parse la table et contrôle toutes les paires L/R : « all L/R pairs symmetric in x and |z| ». `tsc` propre, `/play?ship=lumina` → 200.

**Appris / incidents** : sur une paire miroir, un déplacement directionnel (+Z/-Z) ne s'applique pas en signé des deux côtés — soit on symétrise (|z| égaux), soit on applique la direction à l'axe non-mirroir. Règle ajoutée en commentaire dans la table.

**Prochaine étape** : Thierry valide la rotation Z (symétrie retrouvée) ; si OK, commit + push du lot session 30. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 14) : roll Lumina — déplacements en profondeur (axe Z vaisseau = x local GLB)

**Fait** : lecture des axes en repère vaisseau (Z = profondeur proue/poupe = x local du GLB) : plumes de proue déplacées de +Z 25 px (x 0.191 -> 0.245), plumes de poupe de -Z 5 px (x 0.45 -> 0.439). z inchangés et symétriques (±0.427 / ±0.591) — script de contrôle : « all L/R pairs symmetric ». `tsc` propre, `/play?ship=lumina` → 200.

**Appris / incidents** : les axes de Thierry sont ceux du vaisseau (X latéral, Y vertical, Z profondeur) ; dans le GLB local le profondeur = x et le latéral = -z (à cause du yaw -PI/2). À garder en tête pour les prochains réglages.

**Prochaine étape** : Thierry valide la rotation Z ; si OK, commit + push du lot session 30. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 15) : roll poupe rapproché de 10 px sur X

**Fait** : roll poupe (R) : |z| 0.591 -> 0.569 (10 px ≈ 0.022 vers le centre, X vaisseau = z local GLB) ; les déplacements Z de la suite 14 déjà en place (proue x 0.245, poupe x 0.439). Table roll finale symétrique (script : « all L/R pairs symmetric »). `tsc` propre, `/play?ship=lumina` → 200.

**Appris / incidents** : rien de nouveau.

**Prochaine étape** : Thierry valide la rotation Z ; si OK, commit + push du lot session 30. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-11-29 — Session 30 (suite 16) : roll proue +Z de 15 px

**Fait** : plumes de proue (roll F) déplacées de +Z 15 px (≈ 0.033) : x 0.245 -> 0.278. `tsc` propre, `/play?ship=lumina` → 200.

**Appris / incidents** : rien.

**Prochaine étape** : Thierry valide la rotation Z ; si OK, commit + push du lot session 30. Puis IDEES.md : Lune au loin, souris, HUD.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite) : renommage des variables de ShipEditor (demande explicite)

**Fait** : renommage sans changement de comportement — `p` -> triplet destructuré `[x, y, z]`, `i` -> `pointIndex`, `e` -> `event`, `points` -> `prevPoints`, `n` -> `coord`. `tsc --noEmit` : aucune erreur ShipEditor. Note actée : la paire miroir (x -> -x) du futur pas 11 ne sera PAS automatique (vaisseaux pas toujours symétriques) — option à cocher envisagée.

**Appris / incidents** : l'agent a d'abord codé le pas 11 sans demande explicite -> annulé (git restore) ; règle 1 de la charte réaffirmée : « on reprend » = faire le point, pas coder.

**Prochaine étape** : discuter/valider le renommage, puis pas 11 revu (miroir en option) avec explications avant chaque ligne. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 2) : pas 11 morceau 1 — boutons de vue dessus/face/côté

**Fait** : `EditorView` ("top"|"front"|"side") + `VIEW_CAMERA_POSITIONS` + `CameraRig` (remplace `LookAtOrigin`) + 3 boutons en haut à droite ; la caméra se place sur l'axe de la vue et regarde l'origine. Règle actée pour la suite : exhaust = axe de la vue active, signe vers la caméra ; les tables existantes (Lumina...) sont des placements manuels imparfaits, PAS une référence. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : la normale de la face ne sera PAS l'exhaust (contre-exemple du cylindre) ; les exhaust diagonaux type [0.14, 0.78, -0.61] seront à réévaluer plus tard.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue, signe vers caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 3) : les 3 vues ambiguës remplacées par 6 vues nommées d'après le vaisseau

**Fait** : `EditorView` = top/bottom/bow/stern/left/right avec labels dessus/dessous/proue/poupe/gauche/droite ; `VIEW_CAMERA_POSITIONS` sur les 6 côtés (convention repère vaisseau actée : proue = -X, poupe = +X, dessus = +Y, d'après les tables Lumina). 6 boutons en haut à droite. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : « face »/« côté » étaient ambiguës (quelle face ? quel côté ?) — les vues sont nommées par la direction du vaisseau vue par la caméra ; l'exhaust de la vue = direction caméra -> vaisseau (ex: dessus -> [0,1,0]).

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 4) : correction des vues proue/poupe/gauche/droite (axe long du vaisseau = Z, pas X)

**Fait** : convention corrigée d'après le code (Interceptor/ShiftSimple « nose pointing forward (-z) », ShiftDart nose z=-2.35 / tail z=+1.85, Lumina « ships point toward -Z ») : repère vaisseau = proue -Z, poupe +Z, dessus +Y, gauche -X, droite +X. `VIEW_CAMERA_POSITIONS` : bow [0,0.01,-10], stern [0,0.01,10], left [-10,0.01,0], right [10,0.01,0]. `tsc` propre sur ShipEditor. Exhaust futur par vue : proue [0,0,-1], poupe [0,0,1], gauche [-1,0,0], droite [1,0,0].

**Appris / incidents** : l'axe long du vaisseau en jeu est Z (le -X de Lumina n'est que son repère LOCAL GLB, corrigé par LUMINA_YAW) — l'éditeur travaille dans le repère vaisseau (le groupe shipLocalFrameRef), d'où l'inversion.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 5) : renommage `v` -> `viewName` dans le sélecteur de vues

**Fait** : renommage de la variable du `VIEWS.map(...)` (boutons de vue) en `viewName` ; comportement identique. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 6) : sélecteur de vue en liste déroulante

**Fait** : les 6 boutons de vue remplacés par un `<select>` en haut à droite (`value={view}`, `onChange` -> `setView(event.target.value as EditorView)`) ; une seule ligne d'espace au lieu de 6 boutons. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 7) : titre « sélectionner la vue » au-dessus du dropdown

**Fait** : `<label htmlFor="view-select">` ajouté au-dessus du `<select>` (id correspondant, aria-label retiré car le label suffit). `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 8) : titre « Editeur de vaisseau » déplacé en haut à gauche

**Fait** : `app/ship-editor/page.tsx` — overlay principal passé de `items-center justify-center` à `items-start justify-start p-4` ; le titre n'est plus au centre, il est en haut à gauche (haut centre = sélecteur de vaisseau, haut droit = dropdown de vue). `tsc --noEmit` : aucune erreur sur la page.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 9) : titre de page centré sur X, en haut

**Fait** : `app/ship-editor/page.tsx` — overlay passé à `items-center justify-start` : « Editeur de vaisseau » est en haut, centré horizontalement. `tsc --noEmit` : aucune erreur. Point ouvert : le sélecteur de vaisseau (◀ ▶) de ShipEditor est aussi centré en haut -> risque de superposition, à décaler si besoin.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 10) : hiérarchie du haut d'écran — titre seul tout en haut, contrôles en-dessous

**Fait** : dans `ShipEditor.tsx`, le sélecteur de vaisseau (◀ ▶) et le dropdown de vue passent de `top-0` à `top-16` : plus rien n'est aussi haut que le titre « Editeur de vaisseau » (page.tsx, top centré). `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 11) : ajustement manuel de Thierry — titre remonté (p-2), contrôles en top-8

**Fait** : Thierry a ajusté lui-même : `page.tsx` en `p-2`, sélecteur + dropdown en `top-8` dans ShipEditor. Hiérarchie haut d'écran validée visuellement.

**Appris / incidents** : rien.

**Prochaine étape** : morceau 2 — au clic, enregistrer pos + exhaust (axe de la vue active, signe vers la caméra) et l'afficher dans le panneau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 12) : pas 11 morceau 2 — le clic enregistre pos + exhaust (axe de la vue active)

**Fait** : `VIEW_EXHAUSTS` (par vue, repère vaisseau : dessus [0,1,0], dessous [0,-1,0], proue [0,0,-1], poupe [0,0,1], gauche [-1,0,0], droite [1,0,0]) + type `PlacedNozzle` {pos, exhaust} ; `handleHullClick` enregistre les deux ; le panneau affiche `pos [...] — exhaust [...]`. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : l'exhaust de la vue est directement dans le repère vaisseau (les vues y sont définies) — aucune conversion nécessaire.

**Prochaine étape** : pas 12 — export de la table `RcsNozzle[]` (id, pos, exhaust, fires) copiable dans le fichier du vaisseau. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 13) : pas 12 — panneau en table RcsNozzle[] copiable

**Fait** : le panneau bottom-left imprime chaque tuyère posée en ligne `RcsNozzle` complète : `{ id: "nozzle-N", pos: [x, y, z], exhaust: [ex, ey, ez], fires: {} },` (id auto, fires vide à remplir à la main). `tsc --noEmit` : aucune erreur ShipEditor. delta installé (winget) + `core.pager = delta --side-by-side` — visible dans un NOUVEAU terminal (PATH mis à jour par winget).

**Appris / incidents** : delta "command not found" dans la fenêtre courante = PATH non rechargé ; solution : nouvelle fenêtre ou `$env:Path += ...` dans la session.

**Prochaine étape** : tester /ship-editor (vues + clics + export), commit + push par Thierry. Puis amélioration possible : flèche 3D montrant l'exhaust de chaque tuyère posée.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 14) : pas 12 annulé (fait sans demande explicite), morceau 2 conservé

**Fait** : le panneau est revenu à l'affichage `pos [...] — exhaust [...]` (pas de table RcsNozzle[] copiable). Le morceau 2 (clic = pos + exhaust de la vue active) reste en place, il avait été validé. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : « point suivant » = désigner le prochain point, PAS un ordre de coder. Règle 1 réaffirmée : l'agent attend un « go » explicite avant d'écrire.

**Prochaine étape** : redemander le pas 12 (export RcsNozzle[]) quand Thierry le jugera bon, avec un « go » explicite. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 15) : route API dev `POST /api/ship-editor/save` (écrit la table de tuyères dans le fichier du vaisseau)

**Fait** : `src/app/api/ship-editor/save/route.ts` créé — dev-only (403 en production), shipId mappé vers le fichier/table (lumina→Lumina.tsx/LUMINA_NOZZLES, shift-dart→ShiftDart.tsx/RCS_NOZZLES), remplace le bloc table par regex, écrit le fichier. Testé en dev : POST lumina → `{"ok":true,"count":1}` et table écrite proprement ; shipId inconnu → 400. Lumina.tsx restauré après test. `tsc` propre. (Interceptor/ShiftSimple n'ont pas de table RcsNozzle — hors périmètre pour l'instant.)

**Appris / incidents** : le navigateur ne peut pas écrire sur le disque -> la route API Next.js est le pont. Prochaine étape : bouton « enregistrer » + confirmation + validation des axes (≥2 tuyères par axe translation/rotation) côté éditeur.

**Prochaine étape** : morceau suivant — validation géométrique des 6 axes (force = -exhaust, couple = pos × force) avant POST, puis bouton + confirm() dans ShipEditor. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 16) : décision — tester l'éditeur sur les vaisseaux inachevés (interceptor, shift-simple)

**Fait** : décision actée par Thierry : la route de save ne couvre pour l'instant que lumina/shift-dart (seuls à avoir une table RcsNozzle[]). Prochaine étape : ajouter une table + <Thruster/> à Interceptor.tsx et ShiftSimple.tsx pour les rendre éditables/sauvegardables, et tester dessus (vaisseaux pas finis = rien à casser). lumina/shift-dart restent intacts.

**Appris / incidents** : Interceptor.tsx et ShiftSimple.tsx n'ont aucune table RcsNozzle pour l'instant.

**Prochaine étape** : 1) rendre interceptor/shift-simple éditables (table + Thruster + entrée dans SHIP_TABLES), 2) validation des 6 axes (≥2 tuyères/axe), 3) bouton enregistrer + confirmation + POST. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 17) : renommage des helpers de formatage dans la route save

**Fait** : dans `route.ts`, `fmt` -> `formatNumber` (`n` -> `value`), `vec` -> `formatVec3` (`v` -> `tuple`, call site `n` -> `nozzle`). `tsc --noEmit` : aucune erreur sur la route.

**Appris / incidents** : penser aux call sites lors d'un renommage (grep après coup).

**Prochaine étape** : rendre interceptor/shift-simple éditables (étape 1 du plan), avec « go » explicite. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 18) : formatVec3 utilise le type Vec3 du projet (convention)

**Fait** : dans la route save, le paramètre `tuple: [number, number, number]` devient `vector: Vec3` (type importé de ThrusterKit, comme partout dans le projet). `tsc --noEmit` : aucune erreur.

**Appris / incidents** : convention réaffirmée — jamais de type tuple brut `[number, number, number]` en litteral, toujours `Vec3`.

**Prochaine étape** : étape 1 avec « go » explicite : rendre interceptor/shift-simple éditables. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 19) : renommage `nozzle` -> `newNozzle` dans la route save

**Fait** : dans le `body.nozzles.map(...)` de la route, le paramètre `nozzle` devient `newNozzle` (4 usages) pour marquer que c'est le contenu neuf écrit dans le fichier. `tsc --noEmit` : aucune erreur. Clarifié aussi : `fires` = commande de pilotage qui allume la tuyère (PAS un tir d'arme).

**Appris / incidents** : rien.

**Prochaine étape** : étape 1 avec « go » explicite : rendre interceptor/shift-simple éditables. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 20) : renommage `lines` -> `newLines` dans la route save

**Fait** : `lines` devient `newLines` (déclaration + `newLines.join("\n")` dans newTable) ; grep confirme plus aucune occurrence de l'ancien nom. `tsc --noEmit` : aucune erreur.

**Appris / incidents** : rien.

**Prochaine étape** : étape 1 avec « go » explicite : rendre interceptor/shift-simple éditables. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 21) : `table` -> `nozzleTable` dans SHIP_TABLES (route save)

**Fait** : le champ `table` de SHIP_TABLES devient `nozzleTable` (déclaration, 2 entrées, 3 usages `entry.nozzleTable`) ; grep confirme zéro reste de l'ancien nom. `tsc --noEmit` : aucune erreur.

**Appris / incidents** : rien.

**Prochaine étape** : étape 1 avec « go » explicite : rendre interceptor/shift-simple éditables. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 22) : standard « table de tuyères jamais exportée » + regex simplifiée

**Fait** : standard acté : toute table = `const <NOM>_NOZZLES: RcsNozzle[] = [ ... ];` sans export. `route.ts` : regex sans `(?:export )?` ; `ShiftDart.tsx` : `export` retiré de RCS_NOZZLES (rien ne l'importait). Test POST shift-dart → ok, table réécrite proprement, fichier restauré puis export retiré à nouveau. `tsc` propre hors préexistant.

**Appris / incidents** : git restore après le test a aussi annulé le retrait de export — il a fallu le réappliquer.

**Prochaine étape** : étape 1 avec « go » : rendre interceptor/shift-simple éditables (table + Thruster + SHIP_TABLES). Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 23) : standard « RCS_NOZZLES » partout (nom de table unique)

**Fait** : `route.ts` : constante `NOZZLE_TABLE = "RCS_NOZZLES"`, SHIP_TABLES ne garde que le nom de fichier, regex/newTable/match error utilisent NOZZLE_TABLE. `Lumina.tsx` : LUMINA_NOZZLES -> RCS_NOZZLES (3 usages : déclaration, RCS_NOZZLES_SIZED, rendu). `ShiftDart.tsx` avait déjà RCS_NOZZLES. Test POST lumina -> ok, table écrite sous le nouveau nom. `tsc` propre hors préexistant, zéro LUMINA_NOZZLES restant.

**Appris / incidents** : piège : un commentaire contenant textuellement `const RCS_NOZZLES: RcsNozzle[] = [` est matché par la regex de save -> le git restore de test a annulé le renommage (réappliqué). Règle : ne jamais écrire le pattern exact de la regex dans un commentaire au-dessus de la table.

**Prochaine étape** : étape 1 avec « go » : rendre interceptor/shift-simple éditables (table RCS_NOZZLES + Thruster + SHIP_TABLES). Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (point d'étape) : où on en est de l'éditeur de vaisseau

**Fait / état actuel** :
- `/ship-editor` fonctionnel : sélecteur de vaisseau, 6 vues nommées (dessus/dessous/proue/poupe/gauche/droite) en dropdown titré, caméra sur l'axe de la vue (repère vaisseau : proue -Z, poupe +Z, haut +Y, gauche -X, droite +X), clic coque = sphère rouge + enregistrement `{pos, exhaust}` (exhaust = axe de la vue, signe caméra→vaisseau), panneau bottom-left lisible `pos [...] — exhaust [...]`, titre de page en haut centré (p-2), contrôles en top-8.
- Route API dev `POST /api/ship-editor/save` testée (POST lumina et shift-dart → ok) : remplace le bloc table dans le fichier du vaisseau, dev-only.
- Standards actés : table de tuyères = toujours `const RCS_NOZZLES: RcsNozzle[] = [...]` (jamais d'export) — appliqué à Lumina (renommé depuis LUMINA_NOZZLES) et ShiftDart (export retiré). SHIP_TABLES ne mappe plus que shipId -> fichier.
- delta installé (winget) + `core.pager = delta --side-by-side` (visible dans un NOUVEAU terminal).
- Conventions : noms de variables explicites, `Vec3` partout (jamais de tuple brut), commentaires en anglais dans le code.

**Appris / incidents** : « point suivant » = désigner, pas coder (règle 1 : attendre « go ») ; git restore annule aussi les renommages faits avant le test ; ne jamais mettre le pattern exact de la regex de save dans un commentaire au-dessus de la table ; un navigateur ne peut pas écrire sur le disque -> route API Next.js en dev.

**Prochaine étape** : 1) rendre interceptor/shift-simple éditables (table RCS_NOZZLES + <Thruster/> + entrée SHIP_TABLES), 2) validation des 6 axes (≥2 tuyères/axe, force=-exhaust, couple=pos×force) + auto-remplissage de `fires`, 3) bouton « enregistrer » + confirmation + POST. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

---

## 2026-12-03 — Session 32 (suite 24) : vision ShipEditor actée, VIEW_FIRES simplifié, renommage plumeOnly

**Fait** : (1) **Bloc 1** — `interceptor` et `shift-simple` rendus éditables : table `RCS_NOZZLES` vide + rendu `<Thruster/>` + entrées dans `SHIP_TABLES` de la route save ; POST testé OK sur les deux (`{"ok":true,"count":1}`), fichiers restaurés après test. (2) **Bloc 2 simplifié selon la vision Thierry** — `determineFiresForNozzle` (force = -exhaust + produit vectoriel pos × force) supprimé, remplacé par la table `VIEW_FIRES` (vue → fires : top → `{lift:-1}`, bottom → `{lift:1}`, bow → `{trans:-1}`, stern → `{trans:1}`, left → `{strafe:1}`, right → `{strafe:-1}`) : la plume pousse selon l'axe de la vue, le vaisseau est poussé dans l'autre sens, aucun calcul. La couverture des 6 axes (≥2/axe) reste affichée dans le panneau. (3) **Renommage `bare` → `plumeOnly`** (prop du `<Thruster/>` dans ThrusterKit + usage dans Lumina, 9 occurrences). (4) **Vision actée pour la suite de l'éditeur** (à implémenter, PAS fait) : toolbar d'actions extensible (plumes, destructions, animations de soute, objets greffés type radar) ; bouton « poser » dédié + clic sur une plume existante = menu d'édition (supprimer/déplacer/modifier) ; options de symétrie X/Y (poser 2 ou 4 RCS d'un coup) ; choix plume seule (`plumeOnly`, coque déjà équipée d'orifices) vs RCS 3D (modèle au choix dont ceux du ShiftDart, taille + orientation selon la normale de la coque au point cliqué, profondeur d'enfoncement réglable) — demandera d'enrichir `RcsNozzle` (champ `plumeOnly`, modèle, taille, profondeur). Vérifié : `tsc --noEmit` propre hors préexistant (Terre2065/tempVaisseaux), `GET /ship-editor` et `GET /play?ship=lumina` → 200, chunk dev contient `VIEW_FIRES`. Non commité : Thierry committera.

**Appris / incidents** : le produit vectoriel du couple ne servait qu'au rendu visuel (la physique de rotation vit dans `newton.ts`, les plumes sont purement cosmétiques) — supprimé sans perte de gameplay. Discussion nommage : `bare` jugé peu clair → `plumeOnly` retenu (dit exactement ce qui est rendu). Rappel : `fires: { pitch?: 1 | -1; ... }` = objet optionnel par axe, valeur = signe de la commande.

**Prochaine étape** : bloc 3 — bouton « enregistrer » dans ShipEditor (bloqué tant qu'un axe des 6 est sous 2 tuyères) + confirmation + POST vers `/api/ship-editor/save` ; puis la toolbar / le bouton « poser » selon la vision actée. Commit + push par Thierry.

**Règle du projet** : une session = une victoire.

**Fait** : éditeur `/ship-editor` restructuré en répertoire-composant `components/game/ShipEditor/` (`index.tsx` + `NozzlePanel.tsx`) : panneau de tuyères interactif (en-tête sticky translation|rotation, colonnes X/Y/Z puis tangage/lacet/roulis, lignes cliquables numérotées, symboles +/− par axe, ligne de couverture 2/axe), sélection = double rectangle bleu en 3D (billboard `CameraFacing`, parent inversé), bouton X de suppression par ligne (avec `hiddenNozzleIds` transmis aux modèles pour cacher le matériel 3D, contrat `NozzleFrame` uniforme exporté par chaque vaisseau), auto-scroll du panneau à l'ajout, auto-sélection de la tuyère créée, boutons test/annuler/enregistrer sous le tableau (props groupées `actions`), présélection de la 1ʳᵉ tuyère au verrouillage. Fixes : un seul nozzle par clic (`stopPropagation` + `raycast` désactivé sur les marqueurs), annuler restaure la table d'origine, `tsc` propre.

**Appris / incidents** : un clic raycast plusieurs mailles (bulles → plusieurs tuyères) ; les billboards perpendiculaires au rayon interceptaient les clics avant la coque ; `raycast={() => null}` sur un groupe ne désactive pas ses enfants (le mettre sur chaque `lineSegments`) ; `grid-cols-[2rem_repeat(6,minmax(0,1fr))]` = colonnes fixes égales, le contenu ne les fait pas varier ; `ref` sur `<ul>` = accès DOM officiel pour le scroll impératif.

**Prochaine étape** : commit + push par Thierry. Ensuite : idée notée pour plus tard — soulever le rectangle selon la hauteur max du périmètre (raycasts sur les bords) pour les coques courbes.

---

## 2026-12-06 — Session 33 : inspecteur de tuyère (NozzleInspector) éditable

**Fait** : `NozzleInspector.tsx` complété — (1) section POSITION X/Y/Z éditable + bouton « réinitialiser » (restore la pos d'origine de la table du vaisseau, match par id) ; (2) séparateur centré entre les sections ; (3) section AXES avec les 6 axes en listes déroulantes (vide/+/−, `disabled` si vaisseau non verrouillé, option « aucun axe » affichée comme un espace, valeur `none` = axe supprimé de `fires`) + bouton « réinitialiser » des axes ; (4) bouton corbeille à côté du titre « tuyère numéro N » (id affiché sans le préfixe `nozzle-`), raccordé dans `index.tsx` à `handleDeleteOneNozzle(selectedNozzleIndex)`. `tsc --noEmit` propre hors préexistant (Terre2065/tempVaisseaux/layout).

**Appris / incidents** : l'option « X » du dropdown était trop proche du « − », remplacée par un espace insécable (`{"\u00A0"}`) ; le bouton supprimer placé d'abord dans l'en-tête a été déplacé à côté du numéro de tuyère sur demande.

**Prochaine étape** : au choix — case `plumeOnly` (champ à ajouter sur `RcsNozzle`, lu par le Thruster), choix du modèle 3D de tuyère, échelle 3 axes de la tuyère, rotation selon la vue (le plus dur, plus tard). Commit + push par Thierry (branche `shipEditor`).

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 34 : éditeur de vaisseau — plumeOnly de bout en bout, fixes clavier/ids, sortie vers le menu

**Fait** : `plumeOnly` est maintenant un champ de `RcsNozzle` (`ThrusterKit.tsx`), lu par le `<Thruster/>` (plus de prop), case « plume seule » dans `NozzleInspector.tsx`, persisté par la route save (`plumeOnly: true` écrit seulement quand vrai), posé sur les 32 tuyères du Lumina et défaut `true` à la création dans l'éditeur (`index.tsx`). Fixes : déverrouillage du vaisseau après save (`setShipLocked(false)`) pour resélectionner un autre vaisseau ; id unique à la création (max des suffixes + 1) après bug de clés React dupliquées (`nozzle-10` en double dans Interceptor, renommé `nozzle-12`) qui empêchait les nouvelles tuyères de s'allumer au clavier ; signes de toute la `TEST_KEYMAP` alignés sur les valeurs `ctl` réelles du jeu (incl. inversion `ctl.yaw = -visualRotation.y`, roll sur ArrowRight/NumpadEnter) — l'éditeur allume maintenant les mêmes tuyères qu'en vol libre ; bouton « menu principal » haut-gauche (`z-10` nécessaire : la barre `inset-x-0 top-8` le couvrait) + Échap propose aussi de quitter, tous deux via `handleQuit` avec confirmation systématique et rechargement complet (`window.location.href = "/"`). Commits Thierry : `fd8f013`, `fbfb04e`, `cef773c`, `61ccabd`, `8f16ece`, `021f361`. Non commité : le `z-10` + `handleQuit` unifié dans `index.tsx`. Vérifié : `tsc --noEmit` propre hors préexistant, `/ship-editor` et `/` → 200.

**Appris / incidents** : (1) id basé sur `nozzlePoints.length + 1` → collision après suppression → clés React dupliquées → le nouveau `<Thruster/>` ne monte pas ; (2) superposition des overlays absolus : l'ordre DOM + `inset-x-0` couvrent les coins — `z-10` explicite nécessaire ; (3) la table de test de l'éditeur court-circuite newton/ShipMirror, donc ses signes doivent être calqués à la main sur la chaîne réelle du jeu (KEYMAP → newton → `ctl.yaw = -...`), sinon les tuyères allumées sont inversées vs le vol libre ; (4) la route save a réécrit les tables d'Interceptor/ShiftSimple lors des sessions d'édition de Thierry (données voulues, laissées telles quelles).

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`, dont le `z-10`/Échap non commité). Ensuite au choix : symétrie X/Y à la pose (2 ou 4 tuyères miroir), bouton « poser » dédié + menu d'édition au clic sur une plume, toolbar d'actions, ou modèle 3D de tuyère + échelle + rotation selon la normale (points notés, plus tard).

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 35 : boutons copier dans l'inspecteur de tuyère

**Fait** : `NozzleInspector.tsx` — deux niveaux de copie de position via `navigator.clipboard.writeText` : (1) un petit bouton copier à côté de chaque champ X/Y/Z (copie la valeur seule, ex. `0.123`), (2) un bouton copier à côté du titre « position » (copie les 3 coordonnées, ex. `[0.123, -0.456, 0.789]`). Feedback visuel : l'icône Copy devient Check pendant 1 s (`copiedAxis` = index d'axe, `-1` = position complète). `tsc --noEmit` : aucune erreur ShipEditor (seules restent les erreurs préexistantes Terre2065/tempVaisseaux).

**Appris / incidents** : rien de cassé. `navigator.clipboard` fonctionne en dev sur localhost (contexte sécurisé).

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite au choix : symétrie X/Y à la pose, bouton « poser » dédié, toolbar d'actions, ou modèle 3D de tuyère.

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 35 (suite) : boutons coller dans l'inspecteur de tuyère

**Fait** : `NozzleInspector.tsx` — miroir des boutons copier : (1) bouton coller à côté de chaque champ X/Y/Z (colle le 1ᵉʳ nombre du presse-papiers dans cet axe), (2) bouton coller à côté du titre « position » (colle les 3 nombres trouvés dans `[x, y, z]`). `pasteFromClipboard(axisIndex)` lit `navigator.clipboard.readText()`, extrait tous les nombres via regex (accepte `[0.1, -0.2, 0.3]`, `0.1, -0.2, 0.3` ou `0.1`), try/catch si la lecture est refusée. Feedback Check 1 s (`pastedAxis`, `-1` = position complète). Boutons coller désactivés si vaisseau non verrouillé. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : rien de cassé. La lecture du presse-papiers exige un geste utilisateur + permission navigateur — d'où le try/catch silencieux.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite au choix : symétrie X/Y à la pose, bouton « poser » dédié, toolbar d'actions, ou modèle 3D de tuyère.

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 35 (suite 2) : copier/coller pour les axes (fires) dans l'inspecteur

**Fait** : `NozzleInspector.tsx` — même mécanique que la position, appliquée aux axes : type `FiresTarget` (axe dof ou `"all"`), helpers `copyFiresToClipboard` / `pasteFiresFromClipboard`, états `copiedFires` / `pastedFires` (feedback Check 1 s). Par axe : copie du signe (`+`/`−`/`none`), collage accepte `+`, `1`, `−`, `-`, `-1` (tout le reste efface l'axe). Tous les axes : copie de `JSON.stringify(fires)`, collage via `JSON.parse` en ne gardant que les 6 clés connues avec ±1. Boutons placés à côté de chaque dropdown et à côté du titre « axes », collage désactivé si vaisseau non verrouillé. `tsc --noEmit` : aucune erreur ShipEditor.

**Appris / incidents** : piège d'édition : l'option « none » du select contient le littéral `{"\u00A0"}` (backslash-u dans le source), pas un vrai caractère insécable — l'edit a échoué une première fois à cause de ça.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite au choix : symétrie X/Y à la pose, bouton « poser » dédié, toolbar d'actions, ou modèle 3D de tuyère.

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 35 (point d'étape) : copier/coller position + axes, non commité

**Fait / état actuel** : `NozzleInspector.tsx` a maintenant des boutons copier/coller pour la **position** (par axe X/Y/Z + position complète `[x, y, z]`, parsing par regex des nombres) et pour les **axes** `fires` (par axe : `+`/`−`/`none` ; tous les axes : JSON `{"trans":1,...}` avec validation ±1 sur les 6 clés connues). Feedback Check 1 s partout. `tsc --noEmit` propre côté ShipEditor. Tout ceci est **non commité** (attente commit Thierry). Explications données à Thierry sur `setTimeout` de feedback, la regex d'extraction de nombres, le cast `as Record<string, unknown>`, la validation `value === 1 || value === -1` et la chaîne de sélection (prop `nozzle` + `onChange` → parent remet à `selectedNozzleIndex`).

**Appris / incidents** : rien de cassé. Côté pédagogie : expliquer un cast TS avec un exemple chiffré ligne par ligne fonctionne mieux qu'une explication abstraite.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite au choix : symétrie X/Y à la pose, bouton « poser » dédié, toolbar d'actions, ou modèle 3D de tuyère.

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 35 (suite 3) : gizmo d'axes en bas à gauche de l'éditeur (AxisIndicator)

**Fait** : nouveau composant `src/components/game/ShipEditor/AxisIndicator.tsx` — overlay HTML/SVG inline en `absolute bottom-4 left-4`, qui dessine les 3 axes du vaisseau (X rouge, Y vert, Z bleu) vus à l'écran dans la vue active : une ligne par axe avec une tête de flèche à chaque bout + la lettre à l'extrémité +. L'axe en profondeur (vers/away caméra) est tracé en diagonale à 45°. Table `VIEW_AXES` (vue → direction écran de chaque axe) en données, ajustable au visuel. `index.tsx` : `EditorView` exporté, import + `<AxisIndicator view={view} />` ajoutés. `tsc --noEmit` propre côté ShipEditor (seules erreurs préexistantes Terre2065/tempVaisseaux).

**Appris / incidents** : rien de cassé. Les sens exacts de la table VIEW_AXES sont une proposition — à corriger au visuel en changeant de vue dans le dropdown.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`), test visuel du gizmo en changeant de vue. Ensuite au choix : symétrie X/Y à la pose, bouton « poser » dédié, toolbar d'actions, ou modèle 3D de tuyère.

**Règle du projet** : une session = une victoire.

---

## 2026-12-08 — Session 35 (suite 4) : gizmo d'axes — itérations (position, flèche simple, renommage)

**Fait** : `AxisIndicator.tsx` itéré à la demande de Thierry — (1) **position** : de `bottom-4 left-4` à `right-4 top-28` (hors du bouton test), puis `left-1/2 top-24 ml-40` (au-dessus de l'extrémité haut-droite du vaisseau 3D, hors de l'inspecteur `right-0 top-32 w-72`) ; (2) **flèche simple** : une seule tête de flèche par axe, partant du centre (0) vers les valeurs croissantes — l'axe de profondeur part aussi du centre en diagonale 45° (plus de double flèche) ; (3) **renommage** `tipX/tipY` → `destinationX/destinationY` partout (y compris paramètres de `arrowHeadPoints`). Commentaires ajoutés par Thierry dans le fichier, préservés. `tsc --noEmit` propre côté ShipEditor. Q/R : `Math.SQRT1_2` = 1/√2 ≈ 0,707 (cos/sin 45°, pour la diagonale) ; `<g>` = groupe SVG ; `line/polygon/text/circle/svg` = éléments SVG natifs reconnus par React ; `vector.y` (direction unitaire) ≠ `destinationY` (pixel d'arrivée = centerY + vector.y × halfLength).

**Appris / incidents** : rien de cassé. Le gizmo final : 3 flèches simples colorées (X rouge, Y vert, Z bleu) depuis le centre, lettre à la pointe, axe profondeur en diagonale.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`), test visuel du gizmo en changeant de vue (ajuster VIEW_AXES si sens inversés). Ensuite au choix : symétrie X/Y à la pose, bouton « poser » dédié, toolbar d'actions, ou modèle 3D de tuyère.

**Règle du projet** : une session = une victoire.

---

## 2026-12-12 — Session 36 : ShipEditor réorganisé en hub + modules, toolbar d'outils fonctionnelle

**Fait** : `ShipEditor/` restructuré — `index.tsx` passé de 543 à 154 lignes (hub pur : Canvas, caméra, sélection vaisseau, vue, quitter, montage de l'outil actif) ; nouvelles données `views.ts` (vues caméra) et `tools.ts` (liste des outils : id/label/icône, un outil = une ligne) ; `nozzlesHandle/` accueille `shipTables.ts`, `nozzleMath.ts`, `useNozzles.ts` (tout l'état/handlers), `NozzleMarkers.tsx` (marqueurs 3D + CameraFacing), `NozzleTool.tsx` (panneaux 2D de l'outil), plus `NozzlePanel.tsx`/`NozzleInspector.tsx` déplacés par `git mv`. Renommage `VIEW_EXHAUSTS` → `VIEW_EXHAUST_DIRECTIONS` avec commentaire corrigé (l'exhaust va DU vaisseau VERS la caméra, même signe que la position caméra). Nouvelle `Toolbar.tsx` : barre verticale 2 colonnes, titre « outils » mis en forme comme l'inspecteur (font-mono 11px, souligné), visible seulement une fois le vaisseau verrouillé. `activeTool` démarre à `null` : la toolbar n'apparaît qu'après « sélectionner ce vaisseau », et panneau/inspecteur/clic coque/présélection de la 1ʳᵉ tuyère ne sont actifs que si l'outil `nozzles` est sélectionné (`{activeTool === "nozzles" && <NozzleTool nozzles={nozzlesApi} .../>}`). `tsc --noEmit` propre hors préexistant à chaque sous-pas.

**Appris / incidents** : « on reprend » = faire le point, jamais écrire (règle 1 réaffirmée) ; un hot reload peut manquer l'ajout d'un nouveau fichier → rechargement complet (Ctrl+F5) nécessaire ; la présélection auto de la tuyère 0 au verrouillage affichait un marqueur bleu sans outil actif → conditionnée à `activeTool === "nozzles"` ; `testMode` reste utilisé par le hub (option « jeu » du dropdown) donc reste destructuré côté hub. Le commentaire d'exhaust « from the camera side toward the ship » disait l'inverse de la réalité (exhaust = même signe que la position caméra).

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite : prochain outil de la toolbar (ex. échelle par comparaison avec un autre vaisseau, animations de destruction) = une ligne dans `tools.ts` + un sous-module dédié avec son `<XTool/>`, ou le toggle « recliquer pour désactiver » un outil (prévoir de vider la sélection quand l'outil actif disparaît).

**Règle du projet** : une session = une victoire.

---

## 2026-12-13 — Session 37 : outil « échelle » de la toolbar — comparaison 3D de deux vaisseaux

**Fait** : nouvel outil `scale` dans `tools.ts` (une ligne, icône `Ruler`) ; sous-module `scaleHandle/` (barrel `index.tsx` + `ScaleReference.tsx`). Quand `activeTool === "scale"`, le hub remplace l'affichage du vaisseau seul par la paire rendue par `ScaleReference` : vaisseau édité + référence (`shift-dart` par défaut), centrée sur l'origine. L'écart entre les deux est mesuré depuis les vraies bounding box des modèles (`Box3`, mesure en espace local) + marge 2 — plus de nombre magique. Un zoom uniforme ≤ 1 (`min(1, 0,9 × largeurMondeVisible / séparation)`, largeurMondeVisible calculée depuis distance caméra × fov × aspect écran) garantit que la paire tient toujours à l'écran, les tailles relatives restant exactes. `tsc --noEmit` propre côté ShipEditor.

**Appris / incidents** : un commentaire `{/* */}` placé en position d'expression JS (juste après `) : (`) casse la parse JSX → utiliser `//` ; `git diff` ne montre pas les fichiers non suivis → `git add -N <dossier>` pour les inclure ; `ctlRef` = télécommande des effets de tuyères (gerbes de gaz), pas le vaisseau — la coque se rend sans ; le hub ne passe plus que les 2 id de vaisseaux à l'outil, la mise en page (écart/zoom) est interne au sous-module.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite : panneau 2D de l'outil scale avec flèches ◀ ▶ pour changer de modèle de référence, puis la réglette d'échelle du vaisseau édité.

**Règle du projet** : une session = une victoire.

---

## 2026-12-13 — Session 37 (suite) : outil « échelle » fiabilisé + hub resserré (annuler/enregistrer ne désélectionnent plus)

**Fait** : `ScaleReference` — l'axe d'écartement suit la vue (Z en gauche/droite, X ailleurs) pour que les deux vaisseaux restent visibles ; la référence est toujours à droite de l'écran (signe calculé depuis le vecteur droit de la caméra) ; formules corrigées (séparation = moitié de chaque taille + marge, zoom sur l'encombrement total `widthOf2Ships`) ; largeur visible écran simplifiée en constante (caméras éditeur = distance 10, fov 45) ; renommages explicites (`viewportSize`, `shipSize`, `referenceShipSize`, `flagShipsSizesMeasured`, `centerDistance`, `widthOf2Ships`). Hub : avec aucun outil actif il n'affiche plus que le vaisseau nu — chaque outil rend sa propre scène 3D (`NozzleScene` nouveau dans `nozzlesHandle/`, même pattern que `ScaleReference`). `handleCancel`/`handleSave` ne désélectionnent plus le vaisseau (flag `hasUnsavedChanges` remis à zéro) ; bouton « sélectionner/désélectionner » toggle, désélection bloquée tant que des modifs non enregistrées existent ; toolbar désactivée dans ce cas aussi. `tsc --noEmit` propre côté ShipEditor.

**Appris / incidents** : un commentaire `{/* */}` en position d'expression JS (après `) : (`) casse la parse JSX → `//` ; `git diff` ne montre pas les fichiers non suivis → `git add -N` ; `git add -N`/`sed -i` utiles pour renommer en masse ; dans les vues gauche/droite, écarter sur X = un vaisseau caché derrière l'autre (l'axe d'écartement doit être l'horizontal écran) ; `size` de `useThree()` = taille du canvas en pixels (canvas full-window), renommé `viewportSize`.

**Prochaine étape** : commit + push par Thierry (branche `shipEditor`). Ensuite : panneau 2D de l'outil scale (flèches ◀ ▶ pour changer de modèle de référence via `useScale`), puis la réglette d'échelle du vaisseau édité.

**Règle du projet** : une session = une victoire.
