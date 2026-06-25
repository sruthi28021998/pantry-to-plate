// This uses the 'search' endpoint, which is much broader than the 'filter' endpoint
export const fetchRecipesByIngredients = async (query) => {
  // 's' searches by the name of the meal (matches more items)
  const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${query}`;
  const response = await fetch(url);
  const data = await response.json();
  return data.meals || [];
};

export const fetchRecipeDetails = async (id) => {
  const url = `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${id}`;
  const response = await fetch(url);
  const data = await response.json();
  return data.meals ? data.meals[0] : null;
};

export const fetchRandomRecipe = async () => {
  const response = await fetch(`https://www.themealdb.com/api/json/v1/1/random.php`);
  const data = await response.json();
  return data.meals[0];
};