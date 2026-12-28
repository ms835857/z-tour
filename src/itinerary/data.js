// Fictional departure. Road anchors are narrative stops, never live directions.
const places = {
  Islamabad: [73.0479, 33.6844],
  Mansehra: [73.2167, 34.3333],
  Balakot: [73.3501, 34.5481],
  Naran: [73.649, 34.907],
  'Babusar Pass': [74.0466335, 35.1459047],
  Chilas: [74.0963, 35.4201],
  'Gilgit corridor': [74.3692, 35.8993],
  'Rakaposhi viewpoint': [74.4884598, 36.2395182],
  Karimabad: [74.6607655, 36.3241776],
  'Baltit Fort': [74.6699214, 36.3253665],
  'Altit Fort': [74.6818797, 36.3167488],
  'Attabad Lake': [74.8749, 36.3191],
  Shishkat: [74.869, 36.355],
  Gulmit: [74.8684, 36.3892],
  Passu: [74.8807304, 36.4925712],
}

const stays = {
  Naran: 'Naran Pine Lodge',
  Chilas: 'Indus Rest Chilas',
  Karimabad: 'Karimabad Terrace Lodge',
}
function stop(name, dwell, note) {
  const [lon, lat] = places[name]
  return { name, lon, lat, dwell, note }
}
const schedule = [
  {
    name: 'Islamabad to Naran',
    time: '6–7 h',
    km: 251,
    depart: '06:00–07:00',
    night: 'Naran',
    photo: 'naran',
    body: 'Leave the capital for the Kaghan Valley. Break the drive at Balakot before the climb alongside the Kunhar River.',
    extra:
      'Bring breakfast for the early start. Lunch and dinner are separate.',
    access:
      'Ask the driver to plan rest stops with accessible toilets before leaving Islamabad.',
    stops: [
      stop(
        'Islamabad',
        '20 min',
        'Meet the driver at an agreed pickup. Confirm luggage space and seat belts.',
      ),
      stop(
        'Mansehra',
        '15 min',
        'Pause for refreshments before the turn toward the Kaghan Valley.',
      ),
      stop(
        'Balakot',
        '45 min',
        'Lunch break by the Kunhar River. Food is paid locally.',
      ),
      stop(
        'Naran',
        'Overnight',
        'Check in and keep the evening free. Confirm the next crossing with the operator.',
      ),
    ],
  },
  {
    name: 'Over Babusar Pass',
    time: '3–4 h',
    km: 114,
    depart: 'Early · subject to clearance',
    night: 'Chilas',
    photo: 'babusar',
    body: 'Cross from Kaghan into Gilgit-Baltistan on the seasonal N-15. The afternoon is open for delays.',
    extra: 'Changes to the route or overnight stop need a separate estimate.',
    access:
      'The pass is at high altitude. Ask about vehicle access, weather and rest facilities before confirming.',
    stops: [
      stop(
        'Naran',
        '30 min',
        'Check the permitted travel window before setting out.',
      ),
      stop(
        'Babusar Pass',
        'Drive through',
        'A high crossing, conditional on access. A summit stop is not promised.',
      ),
      stop(
        'Chilas',
        'Overnight',
        'Rest in the Indus Valley before another full day on the road.',
      ),
    ],
  },
  {
    name: 'Into the Hunza Valley',
    time: '5½–7 h',
    km: 223,
    depart: '06:00–07:00',
    night: 'Karimabad',
    photo: 'rakaposhi',
    body: 'Follow the Indus north, then turn into the Hunza Valley. Watch for Rakaposhi above the road through Nagar.',
    extra:
      'Refreshments and lunch are paid locally. Visibility depends on weather.',
    access:
      'The viewpoint may have uneven ground. Confirm a suitable drop-off or enjoy the view from the vehicle.',
    stops: [
      stop(
        'Chilas',
        '20 min',
        'Start early and agree on comfort breaks along the highway.',
      ),
      stop(
        'Gilgit corridor',
        '45 min',
        'Break for lunch near the Gilgit turnoff without a city detour.',
      ),
      stop(
        'Rakaposhi viewpoint',
        '20 min',
        'A short photo stop if time, safe pull-off space and visibility allow.',
      ),
      stop(
        'Karimabad',
        'Overnight',
        'Settle into the base for four nights and review the fort visit.',
      ),
    ],
  },
  {
    name: 'Baltit & Altit forts',
    time: '1–2 h',
    km: 9,
    depart: '09:00–10:00',
    night: 'Karimabad',
    photo: 'baltit',
    body: 'Walk up to Baltit Fort above Karimabad. Continue to Altit if you want a second visit, or keep the afternoon free.',
    extra:
      'Entry fees pending. Optional local guide costs PKR 4,000 per party.',
    access:
      'Expect steep approaches and steps. Vehicle drop-off may be below the gate. Confirm assistance before booking.',
    stops: [
      stop(
        'Karimabad',
        '15 min',
        'Arrange transport to the pedestrian approach.',
      ),
      stop(
        'Baltit Fort',
        '60–90 min',
        'Explore the former residence above the bazaar. The final approach is on foot.',
      ),
      stop(
        'Altit Fort',
        '60–90 min',
        'Optional visit to the old settlement and fort. Admission is separate.',
      ),
      stop(
        'Karimabad',
        'Overnight',
        'Return to the same lodge after the local circuit.',
      ),
    ],
  },
  {
    name: 'Attabad, Gulmit & Passu',
    time: '3–5 h',
    km: 105,
    depart: '08:00–09:00',
    night: 'Karimabad',
    photo: 'passu',
    body: 'Depart Karimabad through the lake tunnels. Follow the eastern shore toward Gulmit and the pointed peaks of Passu, then return to base.',
    extra:
      'Boat rides are optional. The fee and availability need confirmation. No suspension bridge crossing is planned.',
    access:
      'Ask about the jetty steps and boat boarding. Request a shore-only visit if needed.',
    stops: [
      stop(
        'Karimabad',
        '15 min',
        'Leave the lodge and approach the eastern shore through the lake tunnels.',
      ),
      stop(
        'Attabad Lake',
        '60–90 min',
        'Pause at the lake for the turquoise water. The preview starts beyond the tunnels.',
      ),
      stop(
        'Shishkat',
        'Drive through',
        'Follow the bend through the settlement near the upper end of the lake.',
      ),
      stop(
        'Gulmit',
        '45 min',
        'Take a short village walk or stay near the roadside cafés.',
      ),
      stop(
        'Passu',
        '30 min',
        'Look toward the Passu Cones from the valley road when visibility allows.',
      ),
      stop(
        'Karimabad',
        'Overnight',
        'Return along the highway and check in at the same lodge.',
      ),
    ],
  },
  {
    name: 'A day in Karimabad',
    time: 'Rest day',
    km: 0,
    depart: 'Flexible',
    night: 'Karimabad',
    photo: 'karimabad',
    body: 'Keep a quiet morning at the lodge or visit the bazaar independently. This day can absorb a delayed visit by agreement.',
    extra:
      'Independent outings, local transport and shopping are extra. No automatic replacement activity.',
    access:
      'Request room access and step information in advance if spending the day at the lodge.',
    stops: [
      stop(
        'Karimabad',
        'Full day',
        'No scheduled drive. Agree any revised excursion and charges before departure.',
      ),
    ],
  },
  {
    name: 'Back to the Indus',
    time: '5½–7 h',
    km: 224,
    depart: '06:00–07:00',
    night: 'Chilas',
    photo: 'rakaposhi',
    body: 'Leave the Hunza Valley after breakfast. Retrace the highway past Nagar and continue south to Chilas.',
    extra:
      'Lunch and dinner are extra. Confirm any revised onward arrangements in writing.',
    access:
      'Allow comfort breaks. Ask the operator to confirm accessible rooms for the return night.',
    stops: [
      stop(
        'Karimabad',
        '20 min',
        'Check out after breakfast and confirm the drive south.',
      ),
      stop(
        'Gilgit corridor',
        '45 min',
        'Break for refreshments and lunch before the Indus stretch.',
      ),
      stop(
        'Chilas',
        'Overnight',
        'Reconfirm pass access and timing for the return to Naran.',
      ),
    ],
  },
  {
    name: 'Back across Babusar',
    time: '3–4 h',
    km: 113,
    depart: 'Subject to clearance',
    night: 'Naran',
    photo: 'babusar',
    body: 'Cross back to the Kaghan Valley if the pass is open. Keep the rest of the day flexible for access controls.',
    extra:
      'A changed overnight or transfer requires revised terms and cost confirmation.',
    access:
      'Discuss the high crossing with the operator. Weather holds can extend travel time.',
    stops: [
      stop(
        'Chilas',
        '30 min',
        'Wait for confirmation of the authorized crossing window.',
      ),
      stop(
        'Babusar Pass',
        'Drive through',
        'The return crossing is seasonal too. A prior outward crossing does not establish access.',
      ),
      stop(
        'Naran',
        'Overnight',
        'Settle in for the final night before the return to Islamabad.',
      ),
    ],
  },
  {
    name: 'Return to Islamabad',
    time: '6–7 h',
    km: 254,
    depart: '07:00–08:00',
    night: null,
    photo: 'naran',
    body: 'Descend the Kaghan Valley and return to Islamabad. Leave room for traffic and road delays before onward connections.',
    extra:
      'Airport transfer and travel beyond Islamabad are separate options in the quote.',
    access:
      'Agree an accessible drop-off point and allow enough time for luggage handover.',
    stops: [
      stop('Naran', '20 min', 'Check out after the last included breakfast.'),
      stop('Balakot', '45 min', 'Lunch stop on the way out of the mountains.'),
      stop(
        'Mansehra',
        '15 min',
        'Confirm the final drop-off point and any onward transfer.',
      ),
      stop(
        'Islamabad',
        'Trip ends',
        'Meet at the agreed drop-off. No onward connection is guaranteed.',
      ),
    ],
  },
]
export const days = schedule.map((day) => ({
  ...day,
  hotel: stays[day.night] ?? null,
}))
