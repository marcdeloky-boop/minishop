/**
 * Validation de formulaire réutilisable.
 *
 * champs : liste d'objets { id, test?, message?, messageVide? }
 *  - id          : id du champ (input, select ou textarea)
 *  - test        : fonction qui retourne true si la valeur est valide
 *  - message     : message d'erreur si le test échoue
 *  - messageVide : message d'erreur si le champ est vide (facultatif)
 *
 * Le message d'erreur s'affiche dans l'élément d'id "erreur-" + id.
 */
export function creerValidateur(champs) {
  function trouverChamp(id) {
    return champs.find((champ) => champ.id === id);
  }

  function lireMessageErreur(champ, valeur) {
    if (valeur.trim() === "") {
      return champ.messageVide || "Ce champ est obligatoire.";
    }
    if (champ.test && !champ.test(valeur)) {
      return champ.message;
    }
    return "";
  }

  function afficherErreur(champ, message) {
    const element = document.querySelector("#" + champ.id);
    const zone = document.querySelector("#erreur-" + champ.id);
    zone.textContent = message;
    element.classList.toggle("input-error", message !== "");
    if (message !== "") {
      element.setAttribute("aria-invalid", "true");
    } else {
      element.removeAttribute("aria-invalid");
    }
  }

  function validerChamp(champ) {
    const valeur = document.querySelector("#" + champ.id).value;
    const message = lireMessageErreur(champ, valeur);
    afficherErreur(champ, message);
    return message === "";
  }

  /** Valide tous les champs, met le focus sur le premier invalide. */
  function validerTout() {
    let premierInvalide = null;
    champs.forEach((champ) => {
      if (!validerChamp(champ) && !premierInvalide) {
        premierInvalide = champ;
      }
    });
    if (premierInvalide) {
      document.querySelector("#" + premierInvalide.id).focus();
      return false;
    }
    return true;
  }

  function reinitialiser() {
    champs.forEach((champ) => afficherErreur(champ, ""));
  }

  /** Valide un champ quand on le quitte, et corrige l'erreur en direct. */
  function brancher(formulaire) {
    formulaire.addEventListener("focusout", (event) => {
      const champ = trouverChamp(event.target.id);
      if (champ) {
        validerChamp(champ);
      }
    });

    formulaire.addEventListener("input", (event) => {
      const champ = trouverChamp(event.target.id);
      if (champ && event.target.classList.contains("input-error")) {
        validerChamp(champ);
      }
    });
  }

  return { validerTout, reinitialiser, brancher };
}