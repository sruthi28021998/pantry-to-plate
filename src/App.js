import React, { useState } from 'react';
import { fetchRecipesByIngredients, fetchRecipeDetails } from './services/recipeService';

function App() {
  const [ingredient, setIngredient] = useState('');
  const [recipes, setRecipes] = useState([]);
  const [details, setDetails] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [pantry, setPantry] = useState([]); 
  const [newItem, setNewItem] = useState('');

  const synonyms = {
    'brinjal': 'eggplant',
    'kaju': 'cashew',
    'spring onion': 'onion',
    'spud': 'potato',
    'cauliflower': 'cabbage'
  };

  const popularIngredients = ['Chicken', 'Beef', 'Pasta', 'Eggplant', 'Potato', 'Cabbage'];

  const search = async (q = ingredient) => {
    if (!q) return;
    setErrorMsg('');
    
    const items = q.split(',').map(item => item.trim().toLowerCase());
    const primaryItem = items[0]; 
    const finalQuery = synonyms[primaryItem] || primaryItem;

    try {
      const data = await fetchRecipesByIngredients(finalQuery);
      
      if (!data || data.length === 0) {
        setErrorMsg(`No recipes for '${primaryItem}'. Try one of our popular ingredients below.`);
        setRecipes([]);
      } else {
        setRecipes(data);
      }
    } catch (err) {
      setErrorMsg("Error connecting to the service. Please try again.");
    }
  };

  return React.createElement('div', { style: { padding: '20px', textAlign: 'center', fontFamily: 'Arial' } }, [
    React.createElement('h1', { key: 'h1' }, 'Pantry-to-Plate'),
    
    // Capability Hint
    React.createElement('p', { key: 'hint', style: { fontSize: '0.9em', color: '#666' } }, 
      'Tip: Optimized for savory ingredients (e.g., Vegetables, Meat, Pasta).'),

    // --- PANTRY SECTION ---
    React.createElement('div', { key: 'pantry', style: { marginBottom: '30px', background: '#f9f9f9', padding: '15px', borderRadius: '10px' } }, [
      React.createElement('h3', null, 'My Pantry'),
      React.createElement('input', { 
        placeholder: 'Add item...', value: newItem, onChange: (e) => setNewItem(e.target.value) 
      }),
      React.createElement('button', { 
        onClick: () => { if (newItem) { setPantry([...pantry, newItem]); setNewItem(''); } } 
      }, 'Add'),
      React.createElement('button', { 
        onClick: () => setPantry([]), style: { marginLeft: '5px' } 
      }, 'Clear'),
      React.createElement('p', null, 'Items: ' + pantry.join(', ')),
      React.createElement('button', { 
        onClick: () => search(pantry.join(',')) 
      }, 'Find Recipes for my Pantry')
    ]),
    
    // --- SEARCH UI ---
    React.createElement('input', { 
      key: 'in', value: ingredient, onChange: (e) => setIngredient(e.target.value), 
      placeholder: 'Search ingredient...', style: { padding: '8px' } 
    }),
    React.createElement('button', { key: 'btn', onClick: () => search(), style: { marginLeft: '10px', padding: '8px' } }, 'Search'),
    
    // Popular Categories
    React.createElement('div', { key: 'pops', style: { marginTop: '15px' } }, [
      React.createElement('p', { style: { fontSize: '0.8em' } }, 'Popular: '),
      ...popularIngredients.map(ing => 
        React.createElement('button', { key: ing, onClick: () => search(ing), style: { margin: '0 5px' } }, ing)
      )
    ]),
    
    errorMsg ? React.createElement('p', { key: 'err', style: { color: 'red', marginTop: '20px' } }, errorMsg) : null,

    // Recipe Grid
    React.createElement('div', { 
      key: 'grid', style: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginTop: '20px' } 
    }, recipes.map(r => 
      React.createElement('div', { key: r.idMeal, style: { border: '1px solid #ddd', borderRadius: '10px', padding: '10px', boxShadow: '2px 2px 10px #eee' } }, [
        React.createElement('img', { src: r.strMealThumb, style: { width: '100%', borderRadius: '8px' } }),
        React.createElement('h4', { style: { margin: '10px 0' } }, r.strMeal),
        // Visual Match Indicator
        pantry.length > 0 && r.strMeal.toLowerCase().includes(pantry[0].toLowerCase()) 
          ? React.createElement('p', { style: { color: 'green', fontSize: '0.8em', fontWeight: 'bold' } }, '✓ Matches your pantry') 
          : null,
        React.createElement('button', { onClick: async () => setDetails(await fetchRecipeDetails(r.idMeal)) }, 'View Instructions')
      ])
    )),

    // Detail Modal
    details ? React.createElement('div', { 
      key: 'modal', style: { position: 'fixed', inset: '50px', background: 'white', overflowY: 'auto', padding: '30px', border: '2px solid #333', zIndex: 1000, borderRadius: '15px' } 
    }, [
      React.createElement('h2', null, details.strMeal),
      React.createElement('h3', null, 'Ingredients:'),
      React.createElement('ul', { style: { textAlign: 'left' } }, 
        Array.from({ length: 20 }).map((_, i) => details[`strIngredient${i+1}`] ? 
          React.createElement('li', { key: i }, `${details[`strIngredient${i+1}`]} - ${details[`strMeasure${i+1}`]}`) : null)
      ),
      React.createElement('h3', null, 'Instructions:'),
      React.createElement('p', { style: { textAlign: 'left', lineHeight: '1.6' } }, details.strInstructions),
      React.createElement('button', { onClick: () => setDetails(null), style: { padding: '10px 20px' } }, 'Close')
    ]) : null
  ]);
}

export default App;