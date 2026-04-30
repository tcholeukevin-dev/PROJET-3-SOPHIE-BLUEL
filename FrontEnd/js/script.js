// ===========================
// 1. RÉCUPÉRER LES DONNÉES
// ===========================

async function getWorks() {
  const response = await fetch("http://localhost:5678/api/works");
  return await response.json();
}

async function getCategories() {
  const response = await fetch("http://localhost:5678/api/categories");
  return await response.json();
}

// ===========================
// 2. AFFICHER LES TRAVAUX
// ===========================

function displayWorks(works) {
  const gallery = document.querySelector(".gallery");
  gallery.innerHTML = "";

  works.forEach(work => {
    const figure = document.createElement("figure");

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    const figcaption = document.createElement("figcaption");
    figcaption.textContent = work.title;

    figure.appendChild(img);
    figure.appendChild(figcaption);
    gallery.appendChild(figure);
  });
}

// ===========================
// 3. CRÉER LES BOUTONS DE FILTRE
// ===========================

function createFilters(categories, works) {
  const filtersContainer = document.querySelector(".filters");

  // --- Bouton "Tous" (cas particulier) ---
  const allButton = document.createElement("button");
  allButton.textContent = "Tous";
  allButton.classList.add("filter-btn", "active");
  allButton.addEventListener("click", () => {
    displayWorks(works);                  // afficher TOUS les projets
    setActiveButton(allButton);           // mettre à jour le style
  });
  filtersContainer.appendChild(allButton);

  // --- Un bouton par catégorie ---
  categories.forEach(category => {
    const button = document.createElement("button");
    button.textContent = category.name;
    button.classList.add("filter-btn");

    button.addEventListener("click", () => {
      const filteredWorks = works.filter(work => work.categoryId === category.id);
      displayWorks(filteredWorks);
      setActiveButton(button);
    });

    filtersContainer.appendChild(button);
  });
}

// Petit utilitaire pour gérer le bouton "actif"
function setActiveButton(activeButton) {
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.classList.remove("active");
  });
  activeButton.classList.add("active");
}

// ===========================
// 4. INITIALISATION
// ===========================

async function init() {
  const works = await getWorks();
  const categories = await getCategories();

  displayWorks(works);
  createFilters(categories, works);
}

init();


// ===========================
// 5. MODE ADMIN
// ===========================

function checkAdminMode() {
  const token = localStorage.getItem("token");

  if (token) {
    // L'utilisateur est connecté → mode admin
    activateAdminMode();
  }
}

function activateAdminMode() {
  // 1. Afficher le bandeau "Mode édition"
  const banner = document.getElementById("edit-mode-banner");
  banner.classList.remove("hidden");

  // 2. Afficher le bouton "modifier"
  const editButton = document.getElementById("edit-button");
  editButton.classList.remove("hidden");

  // 3. Cacher les filtres
  const filters = document.querySelector(".filters");
  filters.classList.add("hidden");

  // 4. Changer "login" en "logout"
  const loginLink = document.getElementById("login-logout-link");
  loginLink.textContent = "logout";
  loginLink.href = "#";

  // 5. Gérer la déconnexion au clic sur "logout"
  loginLink.addEventListener("click", (event) => {
    event.preventDefault();
    localStorage.removeItem("token");   // supprime le token
    window.location.reload();           // recharge la page
  });
}

// Appeler la fonction au chargement
checkAdminMode();