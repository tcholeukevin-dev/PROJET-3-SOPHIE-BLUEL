/* ==========================================================
 * FICHIER : login.js
 * RÔLE   : Gérer la page de connexion (login.html)
 *          - Récupérer email + mot de passe saisis
 *          - Envoyer une requête POST à l'API
 *          - Stocker le token JWT et rediriger vers l'accueil
 *
 * ORDRE D'EXÉCUTION (au clic sur "Se connecter") :
 *   ÉTAPE 1 → Empêcher le rechargement de la page
 *   ÉTAPE 2 → Récupérer les valeurs des champs email / password
 *   ÉTAPE 3 → Préparer les données au format JSON
 *   ÉTAPE 4 → Envoyer la requête POST à /api/users/login
 *   ÉTAPE 5 → Si succès : stocker le token + rediriger
 *   ÉTAPE 6 → Si échec : afficher un message d'erreur
 * ========================================================== */


// Sélection du formulaire de connexion
const loginForm = document.getElementById("login-form");


/* ==========================================================
 * ÉCOUTEUR DE SOUMISSION DU FORMULAIRE
 * ----------------------------------------------------------
 * Se déclenche quand l'utilisateur clique sur "Se connecter"
 * ou appuie sur Entrée dans un champ.
 * ========================================================== */
loginForm.addEventListener("submit", async (event) => {

  // ÉTAPE 1 - Empêcher le comportement par défaut (rechargement de la page)
  event.preventDefault();

  // ÉTAPE 2 - Récupérer les valeurs saisies par l'utilisateur
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // ÉTAPE 3 - Préparer l'objet à envoyer à l'API
  const userData = {
    email: email,
    password: password
  };

  try {
    // ÉTAPE 4 - Envoyer la requête POST au serveur
    const response = await fetch("http://localhost:5678/api/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(userData)
    });

    // ÉTAPE 5 - Vérifier si la connexion a réussi
    if (response.ok) {
      // 5.1 - Récupérer la réponse JSON (contient userId + token)
      const data = await response.json();

      // 5.2 - Stocker le token dans le localStorage du navigateur
      localStorage.setItem("token", data.token);

      // 5.3 - Rediriger vers la page d'accueil (mode admin actif)
      window.location.href = "index.html";

    } else {
      // ÉTAPE 6 - Identifiants incorrects → afficher une erreur
      const errorMessage = document.getElementById("error-message");
      errorMessage.textContent = "Erreur dans l'identifiant ou le mot de passe.";
      errorMessage.classList.remove("hidden");
    }

  } catch (error) {
    // En cas de problème réseau (serveur arrêté, pas de connexion...)
    console.error("Erreur de connexion :", error);
  }
});