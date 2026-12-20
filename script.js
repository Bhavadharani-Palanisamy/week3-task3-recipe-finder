// DOM Elements
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const recipeContainer = document.getElementById("recipeContainer");
const loader = document.getElementById("loader");
const statusMessage = document.getElementById("statusMessage");

// API URL
const API_URL = "https://www.themealdb.com/api/json/v1/1/search.php?s=";

// Debounce Timer
let debounceTimer;

// Fetch Recipes
async function fetchRecipes(searchTerm) {

    if (!searchTerm.trim()) {
        recipeContainer.innerHTML = "";
        statusMessage.textContent = "Please enter a recipe name!";
        return;
    }

    // Show Loading
    loader.classList.remove("hidden");
    recipeContainer.innerHTML = "";
    statusMessage.textContent = "Searching for delicious recipes...";

    try {

        // Fetch API Data
        const response = await fetch(API_URL + encodeURIComponent(searchTerm));

        if (!response.ok) {
            throw new Error("Something went wrong. Please try again!");
        }

        const data = await response.json();

        // Hide Loading
        loader.classList.add("hidden");

        // Check Results
        if (data.meals === null) {
            statusMessage.textContent = "No recipes found. Try another food!";
            return;
        }

        statusMessage.textContent = `Found ${data.meals.length} delicious recipes!`;

        // Display Recipes
        displayRecipes(data.meals);

    } catch (error) {

        loader.classList.add("hidden");

        statusMessage.textContent = "Unable to fetch recipes. Please check your internet connection.";

        console.error("API Error:", error);

    }
}

// Display Recipes
function displayRecipes(meals) {

    recipeContainer.innerHTML = "";

    meals.forEach(meal => {

        const recipeCard = document.createElement("div");

        recipeCard.classList.add("recipe-card");

        recipeCard.innerHTML = `
            <img src="${meal.strMealThumb}" alt="${meal.strMeal}">

            <div class="recipe-info">

                <h3>${meal.strMeal}</h3>

                <button onclick="viewRecipe('${meal.idMeal}')">
                    View Recipe →
                </button>

            </div>
        `;

        recipeContainer.appendChild(recipeCard);

    });

}

// View Recipe Details
async function viewRecipe(id) {

    try {

        loader.classList.remove("hidden");
        statusMessage.textContent = "Loading recipe details...";

        const response = await fetch(
            `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`
        );

        if (!response.ok) {
            throw new Error("Unable to load recipe details");
        }

        const data = await response.json();

        const meal = data.meals[0];

        loader.classList.add("hidden");

        // Display Recipe Details
        const ingredients = [];

        for (let i = 1; i <= 20; i++) {

            const ingredient = meal[`strIngredient${i}`];
            const measure = meal[`strMeasure${i}`];

            if (ingredient && ingredient.trim()) {
                ingredients.push(`<li>${measure} ${ingredient}</li>`);
            }

        }

        recipeContainer.innerHTML = `
            <div class="recipe-details">

                <h2>${meal.strMeal}</h2>

                <img src="${meal.strMealThumb}" 
                     alt="${meal.strMeal}"
                     style="width:100%; max-width:350px; border-radius:15px;">

                <h3>Ingredients</h3>

                <ul>
                    ${ingredients.join("")}
                </ul>

                <h3>Instructions</h3>

                <p>${meal.strInstructions}</p>

                <button onclick="fetchRecipes(searchInput.value)">
                    ← Back to Recipes
                </button>

            </div>
        `;

        statusMessage.textContent = "Your recipe details are ready!";

    } catch (error) {

        loader.classList.add("hidden");

        statusMessage.textContent = "Unable to load recipe details.";

        console.error(error);

    }

}

// Debounce Function
searchInput.addEventListener("input", () => {

    clearTimeout(debounceTimer);

    debounceTimer = setTimeout(() => {

        fetchRecipes(searchInput.value);

    }, 500);

});

// Search Button
searchBtn.addEventListener("click", () => {

    clearTimeout(debounceTimer);

    fetchRecipes(searchInput.value);

});

// Enter Key Support
searchInput.addEventListener("keypress", (event) => {

    if (event.key === "Enter") {

        clearTimeout(debounceTimer);

        fetchRecipes(searchInput.value);

    }

});