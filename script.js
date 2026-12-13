
const API_URL = "https://graphql.anilist.co";

const movieGrid = document.getElementById("movieGrid");
const seriesGrid = document.getElementById("seriesGrid");
const animeGrid = document.getElementById("animeGrid");

let allContent = [];

// ANIME CATALOGUE
async function loadAnime() {
    animeGrid.innerHTML = '<p class="loading">Loading anime...</p>';

    const query = `
    query {
        Page(page: 1, perPage: 12) {
            media(type: ANIME, sort: POPULARITY_DESC) {
                id
                title {
                    romaji
                    english
                }
                coverImage {
                    large
                }
                seasonYear
                episodes
                averageScore
            }
        }
    }`;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json"
            },
            body: JSON.stringify({ query })
        });

        if (!response.ok) {
            throw new Error("Catalogue unavailable");
        }

        const result = await response.json();
        const anime = result.data.Page.media;

        allContent = anime.map(item => ({
            id: item.id,
            title: item.title.english || item.title.romaji,
            image: item.coverImage.large,
            year: item.seasonYear || "Unknown",
            episodes: item.episodes || "?",
            score: item.averageScore || "N/A",
            category: "Anime"
        }));

        displayAnime(allContent);

    } catch (error) {
        animeGrid.innerHTML =
            '<p class="loading">Unable to load anime. Please try again later.</p>';

        console.error(error);
    }
}

// DISPLAY ANIME
function displayAnime(items) {
    animeGrid.innerHTML = "";

    if (items.length === 0) {
        animeGrid.innerHTML =
            '<p class="loading">No results found.</p>';
        return;
    }

    items.forEach(item => {
        const card = document.createElement("article");
        card.className = "movie-card";

        const image = document.createElement("img");
        image.src = item.image;
        image.alt = item.title;
        image.loading = "lazy";

        const info = document.createElement("div");
        info.className = "movie-info";

        const title = document.createElement("h3");
        title.textContent = item.title;

        const details = document.createElement("p");
        details.textContent =
            `${item.year} · ${item.episodes} episodes`;

        info.append(title, details);
        card.append(image, info);

        card.addEventListener("click", () => {
            alert(
                `${item.title}\n\nAnime information\nYear: ${item.year}\nEpisodes: ${item.episodes}\nScore: ${item.score}`
            );
        });

        animeGrid.appendChild(card);
    });
}

// SEARCH
function searchContent() {
    const keyword = prompt("What are you looking for?");

    if (keyword === null) return;

    const search = keyword.trim().toLowerCase();

    if (!search) {
        displayAnime(allContent);
        return;
    }

    const results = allContent.filter(item =>
        item.title.toLowerCase().includes(search)
    );

    displayAnime(results);
}

// NAVIGATION BUTTONS
document.getElementById("searchButton")
    .addEventListener("click", searchContent);

document.getElementById("exploreButton")
    .addEventListener("click", () => {
        document.getElementById("movies")
            .scrollIntoView({ behavior: "smooth" });
    });

document.getElementById("loginButton")
    .addEventListener("click", () => {
        alert("NRKOVERSE private access is coming soon!");
    });

// INITIALIZE
loadAnime();
