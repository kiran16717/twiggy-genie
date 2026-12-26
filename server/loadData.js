
const fs = require("fs");
const path = require("path");

const dataPath = __dirname;

function loadJSON(filename) {
  const filePath = path.join(dataPath, filename);
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

const restaurants = loadJSON("restaurants.json");
const dishes = loadJSON("dishes.json");
const intents = loadJSON("intents.json");

console.log("Twiggy Genie Dataset Loaded!");
console.log("Restaurants:", restaurants.length);
console.log("Dishes:", dishes.length);
console.log("Intents:", intents.length);

