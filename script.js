// Get HTML elements
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");
const results = document.getElementById("results");
const resultCount = document.getElementById("resultCount");

const loadingState = document.getElementById("loadingState");
const errorState = document.getElementById("errorState");
const noResultsState = document.getElementById("noResultsState");
const emptyState = document.querySelector(".empty-state");

// Listen for form submission
searchForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const query = searchInput.value.trim();

    // Ignore empty searches
    if (!query) {
        return;
    }

    // Reset previous results and messages
    results.innerHTML = "";
    emptyState.hidden = true;
    errorState.hidden = true;
    noResultsState.hidden = true;

    resultCount.textContent = `Searching for "${query}"...`;

    // Show loading state
    loadingState.hidden = false;

    try {

        // Build API URL
        const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(query)}&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url&iiurlwidth=400&format=json&origin=*`;

        // Fetch data
        const response = await fetch(url);

        // Check HTTP response
        if (!response.ok) {
            throw new Error("Failed to fetch images");
        }

        // Parse JSON
        const data = await response.json();

        // Convert pages object into an array
        const pages = data.query?.pages || {};
        const imageResults = Object.values(pages).filter(
            item => item.imageinfo && item.imageinfo[0]
        );

        // Check if results are empty
        if (imageResults.length === 0) {
            noResultsState.hidden = false;
            resultCount.textContent = `No results found for "${query}".`;
            return;
        }

        // Update result count
        resultCount.textContent =
            `Showing ${imageResults.length} results for "${query}"`;

        // Create image cards
        imageResults.forEach((item) => {

            const imageInfo = item.imageinfo[0];

            // Create card
            const card = document.createElement("div");
            card.className = "image-card";

            // Create image
            const image = document.createElement("img");
            image.src = imageInfo.thumburl || imageInfo.url;
            image.alt = item.title;
            image.loading = "lazy";

            // Create caption
            const caption = document.createElement("h3");
            caption.textContent = item.title
                .replace("File:", "")
                .replaceAll("_", " ");

            // Add elements to card
            card.appendChild(image);
            card.appendChild(caption);

            // Add card to grid
            results.appendChild(card);
        });

    } catch (error) {

        // Show friendly error message
        console.error("Image search error:", error);

        errorState.hidden = false;
        resultCount.textContent = "Unable to load images.";

    } finally {

        // Always hide loading indicator
        loadingState.hidden = true;

    }

});
