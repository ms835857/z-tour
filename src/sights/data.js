import {extraSights} from '../roads/routes.js'
// p marks the point in the journey where a visitor can consider a sight.
// Detours use a nearby roadside anchor. No path off the modeled road is inferred.
const district = 'https://www.visitgilgitbaltistan.gov.pk/district/id/8'
const tour = (id) => 'https://www.visitgilgitbaltistan.gov.pk/tour/id/' + id
const wiki = (title) => 'https://en.wikipedia.org/wiki/' + title

const photos = {
  naran: ['stops/naran.webp', 'Naran · Adnanrail · CC BY-SA 3.0'],
  babusar: ['stops/babusar.webp', 'Babusar Pass · Waseem Abbas · CC BY-SA 4.0'],
  lake: ['hunza/attabad.webp', 'Attabad Lake · Zawar sheikh · CC BY-SA 4.0'],
  passu: [
    'stops/passu.webp',
    'Passu Cones · Jameel ahmed Hunzographer · CC BY-SA 4.0',
  ],
  karimabad: ['stops/karimabad.webp', 'Karimabad · Zulayed · CC BY-SA 4.0'],
  baltit: ['stops/baltit.webp', 'Baltit Fort · Hunzographer · CC BY-SA 4.0'],
  peak: ['stops/rakaposhi.webp', 'Rakaposhi · Fazeela Jamil · CC BY-SA 4.0'],
  gulmit: ['sights/Gulmit.jpg', 'Gulmit · Baqhusbti · CC BY-SA 3.0'],
  altit: [
    'sights/Altit_Fort.jpg',
    'Altit Fort · Usamashahid433 · CC BY-SA 4.0',
  ],
  borith: [
    'sights/Borith_Lake.jpg',
    'Borith Lake · Muhammad Azeem · CC BY-SA 3.0',
  ],
  bridge: [
    'sights/Hussaini_Suspension_Bridge.jpg',
    'Hussaini Bridge · Mehtab Alam · CC BY-SA 4.0',
  ],
  glacier: [
    'sights/Passu_Glacier.jpg',
    'Passu Glacier · Akbar Khan Niazi · CC BY-SA 3.0',
  ],
}

function along(route, start, end, lat, lon) {
  let best = Infinity,
    anchor = start
  const scale = Math.cos((lat * Math.PI) / 180)
  route.points.forEach(([x, y], i) => {
    const fraction = route.fractions[i]
    if (fraction < start || fraction > end) return
    const distance = ((x - lon) * scale) ** 2 + (y - lat) ** 2
    if (distance < best) {
      best = distance
      anchor = fraction
    }
  })
  return anchor
}

export function sightsFor(route) {
  if(route?.extra)return extraSights(route)
  if (!route || route.anchor) return []
  const results = []
  const at = (name) => route.stops.find((stop) => stop.name === name)?.p
  function add(
    p,
    id,
    name,
    kind,
    status,
    time,
    description,
    access,
    image,
    source = district,
  ) {
    if (!Number.isFinite(p)) return
    const [photo, credit] = photos[image]
    results.push({
      id,
      name,
      kind,
      status,
      p,
      description,
      access,
      time,
      photo,
      credit,
      source,
    })
  }

  add(
    at('Naran'), 'naran', 'Naran in the Kaghan Valley', 'Scenery',
    'Visit', 'At the town',
    'See the mountain town beside the Kunhar River and the slopes of the Kaghan Valley.',
    'Confirm where the vehicle can stop and how far you need to walk.',
    'naran', wiki('Naran,_Kaghan_Valley'),
  )
  add(
    at('Babusar Pass'), 'babusar', 'Babusar Pass', 'Scenery',
    'Road view', 'Seasonal crossing',
    'Look across the high saddle between the Kaghan Valley and the road to Chilas.',
    'Confirm road conditions, seasonal opening and any planned stops with your driver.',
    'babusar', wiki('Babusar_Pass'),
  )
  const lake = at('Attabad Lake'),
    bend = at('Shishkat'),
    village = at('Gulmit'),
    passu = at('Passu')
  if (lake != null && bend > lake && village > bend) {
    add(
      lake,
      'attabad',
      'Attabad Lake shore',
      'Scenery',
      'Visit',
      '60–90 min',
      'Watch the water change colour as the clouds move over the mountain walls. This stop starts beyond the tunnels.',
      'Ask for a shore-only visit and confirm the walk from the vehicle.',
      'lake',
      tour(33),
    )
    add(
      lake,
      'boating',
      'Boating on Attabad Lake',
      'Activity',
      'Optional',
      'During lake visit',
      'Ask about a ride out between the rocky slopes. The marker shows the lake stop. Confirm the actual jetty and any extra fare.',
      'Check weather, boarding steps, life jackets and operator availability before paying.',
      'lake',
      tour(33),
    )
    add(
      along(route, lake, bend, 36.3372, 74.873),
      'shoreline',
      'Eastern shoreline',
      'Scenery',
      'Road view',
      'Drive through',
      'Follow the curves of the lakeside highway. Look across the water to see how steeply the rock rises from the shore.',
      'Enjoy the view as a passenger. This marker does not identify a parking area.',
      'lake',
      tour(33),
    )
    add(
      bend,
      'shishkat',
      'Shishkat bend',
      'Scenery',
      'Road view',
      'Drive through',
      'Watch the road wind through Shishkat as the valley narrows near the head of the lake.',
      'No roadside stop is planned here.',
      'lake',
      wiki('Gulmit'),
    )
    add(
      along(route, bend, village, 36.3784, 74.8661),
      'apricot',
      'A taste of Hunza',
      'Food',
      'Confirm',
      'During Gulmit visit',
      'Ask a café in Gulmit about local apricots or dried fruit. The valley also grows cherries, apples and mulberries.',
      'Check seasonal availability, seating, allergies and prices. No café has been reserved.',
      'gulmit',
    )
    add(
      village,
      'gulmit',
      'Gulmit village walk',
      'Culture',
      'Visit',
      '45 min',
      'Explore the village lanes or take in the mountain skyline from a café. Ask a local guide about the Wakhi language.',
      'Confirm walking surfaces and seating. Ask before photographing residents.',
      'gulmit',
      wiki('Gulmit'),
    )
    add(
      village,
      'ondra',
      'Ondra Poygah',
      'Activity',
      'Detour',
      'Allow extra time',
      'A community-built staircase climbs above Gulmit toward the remains of Ondra Fort. The climb needs its own time slot.',
      'Expect sustained stairs. Check fitness, daylight and trail conditions with a local guide.',
      'gulmit',
      wiki('Gulmit'),
    )
  }
  if (passu > village) {
    add(
      along(route, village, passu, 36.4238, 74.8825),
      'hussaini',
      'Hussaini Suspension Bridge',
      'Scenery',
      'Detour',
      'Allow extra time',
      'Ask about a viewpoint near the hanging bridge over the Hunza River. No bridge crossing is planned.',
      'Confirm local restrictions, path conditions and fees before leaving the highway.',
      'bridge',
      wiki('Hussaini_Suspension_Bridge'),
    )
    add(
      along(route, village, passu, 36.4357, 74.8742),
      'borith',
      'Borith Lake',
      'Scenery',
      'Detour',
      'Separate excursion',
      'Watch for migrating waterbirds at this high lake northwest of Hussaini. Sightings vary by season.',
      'Ask about separate transport and walking distance. Leave space for nesting and feeding birds.',
      'borith',
      tour(79),
    )
    add(
      along(route, village, passu, 36.458, 74.9027),
      'glacier',
      'Passu Glacier viewpoint',
      'Scenery',
      'Detour',
      'Allow extra time',
      'Ask a guide about a distant view of the ice south of Passu village. The glacier lies beyond the mapped road.',
      'Confirm a safe observation point locally. No glacier walk is offered.',
      'glacier',
      tour(49),
    )
    add(
      passu,
      'cones',
      'Passu Cones',
      'Scenery',
      'Visit',
      '30 min',
      'Look for the serrated skyline of the Passu Cones above the valley. Clouds can hide the tallest spires.',
      'Ask the driver to confirm a safe pull-off with a clear view.',
      'passu',
      wiki('Passu'),
    )
  }
  const town = at('Karimabad')
  if (town > 0 && at('Rakaposhi viewpoint') != null) {
    add(
      town, 'karimabad', 'Karimabad valley views', 'Scenery',
      'Visit', 'On arrival',
      'See the terraced slopes and homes above the Hunza River as you enter Karimabad.',
      'Ask about drop-off points and sloping streets before planning a walk.',
      'karimabad', tour(44),
    )
  }
  if (town != null && (route.stationary || at('Baltit Fort') != null)) {
    add(
      town,
      'bazaar',
      'Karimabad Bazaar',
      'Culture',
      'Optional',
      'Flexible',
      'Browse local handicrafts and look up toward the old settlement beneath Baltit Fort. Purchases are separate.',
      'Ask about slopes, resting places and a meeting point near the vehicle.',
      'karimabad',
      tour(44),
    )
    add(
      town,
      'duikar',
      'Duikar · Eagle’s Nest',
      'Scenery',
      'Detour',
      'Sunrise or sunset',
      'Arrange a separate trip above the valley to watch the changing light on the peaks.',
      'Check transport costs, weather, the final walk and return arrangements after dark.',
      'karimabad',
    )
    add(
      at('Baltit Fort'),
      'baltit',
      'Baltit Fort',
      'Culture',
      'Visit',
      '60–90 min',
      'Explore the former seat of Hunza State above the bazaar and look down over the old settlement.',
      'The approach involves walking uphill. Confirm admission and available assistance.',
      'baltit',
      tour(42),
    )
    add(
      at('Altit Fort'),
      'altit',
      'Altit Fort',
      'Culture',
      'Optional',
      '60–90 min',
      'Visit the historic hilltop fort overlooking the Hunza River and explore the old village. Admission is separate.',
      'Confirm steps, drop-off and opening times before committing to a second visit.',
      'altit',
      tour(41),
    )
  }
  add(
    at('Rakaposhi viewpoint'),
    'rakaposhi',
    'Rakaposhi viewpoint',
    'Scenery',
    'Visit',
    '20 min',
    'Look for the snow-covered slopes above Nagar on the drive into Hunza. The photo stop depends on visibility and space.',
    'Ground may be uneven. Ask about a view from the vehicle. Refreshments cost extra.',
    'peak',
    wiki('Rakaposhi'),
  )
  return results.sort((a, b) => a.p - b.p)
}
