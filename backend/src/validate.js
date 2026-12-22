function checkRecipe(body, forUpdate = false) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return "Send a JSON body";
  }

  for (const field of ["title", "cuisine"]) {
    if (!forUpdate || body[field] !== undefined) {
      if (typeof body[field] !== "string" || body[field].trim() === "") {
        return field + " is required and cannot be empty";
      }
    }
  }

  if (body.cookTime !== undefined && body.cookTime !== null) {
    if (!Number.isInteger(body.cookTime) || body.cookTime < 1) {
      return "cookTime must be a whole number of minutes (1 or more)";
    }
  }

  if (body.isFavorite !== undefined && typeof body.isFavorite !== "boolean") {
    return "isFavorite must be true or false";
  }

  if (body.notes !== undefined && typeof body.notes !== "string") {
    return "notes must be text";
  }

  return null;
}

module.exports = { checkRecipe };
