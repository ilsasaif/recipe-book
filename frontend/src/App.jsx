import { useEffect, useState } from "react";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL || "http://localhost:3000"}/api/recipes`;

function App() {
  const [recipes, setRecipes] = useState([]);
  const [title, setTitle] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [cookTime, setCookTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isFavorite, setIsFavorite] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  async function loadRecipes() {
    try {
      const response = await fetch(API);
      if (!response.ok) throw new Error("Backend connection failed");
      const data = await response.json();
      setRecipes(data);
      setError("");
    } catch {
      setError("Cannot load recipes. Please check the backend connection.");
    }
  }

  useEffect(() => {
    loadRecipes();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();

    const recipe = {
      title,
      cuisine,
      cookTime: Number(cookTime),
      notes,
      isFavorite
    };

    try {
      const response = await fetch(
        editingId ? `${API}/${editingId}` : API,
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(recipe)
        }
      );

      if (!response.ok) throw new Error("Could not save recipe");

      resetForm();
      await loadRecipes();
    } catch (err) {
      setError(err.message);
    }
  }

  function resetForm() {
    setTitle("");
    setCuisine("");
    setCookTime("");
    setNotes("");
    setIsFavorite(false);
    setEditingId(null);
  }

  function editRecipe(recipe) {
    setTitle(recipe.title);
    setCuisine(recipe.cuisine);
    setCookTime(recipe.cookTime);
    setNotes(recipe.notes || "");
    setIsFavorite(recipe.isFavorite);
    setEditingId(recipe.id);
    window.location.hash = "add";
  }

  async function deleteRecipe(id) {
    if (!window.confirm("Are you sure you want to delete this recipe?")) return;

    try {
      const response = await fetch(`${API}/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) throw new Error("Could not delete recipe");

      await loadRecipes();
    } catch (err) {
      setError(err.message);
    }
  }

  const cuisines = ["All", ...new Set(recipes.map((r) => r.cuisine))];

  const filteredRecipes = recipes.filter((recipe) => {
    const matchesSearch = recipe.title
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCuisine =
      filter === "All" || recipe.cuisine === filter;

    return matchesSearch && matchesCuisine;
  });

  return (
    <div className="app">
      <header className="header">
        <h1>🍲 Recipe Book</h1>
        <nav>
          <a href="#home">Home</a>
          <a href="#recipes">Recipes</a>
          <a href="#add">Add Recipe</a>
        </nav>
      </header>

      <section className="hero" id="home">
        <h2>Your Personal Recipe Collection</h2>
        <p>Discover, save and organize your favorite recipes.</p>
      </section>

      {error && <p className="error">{error}</p>}

      <main>
        <section className="form-section" id="add">
          <h2>{editingId ? "Edit Recipe" : "Add a New Recipe"}</h2>

          <form onSubmit={handleSubmit}>
            <input
              placeholder="Recipe title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <input
              placeholder="Cuisine (e.g. Pakistani)"
              value={cuisine}
              onChange={(e) => setCuisine(e.target.value)}
              required
            />

            <input
              type="number"
              min="1"
              placeholder="Cooking time (minutes)"
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              required
            />

            <textarea
              placeholder="Recipe notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />

            <label className="favorite">
              <input
                type="checkbox"
                checked={isFavorite}
                onChange={(e) => setIsFavorite(e.target.checked)}
              />
              Mark as favorite
            </label>

            <button type="submit">
              {editingId ? "Update Recipe" : "Add Recipe"}
            </button>

            {editingId && (
              <button type="button" className="cancel" onClick={resetForm}>
                Cancel
              </button>
            )}
          </form>
        </section>

        <section className="recipes-section" id="recipes">
          <h2>My Recipes</h2>

          <div className="filters">
            <input
              placeholder="Search recipes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              {cuisines.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="recipe-grid">
            {filteredRecipes.map((recipe) => (
              <article className="recipe-card" key={recipe.id}>
                <div className="recipe-icon">🍽️</div>
                <h3>{recipe.title}</h3>
                <p><strong>Cuisine:</strong> {recipe.cuisine}</p>
                <p><strong>Cooking time:</strong> {recipe.cookTime} minutes</p>
                <p>{recipe.notes}</p>

                {recipe.isFavorite && (
                  <span className="fav">★ Favorite</span>
                )}

                <div className="actions">
                  <button onClick={() => editRecipe(recipe)}>Edit</button>
                  <button
                    className="delete"
                    onClick={() => deleteRecipe(recipe.id)}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>

          {filteredRecipes.length === 0 && (
            <p className="empty">No recipes to display yet.</p>
          )}
        </section>
      </main>

      <footer>
        <p>© 2026 Recipe Book | Made with ❤️</p>
      </footer>
    </div>
  );
}

export default App;