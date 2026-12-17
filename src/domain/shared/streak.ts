const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Turns 'YYYY-MM-DD' into a day number. UTC has no clock changes,
// so two days in a row are always exactly 1 apart.
export function dayNumber(dateKey: string): number {
    const [year, month, day] = dateKey.split('-').map(Number);
    return Date.UTC(year, month - 1, day) / MS_PER_DAY;
}

// The longest run of days in a row. The keys can come in any order and repeated.
export function bestStreak(dateKeys: string[]): number {
    const days = [...new Set(dateKeys.map(dayNumber))].sort((a, b) => a - b);
    let best = 0;
    let run = 0;
    for (let i = 0; i < days.length; i++) {
        run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1;
        best = Math.max(best, run);
    }
    return best;
}

// The run that ends today. If today is not played yet, the run that ended yesterday still counts.
export function currentStreak(dateKeys: string[], today: string): number {
    const played = new Set(dateKeys.map(dayNumber));
    let day = dayNumber(today);
    if (!played.has(day)) day -= 1;
    let streak = 0;
    while (played.has(day)) {
        streak++;
        day--;
    }
    return streak;
}