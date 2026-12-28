import { hint, levels, starsLeft, tile, won, type State } from '../rules.ts'

export function instruction(s: State) {
  if (won(s)) return 'The way is open.'
  if (!s.fold) return 'Lost far from home. Walk to the glowing scroll.'
  if (s.level === 0) {
    if (!s.side && starsLeft(s) && s.x < 2)
      return 'Walk right until the two paths meet.'
    if (!s.side && starsLeft(s))
      return 'Cast Fold to swap the path with its reflection.'
    if (s.side && starsLeft(s)) return 'Catch the fallen star to open the door.'
    if (s.side)
      return s.x < 8
        ? 'Walk right until the two paths meet.'
        : 'Cast Fold again to reach the door.'
  }
  if (tile(s) === 'D' && starsLeft(s))
    return 'Find the remaining stars to open the door.'
  if (tile(s) === 'o' && hint(s) === 'portal')
    return 'Cast Portal to step through the blue ring.'
  if (s.level === 1 && !s.size)
    return 'Take the violet potion. One bottle lasts forever.'
  if (s.level === 1 && !s.small && s.x < 4) return 'Drink the potion to shrink.'
  if (s.level === 1 && starsLeft(s))
    return s.side
      ? 'Find the star on the violet path.'
      : 'Fold beyond the arch to find the star.'
  if (s.level === 3 && !s.portal) return 'Read the scroll to learn Portal.'
  if (!starsLeft(s)) {
    if (s.small && tile(s) === 'D')
      return 'Grow back to your full height to enter.'
    return s.level === levels.length - 1
      ? 'Follow the light home.'
      : 'Reach the golden door at full height.'
  }
  return [
    '',
    '',
    'Fold where the paths meet.',
    s.side
      ? 'The star is just past the arch.'
      : 'Look for the star in the lake.',
    'The rings can cross between worlds.',
    'Gather both stars to get home.',
  ][s.level]
}
