# Darts Maths

Practise mental maths for darts: what the beds are worth, adding three darts, and taking the score off what's left.

**Today's set** is 20 mixed sums, about five minutes. Things you get wrong come back more often, things you know come back in days.

- **Beds**: what each double and treble is worth
- **Adding**: three darts into one score
- **Taking off**: a score off what's left
- **Whole turn**: read the board, add it, take it off
- **Chalk a leg**: a pretend player throws from 501 down to the double, you keep the score
- **Ten against the clock**: the only time you see a clock

Each skill has three levels. It moves you up after six right in a row, or you can pick one yourself.

When you get one wrong it works out what kind of slip it was, such as leaving a dart out or forgetting to give back, and shows the steps.

## The method for taking off

Compare the last digits. If the one you're taking is no bigger, take it straight off. If it's bigger, round up to the next ten and give back the difference. For 91 to 99, take 100 and give back the change. The tests check that this gets every score from 1 to 180 off everything up to 501 right without borrowing.

## Host it on GitHub Pages

**Settings > Pages > Deploy from a branch > main, / (root)**. There's nothing to build.

## Put it on your phone

Open the site in Safari, tap **Share**, then **Add to Home Screen**. It works with no signal and updates itself.

## Good to know

- Progress is saved on your phone only. Deleting the app can delete it, so copy a backup first (**How you're doing > Backup**).
- The darts are scattered at random round the treble by a made-up player who averages about 44, so the common scores come up most.
- Any new file has to be added to `files.json`, or it won't work offline.
- `npm test` runs the tests.

The fonts are Barlow and Barlow Condensed, under the licence in `fonts/LICENSE.txt`.
