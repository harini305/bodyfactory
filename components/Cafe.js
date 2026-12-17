'use client';
import { useState } from 'react';
import data from '@/lib/data.json';
import { ask, onTouch } from '@/lib/util';
import Sheet from './Sheet';
const C = [
  ['coffee', 'Coffee', 'Locally sourced beans, made on a Synesso machine.', 'Ground coffee in three portafilters'],
  ['shake', 'Shakes', 'Green Gains: 26g protein, 286 calories.', 'Berry protein shake on a black plinth'],
  ['treats', 'Treats', 'Protein bar: 13g protein, 337 calories.', 'Three nut-covered bliss balls on a plate'],
  ['meals', 'Meal plans', 'Three days or more, collected from the café.', 'Salmon, potatoes and greens in a meal box'],
];
const MENU = [
  ['Shakes', [['Green Gains', 26, 286], ['Pumpkin Spice', 25, 249], ['Pinacolada', 24, 243], ['Break the Fast', 26, 382], ['Mood Booster', 28, 319], ['Matcha Kitkat', 28, 334], ['Body Factory Babe', 26, 278], ['Berry Booty', 28, 309], ['Mr. Muscles', 32, 406]]],
  ['Treats', [['Superfood whey protein bar', 22, 516], ['Pistachio crush protein bar', 20, 431], ['BFB Bang protein bar', 13, 337], ['Protein carrot muffin', 11, 353], ['Lemon protein cookie', 11, 172], ['Macadamia cookie', 11, 195], ['Pumpkin brownie', 8, 409], ['Maca and cranberry bar', 6, 188], ['Low carb peanut butter cup', 4, 218]]],
  ['Waffles and pancakes', [['Vanilla waffle', 25.8, 390], ['Chocolate chip waffle', 27.2, 465], ['Protein pancake', 25.2, 477]]],
];
export default function Cafe() {
  const [on, setOn] = useState(3), [sheet, setSheet] = useState(null);
  return (
    <section className="sec cafe" id="cafe">
      <div className="cafe-top"><h2 data-up>Eat to your numbers</h2><p data-up>Our kitchen prints protein and calories beside most treats, shakes and plates.</p></div>
      <ul className="meals">{C.map(([k, n, f, alt], i) => (
        <li key={k} className={on === i ? 'on' : ''}><button aria-pressed={on === i} onClick={() => setOn(i)} {...onTouch(() => setOn(i))}>
          <span className="meal-pic clip" data-lanes={i % 2 ? 'right' : 'left'}><img src={`/img/cafe-${k}.webp`} alt={alt} loading="lazy" /><span className="sleeve"><img src="/img/mark.webp" alt="" /></span></span>
          <strong>{n}</strong><span className="fact">{f}</span></button></li>))}</ul>
      <div className="cafe-foot" data-up><p>Sunday grill, 12pm to 7pm.</p><div className="row"><button className="btn" onClick={() => ask("Hi, I saw the meal plans on the website and want to order. What is today's price?", '6282235373300')}>Ask about meal plans</button><button className="link" onClick={() => setSheet('menu')}>See the menu</button><button className="link" onClick={() => setSheet('faq')}>Meal plan questions</button></div></div>
      {sheet === 'menu' && <Sheet title="From the café menu" onClose={() => setSheet(null)}><div className="menu">{MENU.map(([t, l]) => <div key={t}><h3>{t}</h3><ul>{l.map(([n, p, c]) => <li key={n}><span>{n}</span><b>{p}g protein, {c} cal</b></li>)}</ul></div>)}</div><p>Shakes are made with unsweetened almond, cashew or coconut milk. Bone broths are slow-simmered for 24 hours. Ask at the counter for the full menu.</p></Sheet>}
      {sheet === 'faq' && <Sheet title="Meal plan questions" onClose={() => setSheet(null)}><div className="faq">{data.mealFaq.map(([q, a]) => <details key={q} name="meal"><summary>{q}</summary><p>{a}</p></details>)}</div></Sheet>}
    </section>
  );
}
