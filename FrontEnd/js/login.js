// On récupère le formulaire dans le HTML
const loginForm = document.getElementById("login-form");

// On écoute la soumission du formulaire
loginForm.addEventListener("submit", async (event) => {
  // Empêche le rechargement de la page
  event.preventDefault();

  // 1. Récupérer les valeurs saisies par l'utilisateur
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  // 2. Préparer les données à envoyer à l'API
  const userData = {
    email: email,
    password: password
  };

  // 3. Envoyer la requête POST à l'API
  try {
    const response = await fetch("http://localhost:5678/api/users/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(userData)
    });

    // 4. Vérifier la réponse
    if (response.ok) {
      // Connexion réussie : on récupère le token
      const data = await response.json();

      // On stocke le token dans le localStorage du navigateur
      localStorage.setItem("token", data.token);

      // On redirige vers la page d'accueil
      window.location.href = "index.html";
    } else {
      // Mauvais identifiants
      document.getElementById("error-message").textContent =
        "Erreur dans l'identifiant ou le mot de passe";
    }
  } catch (error) {
    // Erreur réseau (serveur down par exemple)
    document.getElementById("error-message").textContent =
      "Une erreur est survenue. Veuillez réessayer.";
    console.error(error);
  }
});