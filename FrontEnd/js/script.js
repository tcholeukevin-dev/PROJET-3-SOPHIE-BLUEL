/* ==========================================================
 * FICHIER : script.js
 * RÔLE   : Gérer la page d'accueil (index.html)
 *          - Afficher dynamiquement la galerie de projets
 *          - Créer les boutons de filtre par catégorie
 *          - Activer le mode admin si l'utilisateur est connecté
 *
 * ORDRE D'EXÉCUTION (à lire de haut en bas) :
 *   ÉTAPE 1 → Récupérer les travaux depuis l'API
 *   ÉTAPE 2 → Récupérer les catégories depuis l'API
 *   ÉTAPE 3 → Afficher les travaux dans la galerie
 *   ÉTAPE 4 → Créer les boutons de filtre (Tous + 1 par catégorie)
 *   ÉTAPE 5 → Vérifier si l'utilisateur est admin (token présent)
 *   ÉTAPE 6 → Activer le mode édition si admin
 * ========================================================== */


/* ==========================================================
 * ÉTAPE 1 : RÉCUPÉRER LES TRAVAUX DEPUIS L'API
 * ----------------------------------------------------------
 * On envoie une requête GET au backend (port 5678).
 * L'API renvoie un tableau d'objets { id, title, imageUrl, categoryId, ... }
 * ========================================================== */
async function getWorks() {
  const response = await fetch("http://localhost:5678/api/works");
  return await response.json();
}


/* ==========================================================
 * ÉTAPE 2 : RÉCUPÉRER LES CATÉGORIES DEPUIS L'API
 * ----------------------------------------------------------
 * Même principe : requête GET → tableau d'objets { id, name }.
 * Servira à générer les boutons de filtre dynamiquement.
 * ========================================================== */
async function getCategories() {
  const response = await fetch("http://localhost:5678/api/categories");
  return await response.json();
}


/* ==========================================================
 * ÉTAPE 3 : AFFICHER LES TRAVAUX DANS LA GALERIE
 * ----------------------------------------------------------
 *  3.1 → Sélectionner le conteneur .gallery
 *  3.2 → Vider son contenu (innerHTML = "")
 *  3.3 → Pour chaque projet : créer <figure><img><figcaption>
 *  3.4 → Ajouter chaque <figure> dans la galerie
 * ========================================================== */
function displayWorks(works) {
  // 3.1 - Cibler la galerie
  const gallery = document.querySelector(".gallery");

  // 3.2 - Vider la galerie pour éviter les doublons
  gallery.innerHTML = "";

  // 3.3 - Créer une figure pour chaque travail
  works.forEach(work => {
    const figure = document.createElement("figure");

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    const figcaption = document.createElement("figcaption");
    figcaption.textContent = work.title;

    // 3.4 - Assembler et insérer dans la galerie
    figure.appendChild(img);
    figure.appendChild(figcaption);
    gallery.appendChild(figure);
  });
}


/* ==========================================================
 * ÉTAPE 4 : CRÉER LES BOUTONS DE FILTRE
 * ----------------------------------------------------------
 *  4.1 → Créer le bouton "Tous" (cas particulier, actif par défaut)
 *  4.2 → Pour chaque catégorie : créer un bouton dédié
 *  4.3 → Au clic : filtrer les travaux et mettre à jour le style
 * ========================================================== */
function createFilters(categories, works) {
  const filtersContainer = document.querySelector(".filters");

  // 4.1 - Bouton "Tous" → affiche tous les projets
  const allButton = document.createElement("button");
  allButton.textContent = "Tous";
  allButton.classList.add("filter-btn", "active");
  allButton.addEventListener("click", () => {
    displayWorks(works);
    setActiveButton(allButton);
  });
  filtersContainer.appendChild(allButton);

  // 4.2 - Un bouton par catégorie (Objets, Appartements, Hôtels...)
  categories.forEach(category => {
    const button = document.createElement("button");
    button.textContent = category.name;
    button.classList.add("filter-btn");

    // 4.3 - Filtrer les travaux selon la catégorie cliquée
    button.addEventListener("click", () => {
      const filteredWorks = works.filter(work => work.categoryId === category.id);
      displayWorks(filteredWorks);
      setActiveButton(button);
    });

    filtersContainer.appendChild(button);
  });
}


/* ==========================================================
 * UTILITAIRE : Gérer le bouton actif
 * ----------------------------------------------------------
 * Retire la classe "active" de tous les boutons,
 * puis l'applique uniquement au bouton cliqué.
 * ========================================================== */
function setActiveButton(activeButton) {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  activeButton.classList.add("active");
}


/* ==========================================================
 * INITIALISATION DE LA PAGE
 * ----------------------------------------------------------
 * Fonction principale appelée au chargement de la page.
 * Elle enchaîne les étapes 1 → 2 → 3 → 4.
 * ========================================================== */
async function init() {
  const works = await getWorks();          // ÉTAPE 1
  const categories = await getCategories(); // ÉTAPE 2

  displayWorks(works);                      // ÉTAPE 3
  createFilters(categories, works);         // ÉTAPE 4
}

init();


/* ==========================================================
 * ÉTAPE 5 : VÉRIFIER SI L'UTILISATEUR EST CONNECTÉ
 * ----------------------------------------------------------
 *  5.1 → Lire le token dans le localStorage
 *  5.2 → Si token présent → activer le mode admin
 * ========================================================== */
function checkAdminMode() {
  // 5.1 - Récupérer le token stocké lors du login
  const token = localStorage.getItem("token");

  // 5.2 - Si token existe, on bascule en mode édition
  if (token) {
    activateAdminMode();
  }
}


/* ==========================================================
 * ÉTAPE 6 : ACTIVER LE MODE ÉDITION (ADMIN)
 * ----------------------------------------------------------
 *  6.1 → Afficher le bandeau noir "Mode édition" en haut
 *  6.2 → Afficher le bouton "modifier" à côté du titre
 *  6.3 → Cacher les filtres (inutiles en mode admin)
 *  6.4 → Remplacer "login" par "logout" dans la nav
 *  6.5 → Gérer la déconnexion au clic sur "logout"
 * ========================================================== */
function activateAdminMode() {
  // 6.1 - Afficher le bandeau "Mode édition"
  const banner = document.getElementById("edit-mode-banner");
  banner.classList.remove("hidden");

  // 6.2 - Afficher le bouton "modifier"
  const editButton = document.getElementById("edit-button");
  editButton.classList.remove("hidden");

  // 6.3 - Cacher les filtres
  const filters = document.querySelector(".filters");
  filters.classList.add("hidden");

  // 6.4 - Transformer "login" en "logout"
  const loginLink = document.getElementById("login-logout-link");
  loginLink.textContent = "logout";
  loginLink.href = "#";

  // 6.5 - Au clic sur "logout" → supprimer le token et recharger
  loginLink.addEventListener("click", (event) => {
    event.preventDefault();
    localStorage.removeItem("token");
    window.location.reload();
  });
}

// Lancement de la vérification du mode admin
checkAdminMode();