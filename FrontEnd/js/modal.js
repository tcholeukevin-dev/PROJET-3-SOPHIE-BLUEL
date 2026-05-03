/* ==========================================================
 * FICHIER : modal.js
 * RÔLE   : Gérer la modale d'administration (mode admin)
 *          - Afficher la galerie en mode édition
 *          - Supprimer un projet
 *          - Ajouter un nouveau projet (image + titre + catégorie)
 *
 * STRUCTURE DE LA MODALE : 2 vues
 *   ▸ Vue 1 (modal-gallery-view) : galerie photo + icône poubelle
 *   ▸ Vue 2 (modal-add-view)     : formulaire d'ajout
 *
 * ORDRE D'EXÉCUTION :
 *   ÉTAPE 1  → Sélectionner les éléments DOM de la modale
 *   ÉTAPE 2  → Ouvrir / fermer la modale
 *   ÉTAPE 3  → Afficher la galerie dans la modale
 *   ÉTAPE 4  → Supprimer un projet (DELETE)
 *   ÉTAPE 5  → Naviguer entre Vue 1 et Vue 2
 *   ÉTAPE 6  → Charger les catégories dans le <select>
 *   ÉTAPE 7  → Aperçu de l'image sélectionnée
 *   ÉTAPE 8  → Validation du formulaire (activer/désactiver bouton)
 *   ÉTAPE 9  → Envoyer le nouveau projet (POST)
 *   ÉTAPE 10 → Réinitialiser le formulaire après ajout
 * ========================================================== */


/* ==========================================================
 * ÉTAPE 1 : SÉLECTION DES ÉLÉMENTS DOM
 * ----------------------------------------------------------
 * On stocke toutes les références dont on aura besoin.
 * ========================================================== */
const modal = document.getElementById("modal");
const editButton = document.getElementById("edit-button");
const closeButtons = document.querySelectorAll(".modal-close");
const backButton = document.querySelector(".modal-back");

// Les 2 vues de la modale
const galleryView = document.getElementById("modal-gallery-view");
const addView = document.getElementById("modal-add-view");
const modalGallery = document.getElementById("modal-gallery");

// Bouton pour passer de la Vue 1 à la Vue 2
const openAddViewBtn = document.getElementById("open-add-view");

// Formulaire d'ajout
const addForm = document.getElementById("add-photo-form");
const imageInput = document.getElementById("image-input");
const titleInput = document.getElementById("title-input");
const categorySelect = document.getElementById("category-select");
const imagePreview = document.getElementById("image-preview");
const submitBtn = document.getElementById("submit-btn");
const errorMessage = document.getElementById("add-error-message");

// Éléments de la zone d'upload (à cacher quand aperçu affiché)
const uploadIcon = document.querySelector(".upload-zone i");
const uploadLabel = document.querySelector(".upload-label");
const uploadText = document.querySelector(".upload-zone p");


/* ==========================================================
 * ÉTAPE 2 : OUVRIR ET FERMER LA MODALE
 * ----------------------------------------------------------
 *  2.1 → Clic sur "modifier" → ouverture
 *  2.2 → Clic sur la croix → fermeture
 *  2.3 → Clic sur le fond noir → fermeture
 * ========================================================== */

// 2.1 - Ouvrir la modale
editButton.addEventListener("click", () => {
  modal.classList.remove("hidden");
  displayModalGallery();   // Charger la galerie à l'ouverture
});

// 2.2 - Fermer via les croix (il y en a une sur chaque vue)
closeButtons.forEach(btn => {
  btn.addEventListener("click", closeModal);
});

// 2.3 - Fermer via clic sur le fond noir
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

// Fonction utilitaire de fermeture (revient toujours à la Vue 1)
function closeModal() {
  modal.classList.add("hidden");
  galleryView.classList.remove("hidden");
  addView.classList.add("hidden");
  resetForm();
}


/* ==========================================================
 * ÉTAPE 3 : AFFICHER LA GALERIE DANS LA MODALE
 * ----------------------------------------------------------
 *  3.1 → Récupérer les travaux depuis l'API
 *  3.2 → Vider la galerie de la modale
 *  3.3 → Pour chaque travail : créer figure + image + poubelle
 *  3.4 → Au clic sur la poubelle → suppression (ÉTAPE 4)
 * ========================================================== */
async function displayModalGallery() {
  // 3.1 - Récupérer les travaux
  const response = await fetch("http://localhost:5678/api/works");
  const works = await response.json();

  // 3.2 - Vider la galerie
  modalGallery.innerHTML = "";

  // 3.3 - Créer une figure par travail
  works.forEach(work => {
    const figure = document.createElement("figure");

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    // Icône poubelle pour supprimer
    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-icon");
    deleteBtn.innerHTML = '<i class="fa-solid fa-trash-can"></i>';

    // 3.4 - Au clic → supprimer ce projet
    deleteBtn.addEventListener("click", () => deleteWork(work.id));

    figure.appendChild(img);
    figure.appendChild(deleteBtn);
    modalGallery.appendChild(figure);
  });
}


/* ==========================================================
 * ÉTAPE 4 : SUPPRIMER UN PROJET
 * ----------------------------------------------------------
 *  4.1 → Récupérer le token (obligatoire pour DELETE)
 *  4.2 → Envoyer la requête DELETE à l'API
 *  4.3 → Si succès : recharger les 2 galeries
 * ========================================================== */
async function deleteWork(workId) {
  // 4.1 - Récupérer le token
  const token = localStorage.getItem("token");

  try {
    // 4.2 - Requête DELETE authentifiée
    const response = await fetch(`http://localhost:5678/api/works/${workId}`, {
      method: "DELETE",
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    // 4.3 - Si suppression OK → mettre à jour les 2 galeries
    if (response.ok) {
      displayModalGallery();   // Galerie de la modale
      refreshMainGallery();    // Galerie de la page d'accueil
    } else {
      console.error("Erreur lors de la suppression");
    }
  } catch (error) {
    console.error("Erreur réseau :", error);
  }
}

// Fonction utilitaire : recharger la galerie principale après modif
async function refreshMainGallery() {
  const response = await fetch("http://localhost:5678/api/works");
  const works = await response.json();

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


/* ==========================================================
 * ÉTAPE 5 : NAVIGUER ENTRE LES VUES DE LA MODALE
 * ----------------------------------------------------------
 *  5.1 → Bouton "Ajouter une photo" → Vue 1 → Vue 2
 *  5.2 → Flèche retour → Vue 2 → Vue 1
 * ========================================================== */

// 5.1 - Aller au formulaire d'ajout
openAddViewBtn.addEventListener("click", () => {
  galleryView.classList.add("hidden");
  addView.classList.remove("hidden");
  loadCategories();   // Charger les catégories du select (ÉTAPE 6)
});

// 5.2 - Revenir à la galerie
backButton.addEventListener("click", () => {
  addView.classList.add("hidden");
  galleryView.classList.remove("hidden");
  resetForm();        // Nettoyer le formulaire (ÉTAPE 10)
});


/* ==========================================================
 * ÉTAPE 6 : CHARGER LES CATÉGORIES DANS LE <SELECT>
 * ----------------------------------------------------------
 *  6.1 → Récupérer les catégories depuis l'API
 *  6.2 → Réinitialiser le select avec une option vide
 *  6.3 → Créer une <option> par catégorie
 * ========================================================== */
async function loadCategories() {
  // 6.1 - Récupérer les catégories
  const response = await fetch("http://localhost:5678/api/categories");
  const categories = await response.json();

  // 6.2 - Réinitialiser avec une option vide par défaut
  categorySelect.innerHTML = '<option value=""></option>';

  // 6.3 - Ajouter chaque catégorie
  categories.forEach(category => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    categorySelect.appendChild(option);
  });
}


/* ==========================================================
 * ÉTAPE 7 : APERÇU DE L'IMAGE SÉLECTIONNÉE
 * ----------------------------------------------------------
 *  7.1 → Détecter le choix d'un fichier (input change)
 *  7.2 → Vérifier le format (jpg/png) et la taille (< 4Mo)
 *  7.3 → Créer un aperçu via URL.createObjectURL
 *  7.4 → Cacher l'icône, le bouton et le texte de la zone d'upload
 * ========================================================== */
imageInput.addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  // 7.2 - Vérifier le format et la taille
  const validTypes = ["image/jpeg", "image/png"];
  const maxSize = 4 * 1024 * 1024; // 4 Mo

  if (!validTypes.includes(file.type)) {
    alert("Format invalide. Utilisez .jpg ou .png");
    return;
  }
  if (file.size > maxSize) {
    alert("Image trop lourde. Maximum 4 Mo.");
    return;
  }

  // 7.3 - Créer l'aperçu de l'image
  imagePreview.src = URL.createObjectURL(file);
  imagePreview.classList.remove("hidden");

  // 7.4 - Cacher les éléments de la zone d'upload initiale
  uploadIcon.classList.add("hidden");
  uploadLabel.classList.add("hidden");
  uploadText.classList.add("hidden");

  // Vérifier si on peut activer le bouton "Valider"
  checkFormValidity();
});


/* ==========================================================
 * ÉTAPE 8 : VALIDER LE FORMULAIRE EN TEMPS RÉEL
 * ----------------------------------------------------------
 * Le bouton "Valider" reste désactivé tant que les 3 champs
 * (image, titre, catégorie) ne sont pas remplis.
 * ========================================================== */
titleInput.addEventListener("input", checkFormValidity);
categorySelect.addEventListener("change", checkFormValidity);

function checkFormValidity() {
  const hasFile = imageInput.files.length > 0;
  const hasTitle = titleInput.value.trim() !== "";
  const hasCategory = categorySelect.value !== "";

  // Activer ou désactiver le bouton selon les conditions
  if (hasFile && hasTitle && hasCategory) {
    submitBtn.disabled = false;
  } else {
    submitBtn.disabled = true;
  }
}


/* ==========================================================
 * ÉTAPE 9 : ENVOYER LE NOUVEAU PROJET (POST)
 * ----------------------------------------------------------
 *  9.1 → Empêcher le rechargement
 *  9.2 → Construire un FormData (image + titre + catégorie)
 *  9.3 → Envoyer la requête POST avec le token
 *  9.4 → Si succès : recharger les galeries + retour Vue 1
 *  9.5 → Si échec : afficher message d'erreur
 * ========================================================== */
addForm.addEventListener("submit", async (event) => {

  // 9.1 - Empêcher le rechargement
  event.preventDefault();

  // 9.2 - Construire FormData (multipart/form-data pour image)
  const formData = new FormData();
  formData.append("image", imageInput.files[0]);
  formData.append("title", titleInput.value);
  formData.append("category", categorySelect.value);

  const token = localStorage.getItem("token");

  try {
    // 9.3 - Requête POST authentifiée
    const response = await fetch("http://localhost:5678/api/works", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`
      },
      body: formData
    });

    // 9.4 - Si succès : mettre à jour l'affichage
    if (response.ok) {
      displayModalGallery();    // Recharger la modale
      refreshMainGallery();     // Recharger la galerie principale
      resetForm();              // Vider le formulaire (ÉTAPE 10)
      addView.classList.add("hidden");
      galleryView.classList.remove("hidden");
      errorMessage.textContent = "";
    } else {
      // 9.5 - Erreur du serveur
      errorMessage.textContent = "Erreur lors de l'ajout du projet.";
    }
  } catch (error) {
    // 9.5 - Erreur réseau
    errorMessage.textContent = "Erreur réseau. Vérifiez votre connexion.";
    console.error("Erreur :", error);
  }
});


/* ==========================================================
 * ÉTAPE 10 : RÉINITIALISER LE FORMULAIRE
 * ----------------------------------------------------------
 * Vide tous les champs, supprime l'aperçu, désactive le bouton
 * et réaffiche la zone d'upload initiale.
 * ========================================================== */
function resetForm() {
  addForm.reset();

  // Cacher l'aperçu
  imagePreview.src = "";
  imagePreview.classList.add("hidden");

  // Réafficher les éléments de la zone d'upload
  uploadIcon.classList.remove("hidden");
  uploadLabel.classList.remove("hidden");
  uploadText.classList.remove("hidden");

  // Désactiver le bouton valider
  submitBtn.disabled = true;

  // Effacer le message d'erreur
  errorMessage.textContent = "";
}