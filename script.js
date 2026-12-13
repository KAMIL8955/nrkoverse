
const animeGrid = document.getElementById("animeGrid");
const movieGrid = document.getElementById("movieGrid");
const seriesGrid = document.getElementById("seriesGrid");

const ANILIST_API = "https://graphql.anilist.co";
const ARCHIVE_API = "https://archive.org/advancedsearch.php";

function showMessage(container, message) {
  if (container) container.textContent = message;
}

function createCard({ title, image, details, action }) {
  const card = document.createElement("article");
  card.className = "card";

  if (image) {
    const img = document.createElement("img");
    img.src = image;
    img.alt = title;
    img.loading = "lazy";
    card.appendChild(img);
  }

  const heading = document.createElement("h3");
  heading.textContent = title;
  card.appendChild(heading);

  const description = document.createElement("p");
  description.textContent = details || "";
  card.appendChild(description);

  if (action) {
    const link = document.createElement("a");
    link.href = action.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = action.label;
    card.appendChild(link);
  }

  return card;
}

// ANIME: catalogue d'informations AniList
async function loadAnime() {
  if (!animeGrid) return;

  showMessage(animeGrid, "Chargement des animes...");

  const query = `
    query {
      Page(page: 1, perPage: 18) {
        media(type: ANIME, sort: POPULARITY_DESC) {
          title { romaji english }
          coverImage { large }
          episodes
          averageScore
          seasonYear
        }
      }
    }
  `;

  try {
    const response = await fetch(ANILIST_API, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query })
    });

    if (!response.ok) throw new Error("AniList indisponible");

    const result = await response.json();
    animeGrid.replaceChildren();

    result.data.Page.media.forEach(anime => {
      animeGrid.appendChild(createCard({
        title: anime.title.english || anime.title.romaji || "Anime",
        image: anime.coverImage.large,
        details: `${anime.seasonYear || "Année inconnue"} • ${anime.episodes || "?"} épisodes • Note : ${anime.averageScore || "N/A"}/100`
      }));
    });
  } catch (error) {
    showMessage(animeGrid, "Impossible de charger le catalogue d'animes pour le moment.");
  }
}

// FILMS: recherche de contenus avec licence déclarée domaine public
async function loadMovies() {
  if (!movieGrid) return;

  showMessage(movieGrid, "Recherche de films...");

  const params = new URLSearchParams();
  params.set(
    "q",
    "mediatype:movies AND licenseurl:http*publicdomain*"
  );
  params.append("fl[]", "identifier");
  params.append("fl[]", "title");
  params.append("fl[]", "year");
  params.append("fl[]", "licenseurl");
  params.set("rows", "18");
  params.set("page", "1");
  params.set("output", "json");

  try {
    const response = await fetch(`${ARCHIVE_API}?${params.toString()}`);

    if (!response.ok) throw new Error("Archive indisponible");

    const result = await response.json();
    const movies = result.response?.docs || [];

    movieGrid.replaceChildren();

    if (movies.length === 0) {
      showMessage(movieGrid, "Aucun film trouvé pour le moment.");
      return;
    }

    movies.forEach(movie => {
      const identifier = movie.identifier;
      if (!identifier) return;

      movieGrid.appendChild(createCard({
        title: movie.title || "Film sans titre",
        image: `https://archive.org/services/img/${encodeURIComponent(identifier)}`,
        details: `${movie.year || "Année inconnue"} • Licence déclarée : domaine public. À vérifier avant utilisation.`,
        action: {
          url: `https://archive.org/details/${encodeURIComponent(identifier)}`,
          label: "Voir la fiche et regarder"
        }
      }));
    });
  } catch (error) {
    showMessage(
      movieGrid,
      "Le catalogue de films est temporairement indisponible. Réessaie plus tard."
    );
  }
}

// SERIES: en attente de sources officielles autorisées
function loadSeries() {
  if (!seriesGrid) return;

  showMessage(
    seriesGrid,
    "Les séries seront ajoutées lorsque nous aurons des sources officielles autorisant leur diffusion gratuite."
  );
}

// RECHERCHE
function setupSearch() {
  const searchButton = document.querySelector("#searchBtn");
  if (!searchButton) return;

  searchButton.addEventListener("click", () => {
    const term = prompt("Que souhaites-tu rechercher ?");
    if (!term) return;

    const cards = document.querySelectorAll(".card");
    const normalizedTerm = term.toLowerCase();

    cards.forEach(card => {
      const title = card.querySelector("h3")?.textContent || "";
      card.style.display = title.toLowerCase().includes(normalizedTerm)
        ? ""
        : "none";
    });
  });
}

// BOUTON EXPLORER
function setupExplore() {
  const exploreButton = document.querySelector("#exploreBtn");

  if (exploreButton) {
    exploreButton.addEventListener("click", () => {
      document.querySelector("#movies")?.scrollIntoView({
        behavior: "smooth"
      });
    });
  }
}

// ACCÈS PRIVÉ
function setupSignIn() {
  const signInButton = document.querySelector("#signInBtn");

  if (signInButton) {
    signInButton.addEventListener("click", () => {
      alert("NRKOVERSE : l'accès privé par invitation arrive bientôt.");
    });
  }
}

// INITIALISATION
loadAnime();
loadMovies();
loadSeries();
setupSearch();
setupExplore();
setupSignIn();
