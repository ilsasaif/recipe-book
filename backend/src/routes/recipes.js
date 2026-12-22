
const express = require("express");
const supabase = require("../db");
const { checkRecipe } = require("../validate");

const router = express.Router();

const toApi = (r) => ({
  id: r.id,
  title: r.title,
  cuisine: r.cuisine,
  cookTime: r.cook_time,
  notes: r.notes,
  isFavorite: r.is_favorite,
  createdAt: r.created_at,
});

function toRow(body) {
  const row = {};
  if (body.title !== undefined) row.title = body.title.trim();
  if (body.cuisine !== undefined) row.cuisine = body.cuisine.trim();
  if (body.cookTime !== undefined) row.cook_time = body.cookTime;
  if (body.notes !== undefined) row.notes = body.notes;
  if (body.isFavorite !== undefined) row.is_favorite = body.isFavorite;
  return row;
}

const isId = (v) => /^[0-9]+$/.test(v);

// GET all recipes
router.get("/", async (req, res) => {
  try {
    let query = supabase.from("recipes").select("*").order("id", { ascending: true });

    if (req.query.cuisine) {
      query = query.eq("cuisine", req.query.cuisine);
    }

    if (req.query.search) {
      query = query.ilike("title", "%" + req.query.search + "%");
    }

    const { data, error } = await query;

    if (error) {
      console.log("SUPABASE ERROR:", error);
      throw error;
    }

    res.status(200).json(data.map(toApi));
  } catch (err) {
    console.error("GET RECIPES ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET one recipe
router.get("/:id", async (req, res) => {
  try {
    if (!isId(req.params.id)) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const { data, error } = await supabase
      .from("recipes")
      .select("*")
      .eq("id", req.params.id)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.status(200).json(toApi(data));
  } catch (err) {
    console.error("GET ONE RECIPE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// CREATE recipe
router.post("/", async (req, res) => {
  try {
    const problem = checkRecipe(req.body, false);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const { data, error } = await supabase
      .from("recipes")
      .insert(toRow(req.body))
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(toApi(data));
  } catch (err) {
    console.error("CREATE RECIPE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// UPDATE recipe
router.patch("/:id", async (req, res) => {
  try {
    if (!isId(req.params.id)) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const problem = checkRecipe(req.body, true);
    if (problem) {
      return res.status(400).json({ message: problem });
    }

    const row = toRow(req.body);

    if (Object.keys(row).length === 0) {
      return res.status(400).json({ message: "Nothing to update" });
    }

    const { data, error } = await supabase
      .from("recipes")
      .update(row)
      .eq("id", req.params.id)
      .select();

    if (error) throw error;

    if (data.length === 0) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.status(200).json(toApi(data[0]));
  } catch (err) {
    console.error("UPDATE RECIPE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// DELETE recipe
router.delete("/:id", async (req, res) => {
  try {
    if (!isId(req.params.id)) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    const { data, error } = await supabase
      .from("recipes")
      .delete()
      .eq("id", req.params.id)
      .select();

    if (error) throw error;

    if (data.length === 0) {
      return res.status(404).json({ message: "Recipe not found" });
    }

    res.status(200).json({ message: "Recipe deleted" });
  } catch (err) {
    console.error("DELETE RECIPE ERROR:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
