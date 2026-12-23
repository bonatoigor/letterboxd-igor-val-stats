import filmsData from "@/data/films_stats.json";
import failedFilmsData from "@/data/failed_films.json";
import coupleWatchedData from "@/data/couple_watched.json";
import watchedSlugsData from "@/data/watched_slugs.json";
import watchNextExcludedData from "@/data/watch_next_excluded.json";

// Whose choice the film was. New picks reach the queue as "<slug>|<pick>" because the deployed
// trigger-film-update function only keeps slug and ratings; process_queue.py splits them.
export type Pick = "Igor" | "Valeria" | "Cinema" | "Others";
export const PICKS: Pick[] = ["Igor", "Valeria", "Cinema", "Others"];

export interface FailedFilm {
  slug: string;
  rating_i: number;
  rating_v: number;
  pick?: Pick;
  timestamp: string;
}

export const getFailedFilms = (): FailedFilm[] => failedFilmsData as FailedFilm[];

export interface GeneralInfo {
  Total_Movies: number;
  Compatibility: number;
  Sum_Rating_Igor: number;
  Sum_Rating_Valeria: number;
  Avatar_Igor: string;
  Avatar_Valeria: string;
}

export interface SimilarFilm {
  id: string;
  slug?: string;
  title: string;
  year?: number | null;
  url: string;
  poster: string | null;
}

export interface Movie {
  id: number;
  Film_title: string;
  Poster_Movie: string;
  Release_year: number;
  Director: string;
  Description: string;
  Cast: string[];
  Average_rating: number;
  Genres: string[];
  Themes: string[];
  Nanogenres: string[];
  Runtime: number;
  Countries: string[];
  Original_language: string;
  Spoken_languages: string[];
  Studios: string[];
  Film_URL: string;
  Similar_Films?: SimilarFilm[];
  Rating_Igor: number;
  Rating_Valeria: number;
  Pick?: Pick;
}

export const getGeneralInfo = (): GeneralInfo => filmsData.General_Info[0] as GeneralInfo;
export const getMovies = (): Movie[] => filmsData.Movies_Info as Movie[];

export interface FrequencyItem {
  name: string;
  count: number;
  percentage: number;
}

export function getTopGenres(movies: Movie[], limit = 10): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    m.Genres.filter((g) => g.split(" ").length <= 3).forEach((g) => {
      freq[g] = (freq[g] || 0) + 1;
    });
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}

export function getTopCountries(movies: Movie[], limit = 10): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    m.Countries.forEach((c) => {
      freq[c] = (freq[c] || 0) + 1;
    });
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}

export interface RatedGenre {
  name: string;
  avgIgor: number;
  avgValeria: number;
}

export function getHighestRatedGenres(movies: Movie[], limit = 8): RatedGenre[] {
  const genreRatings: Record<string, { igorSum: number; valeriaSum: number; count: number }> = {};
  movies.forEach((m) => {
    m.Genres.filter((g) => g.split(" ").length <= 3).forEach((g) => {
      if (!genreRatings[g]) genreRatings[g] = { igorSum: 0, valeriaSum: 0, count: 0 };
      genreRatings[g].igorSum += m.Rating_Igor;
      genreRatings[g].valeriaSum += m.Rating_Valeria;
      genreRatings[g].count += 1;
    });
  });
  return Object.entries(genreRatings)
    .filter(([, v]) => v.count >= 5)
    .map(([name, v]) => ({
      name,
      avgIgor: v.igorSum / v.count,
      avgValeria: v.valeriaSum / v.count,
    }))
    .sort((a, b) => (b.avgIgor + b.avgValeria) / 2 - (a.avgIgor + a.avgValeria) / 2)
    .slice(0, limit);
}

export function getTopDirectors(movies: Movie[], limit = 8): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    freq[m.Director] = (freq[m.Director] || 0) + 1;
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}

export function getHighestRatedMovies(movies: Movie[], limit = 12): Movie[] {
  return [...movies]
    .sort((a, b) => (b.Rating_Igor + b.Rating_Valeria) / 2 - (a.Rating_Igor + a.Rating_Valeria) / 2)
    .slice(0, limit);
}

// Sum of the Letterboxd averages, comparable to Sum_Rating_Igor / Sum_Rating_Valeria.
export function getGlobalRatingSum(movies: Movie[]): string {
  const sum = movies.reduce((acc, m) => acc + (m.Average_rating || 0), 0);
  return sum.toFixed(1);
}

export function getRecentMovies(movies: Movie[], limit = 12): Movie[] {
  return [...movies]
    .sort((a, b) => b.Release_year - a.Release_year || b.id - a.id)
    .slice(0, limit);
}

export function getDecadeDistribution(movies: Movie[]) {
  const decades: Record<string, number> = {};
  movies.forEach((m) => {
    if (typeof m.Release_year !== "number" || Number.isNaN(m.Release_year)) return;
    const decade = `${Math.floor(m.Release_year / 10) * 10}s`;
    decades[decade] = (decades[decade] || 0) + 1;
  });
  return Object.entries(decades)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, count]) => ({ name, count }));
}

export function getTotalHours(movies: Movie[]): number {
  const totalMinutes = movies.reduce((sum, m) => sum + (m.Runtime || 0), 0);
  return totalMinutes / 60; 
}

export function getTotalDays(movies: Movie[]): number {
  return getTotalHours(movies) / 24;
}

export function getUniqueDirectorsCount(movies: Movie[]): number {
  return new Set(movies.map((m) => m.Director)).size;
}

export function getUniqueCountriesCount(movies: Movie[]): number {
  const countries = new Set<string>();
  movies.forEach((m) => m.Countries.forEach((c) => countries.add(c)));
  return countries.size;
}

export function getTopActors(movies: Movie[], limit = 10): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    m.Cast.forEach((actor) => {
      freq[actor] = (freq[actor] || 0) + 1;
    });
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}

export function getUniqueLanguagesCount(movies: Movie[]): number {
  const langs = new Set<string>();
  movies.forEach((m) => m.Spoken_languages?.forEach((l) => langs.add(l)));
  return langs.size;
}

export function getTopLanguages(movies: Movie[], limit = 10): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    m.Spoken_languages?.forEach((lang) => {
      freq[lang] = (freq[lang] || 0) + 1;
    });
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}

export function getTopThemes(movies: Movie[], limit = 10): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    m.Themes?.forEach((lang) => {
      freq[lang] = (freq[lang] || 0) + 1;
    });
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}

export function getTopNanogenres(movies: Movie[], limit = 10): FrequencyItem[] {
  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    m.Nanogenres?.forEach((lang) => {
      freq[lang] = (freq[lang] || 0) + 1;
    });
  });
  const sorted = Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
  const max = sorted[0]?.[1] || 1;
  return sorted.map(([name, count]) => ({
    name,
    count,
    percentage: (count / max) * 100,
  }));
}


export function getTopKeywords(movies: Movie[], limit = 25): { word: string; count: number }[] {
  const stopWords = new Set([
    "a","an","the","and","or","but","in","on","at","to","for","of","with","by","from","is","are","was","were","be","been","being",
    "have","has","had","do","does","did","will","would","could","should","may","might","shall","can","need","must",
    "it","its","he","she","they","them","their","his","her","him","we","our","you","your","i","my","me","us",
    "this","that","these","those","who","which","what","where","when","how","why","if","then","than","so","as",
    "not","no","nor","up","out","about","into","over","after","before","between","under","again","further",
    "once","here","there","all","each","every","both","few","more","most","other","some","such","only","own",
    "same","too","very","just","also","now","new","one","two","three","find","finds","young",
    "world","story","film","movie","while","through","during","against","himself","herself","themselves",
    "whose","whom","get","gets","set","sets","back","way","around","take","takes","make","makes","goes","come",
    "becomes","begins","turns","must","however","yet","upon","among","across","along","within","without", "off",
    "tells", "shows", "following", "features", "includes", "including", "involved", 
    "living", "named", "called", "starts", "starting", "meets", "meeting", "becomes", 
    "became", "taken", "made", "seen", "gives", "given", "known", "years", "time", 
    "days", "everything", "something", "anything", "another", "others", "discovers", "soon",
    "together", "first", "last", "home", "place", "someone", "everyone", "looking",
    "de","le","la","les","un","une","des","et","en","du","que","qui","dans","par","pour","sur","au","aux",
    "se","ce","son","sa","ses","il","elle","ils","elles","est","sont","ne","pas","di","da","del","della"
  ]);

  const freq: Record<string, number> = {};
  movies.forEach((m) => {
    if (!m.Description) return;
    const words = m.Description.toLowerCase().replace(/[^a-záàâãéèêíïóôõúüç'-]/g, " ").split(/\s+/);
    words.forEach((w) => {
      const clean = w.replace(/^['-]+|['-]+$/g, "");
      if (clean.length > 2 && !stopWords.has(clean)) {
        freq[clean] = (freq[clean] || 0) + 1;
      }
    });
  });

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count }));
}

// --- Igor vs Valéria ---

const isRatedByBoth = (m: Movie) => m.Rating_Igor > 0 && m.Rating_Valeria > 0;

export function getBiggestDisagreements(movies: Movie[], limit = 6): Movie[] {
  return movies
    .filter((m) => isRatedByBoth(m) && m.Rating_Igor !== m.Rating_Valeria)
    .sort((a, b) =>
      Math.abs(b.Rating_Igor - b.Rating_Valeria) - Math.abs(a.Rating_Igor - a.Rating_Valeria) ||
      a.Film_title.localeCompare(b.Film_title))
    .slice(0, limit);
}

export interface GenreRatingGap extends RatedGenre {
  count: number;
}

// Genres where Igor's and Valéria's averages differ the most.
export function getGenreRatingsByPerson(movies: Movie[], limit = 8, minCount = 5): GenreRatingGap[] {
  const genreRatings: Record<string, { igorSum: number; valeriaSum: number; count: number }> = {};
  movies.filter(isRatedByBoth).forEach((m) => {
    m.Genres.filter((g) => g.split(" ").length <= 3).forEach((g) => {
      if (!genreRatings[g]) genreRatings[g] = { igorSum: 0, valeriaSum: 0, count: 0 };
      genreRatings[g].igorSum += m.Rating_Igor;
      genreRatings[g].valeriaSum += m.Rating_Valeria;
      genreRatings[g].count += 1;
    });
  });
  return Object.entries(genreRatings)
    .filter(([, v]) => v.count >= minCount)
    .map(([name, v]) => ({
      name,
      count: v.count,
      avgIgor: v.igorSum / v.count,
      avgValeria: v.valeriaSum / v.count,
    }))
    .sort((a, b) => Math.abs(b.avgIgor - b.avgValeria) - Math.abs(a.avgIgor - a.avgValeria))
    .slice(0, limit);
}

export interface RatingBucket {
  rating: number;
  igor: number;
  valeria: number;
}

export function getRatingDistribution(movies: Movie[]): RatingBucket[] {
  const buckets: RatingBucket[] = Array.from({ length: 10 }, (_, i) => ({ rating: (i + 1) * 0.5, igor: 0, valeria: 0 }));
  movies.filter(isRatedByBoth).forEach((m) => {
    const bi = buckets.find((b) => b.rating === m.Rating_Igor);
    const bv = buckets.find((b) => b.rating === m.Rating_Valeria);
    if (bi) bi.igor += 1;
    if (bv) bv.valeria += 1;
  });
  return buckets;
}

export interface RaterStats {
  avg: number;
  stdDev: number;
  vsCommunity: number;
}

export function getRaterStats(movies: Movie[]): { igor: RaterStats; valeria: RaterStats } {
  const rated = movies.filter(isRatedByBoth);
  const withAvg = rated.filter((m) => m.Average_rating > 0);
  const stats = (pick: (m: Movie) => number): RaterStats => {
    if (rated.length === 0) return { avg: 0, stdDev: 0, vsCommunity: 0 };
    const avg = rated.reduce((acc, m) => acc + pick(m), 0) / rated.length;
    const variance = rated.reduce((acc, m) => acc + (pick(m) - avg) ** 2, 0) / rated.length;
    const vsCommunity = withAvg.length
      ? withAvg.reduce((acc, m) => acc + pick(m) - m.Average_rating, 0) / withAvg.length
      : 0;
    return { avg, stdDev: Math.sqrt(variance), vsCommunity };
  };
  return { igor: stats((m) => m.Rating_Igor), valeria: stats((m) => m.Rating_Valeria) };
}

export interface CriticGapItem {
  movie: Movie;
  coupleAvg: number;
  gap: number;
}

// Films where the couple's average strays furthest from the Letterboxd average.
export function getCriticGap(movies: Movie[], limit = 4): { above: CriticGapItem[]; below: CriticGapItem[] } {
  const items = movies
    .filter((m) => isRatedByBoth(m) && m.Average_rating > 0)
    .map((m) => {
      const coupleAvg = (m.Rating_Igor + m.Rating_Valeria) / 2;
      return { movie: m, coupleAvg, gap: coupleAvg - m.Average_rating };
    })
    .sort((a, b) => b.gap - a.gap);
  return {
    above: items.filter((i) => i.gap > 0).slice(0, limit),
    below: items.filter((i) => i.gap < 0).reverse().slice(0, limit),
  };
}

// --- Whose pick ---

export interface PickStats {
  pick: Pick;
  count: number;
  share: number;
  avgIgor: number;
  avgValeria: number;
  avgCouple: number;
  best: Movie | null;
}

// Counts use every film; averages and the best pick only use films both of us rated.
export function getPickStats(movies: Movie[]): PickStats[] {
  return PICKS.map((pick) => {
    const picked = movies.filter((m) => m.Pick === pick);
    const rated = picked.filter(isRatedByBoth);
    const avg = (score: (m: Movie) => number) =>
      rated.length ? rated.reduce((acc, m) => acc + score(m), 0) / rated.length : 0;
    const couple = (m: Movie) => (m.Rating_Igor + m.Rating_Valeria) / 2;
    const best = [...rated].sort((a, b) => couple(b) - couple(a) || b.Average_rating - a.Average_rating)[0] ?? null;
    return {
      pick,
      count: picked.length,
      share: movies.length ? (picked.length / movies.length) * 100 : 0,
      avgIgor: avg((m) => m.Rating_Igor),
      avgValeria: avg((m) => m.Rating_Valeria),
      avgCouple: avg(couple),
      best,
    };
  });
}

// --- Watch next ---

export interface Recommendation {
  film: SimilarFilm;
  score: number;
  because: Movie[];
}

const slugFromUrl = (url: string) => url.replace(/\/+$/, "").split("/").pop() ?? "";

// Unwatched films that Letterboxd lists as similar to the ones we rated well,
// scored by the couple's average rating of each film that points to them.
// Skips unreleased films, films we logged, anything either of us marked as watched on
// Letterboxd (watched_slugs.json, synced daily) and the manual "already seen" list.
export function getRecommendations(
  movies: Movie[],
  limit = 12,
  minRating = 3,
  extraExcluded: Iterable<string> = [],
): Recommendation[] {
  const watched = new Set([
    ...movies.map((m) => slugFromUrl(m.Film_URL)),
    ...(coupleWatchedData as string[]),
    ...(watchedSlugsData as string[]),
    ...(watchNextExcludedData as string[]),
    ...extraExcluded,
  ]);
  const currentYear = new Date().getFullYear();
  const recs: Record<string, Recommendation> = {};
  movies.filter(isRatedByBoth).forEach((m) => {
    const coupleAvg = (m.Rating_Igor + m.Rating_Valeria) / 2;
    if (coupleAvg < minRating) return;
    (m.Similar_Films ?? []).forEach((film) => {
      const slug = film.slug ?? slugFromUrl(film.url);
      const unreleased = !film.year || film.year > currentYear;
      if (!film.poster || unreleased || watched.has(slug)) return;
      if (!recs[slug]) recs[slug] = { film, score: 0, because: [] };
      recs[slug].score += coupleAvg;
      recs[slug].because.push(m);
    });
  });
  return Object.values(recs)
    .map((r) => ({
      ...r,
      because: [...r.because].sort((a, b) => b.Rating_Igor + b.Rating_Valeria - (a.Rating_Igor + a.Rating_Valeria)),
    }))
    .sort((a, b) => b.score - a.score || a.film.title.localeCompare(b.film.title))
    .slice(0, limit);
}
