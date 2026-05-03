/* ==========================================================
 * FICHIER : modal.js
 * RÔLE   : Gérer la modale d'administration (mode admin)
 *          - Afficher la galerie en mode édition
 *          - Supprimer un projet
 *          - Ajouter un nouveau projet (avec image + titre + catégorie)
 *
 * STRUCTURE DE LA MODALE : 2 vues
 *   ▸ Vue 1 : galerie photo (avec icône poubelle sur chaque image)
 *   ▸ Vue 2 : formulaire d'ajout de photo
 *
 * ORDRE D'EXÉCUTION :
 *   ÉTAPE 1  → Sélectionner les éléments DOM de la modale
 *   ÉTAPE 2  → Ouvrir / fermer la modale
 *   ÉTAPE 3  → Afficher la galerie dans la modale
 *   ÉTAPE 4  → Supprimer un projet (DELETE)
 *   ÉTAPE 5  → Naviguer entre Vue 1 (galerie) et Vue 2 (ajout)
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
const closeModalBtn = document.getElementById("close-modal");
const modalGallery = document.getElementById("modal-gallery");

// Navigation entre les 2 vues
const view1 = document.getElementById("modal-view-1");
const view2 = document.getElementById("modal-view-2");
const addPhotoBtn = document.getElementById("add-photo-btn");
const backBtn = document.getElementById("back-btn");

// Formulaire d'ajout
const addForm = document.getElementById("add-photo-form");
const titleInput = document.getElementById("photo-title");
const categorySelect = document.getElementById("photo-category");
const fileInput = document.getElementById("photo-file");
const previewContainer = document.getElementById("preview-container");
const uploadZone = document.getElementById("upload-zone");
const validateBtn = document.getElementById("validate-btn");


/* ==========================================================
 * ÉTAPE 2 : OUVRIR ET FERMER LA MODALE
 * ----------------------------------------------------------
 *  2.1 → Clic sur "modifier" → ouverture
 *  2.2 → Clic sur la croix → fermeture
 *  2.3 → Clic sur le fond noir (en dehors du contenu) → fermeture
 * ========================================================== */

// 2.1 - Ouvrir la modale
editButton.addEventListener("click", () => {
  modal.classList.remove("hidden");
  displayModalGallery();   // Charger la galerie à chaque ouverture
});

// 2.2 - Fermer via la croix
closeModalBtn.addEventListener("click", closeModal);

// 2.3 - Fermer via clic sur le fond
modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

// Fonction utilitaire de fermeture (revient toujours à la Vue 1)
function closeModal() {
  modal.classList.add("hidden");
  view1.classList.remove("hidden");
  view2.classList.add("hidden");
}


/* ==========================================================
 * ÉTAPE 3 : AFFICHER LA GALERIE DANS LA MODALE
 * ----------------------------------------------------------
 *  3.1 → Récupérer les travaux depuis l'API
 *  3.2 → Vider la galerie de la modale
 *  3.3 → Pour chaque travail : créer une figure avec icône poubelle
 *  3.4 → Au clic sur la poubelle → supprimer (ÉTAPE 4)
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
    figure.classList.add("modal-figure");

    const img = document.createElement("img");
    img.src = work.imageUrl;
    img.alt = work.title;

    // Icône poubelle pour supprimer
    const deleteIcon = document.createElement("i");
    deleteIcon.classList.add("fa-solid", "fa-trash-can", "delete-icon");

    // 3.4 - Attacher la suppression au clic
    deleteIcon.addEventListener("click", () => deleteWork(work.id));

    figure.appendChild(img);
    figure.appendChild(deleteIcon);
    modalGallery.appendChild(figure);
  });
}


/* ==========================================================
 * ÉTAPE 4 : SUPPRIMER UN PROJET
 * ----------------------------------------------------------
 *  4.1 → Récupérer le token (obligatoire pour DELETE)
 *  4.2 → Envoyer la requête DELETE à l'API avec l'id du projet
 *  4.3 → Si succès : recharger la galerie modale + galerie principale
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
      displayModalGallery();   // galerie de la modale
      refreshMainGallery();    // galerie de la page d'accueil
    } else {
      console.error("Erreur lors de la suppression");
    }
  } catch (error) {
    console.error("Erreur réseau :", error);
  }
}

// Mini fonction pour recharger la galerie principale après modif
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
 *  5.1 → Bouton "Ajouter une photo" → passer Vue 1 → Vue 2
 *  5.2 → Flèche retour → revenir Vue 2 → Vue 1
 * ========================================================== */

// 5.1 - Aller au formulaire d'ajout
addPhotoBtn.addEventListener("click", () => {
  view1.classList.add("hidden");
  view2.classList.remove("hidden");
  loadCategories();   // ÉTAPE 6 : charger les catégories du select
});

// 5.2 - Revenir à la galerie
backBtn.addEventListener("click", () => {
  view2.classList.add("hidden");
  view1.classList.remove("hidden");
  resetForm();        // ÉTAPE 10 : nettoyer le formulaire
});


/* ==========================================================
 * ÉTAPE 6 : CHARGER LES CATÉGORIES DANS LE <SELECT>
 * ----------------------------------------------------------
 *  6.1 → Récupérer les catégories depuis l'API
 *  6.2 → Vider le select et ajouter une option vide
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
 *  7.3 → Créer un aperçu visuel via URL.createObjectURL
 *  7.4 → Cacher la zone d'upload (icône + bouton + texte)
 * ========================================================== */
fileInput.addEventListener("change", (event) => {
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

  // 7.3 - Créer l'aperçu
  const previewImg = document.createElement("img");
  previewImg.src = URL.createObjectURL(file);
  previewImg.classList.add("preview-image");

  previewContainer.innerHTML = "";
  previewContainer.appendChild(previewImg);

  // 7.4 - Masquer la zone d'upload initiale
  uploadZone.classList.add("hidden");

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
  const hasFile = fileInput.files.length > 0;
  const hasTitle = titleInput.value.trim() !== "";
  const hasCategory = categorySelect.value !== "";

  if (hasFile && hasTitle && hasCategory) {
    validateBtn.disabled = false;
    validateBtn.classList.add("active");
  } else {
    validateBtn.disabled = true;
    validateBtn.classList.remove("active");
  }
}


/* ==========================================================
 * ÉTAPE 9 : ENVOYER LE NOUVEAU PROJET (POST)
 * ----------------------------------------------------------
 *  9.1 → Empêcher le rechargement
 *  9.2 → Construire un FormData (image + titre + catégorie)
 *  9.3 → Envoyer la requête POST avec le token
 *  9.4 → Si succès : recharger les galeries + retour Vue 1
 * ========================================================== */
addForm.addEventListener("submit", async (event) => {

  // 9.1 - Empêcher le rechargement
  event.preventDefault();

  // 9.2 - Construire FormData (multipart/form-data obligatoire pour image)
  const formData = new FormData();
  formData.append("image", fileInput.files[0]);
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
      displayModalGallery();    // recharger la modale
      refreshMainGallery();     // recharger la galerie principale
      resetForm();              // ÉTAPE 10
      view2.classList.add("hidden");
      view1.classList.remove("hidden");
    } else {
      alert("Erreur lors de l'ajout du projet.");
    }
  } catch (error) {
    console.error("Erreur réseau :", error);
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
  previewContainer.innerHTML = "";
  uploadZone.classList.remove("hidden");
  validateBtn.disabled = true;
  validateBtn.classList.remove("active");
}