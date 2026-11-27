const RATINGS_KEY = 'vortigo_ratings';

function loadUserRatings() {
  try {
    return JSON.parse(localStorage.getItem(RATINGS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveUserRatings(map) {
  localStorage.setItem(RATINGS_KEY, JSON.stringify(map));
}

export function getUserRating(gameId) {
  const map = loadUserRatings();
  return Number(map[gameId]) || 0;
}

export function setUserRating(gameId, stars) {
  const map = loadUserRatings();
  map[gameId] = stars;
  saveUserRatings(map);
}

export function getGameRatingSummary(game) {
  const userStars = getUserRating(game.id);
  const baseAvg = game.baseRating ?? 4.8;
  const baseCount = game.baseVotes ?? 15;

  if (!userStars) {
    return {
      average: baseAvg,
      count: baseCount,
      userStars: 0,
      formatted: `${baseAvg.toFixed(1).replace('.', ',')} / 5`
    };
  }

  const totalCount = baseCount + 1;
  const average = (baseAvg * baseCount + userStars) / totalCount;
  return {
    average,
    count: totalCount,
    userStars,
    formatted: `${average.toFixed(1).replace('.', ',')} / 5`
  };
}
