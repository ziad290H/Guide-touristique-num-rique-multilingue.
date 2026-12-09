const coastalCities = new Set(["chefchaouen", "casablanca", "rabat", "essaouira", "tangier", "agadir", "dakhla", "el-jadida", "tiznit", "al-hoceima", "asilah"])
const natureCities = new Set(["chefchaouen", "essaouira", "ouarzazate", "agadir", "merzouga", "dakhla", "ifrane", "al-hoceima", "tiznit", "oujda"])
const cultureCities = new Set(["marrakech", "fes", "meknes", "rabat", "tangier", "tetouan", "el-jadida", "taroudant", "asilah", "tiznit", "oujda"])
const foodCities = new Set(["marrakech", "fes", "essaouira", "meknes", "tetouan", "taroudant", "oujda"])
const affordableCities = new Set(["chefchaouen", "meknes", "ouarzazate", "agadir", "tetouan", "el-jadida", "ifrane", "tiznit", "taroudant", "asilah", "al-hoceima", "oujda"])
const premiumCities = new Set(["marrakech", "casablanca", "tangier", "dakhla", "merzouga"])
const warmWinterCities = new Set(["marrakech", "agadir", "ouarzazate", "essaouira", "merzouga", "dakhla", "tiznit", "taroudant"])

export function rankCities(cities, answers) {
  const preferred = answers.vibe === "coast" ? coastalCities : answers.vibe === "nature" ? natureCities : answers.vibe === "food" ? foodCities : cultureCities
  const interest = answers.interests?.[0]
  const interestSet = interest === "food" ? foodCities : interest === "nature" ? natureCities : interest === "history" || interest === "culture" ? cultureCities : new Set()
  return cities.map((city) => {
    let score = 68
    if (preferred.has(city.id)) score += 14
    if (interestSet.has(city.id)) score += 7
    if (answers.budget === "budget" && affordableCities.has(city.id)) score += 8
    if (answers.budget === "luxury" && premiumCities.has(city.id)) score += 8
    if (answers.budget === "comfort") score += 5
    if ((answers.season === "summer" || answers.season === "spring") && coastalCities.has(city.id)) score += 5
    if (answers.season === "winter" && warmWinterCities.has(city.id)) score += 8
    if (answers.season === "autumn") score += 4
    if (answers.length === "short" && city.id === "casablanca") score += 2
    return { city, score: Math.min(99, score) }
  }).sort((a, b) => b.score - a.score || a.city.name.localeCompare(b.city.name))
}

export function classifyQuotedPrice(price, minimum, maximum) {
  if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(minimum) || !Number.isFinite(maximum) || minimum < 0 || maximum < minimum) {
    throw new RangeError("Price and reference range must be valid positive numbers")
  }
  if (price <= maximum) return "fair"
  if (price <= maximum * 2) return "high"
  return "veryHigh"
}
