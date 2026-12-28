import { useState } from 'react'
import { ArrowUpRight, Compass, X } from 'lucide-react'

export function Header({ view }) {
  return (
    <header className="mast">
      <a href="#home" className="wordmark" aria-label="Z-Tour home">
        <svg
          width="46"
          height="35"
          viewBox="0 0 50 36"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
        >
          <path d="M2 31 21 3l7 11 5-7 15 24H23l10-15M11 31l10-15 3 5-6 10z" />
        </svg>
        Z-Tour
      </a>
      <nav>
        {[
          ['home', 'Home'],
          ['journey', '3D Journey'],
          ['itinerary', 'Itinerary'],
          ['quote', 'Quote'],
          ['agency', 'Agency'],
        ].map(([key, name]) => (
          <a
            key={key}
            href={'#' + key}
            aria-current={view === key ? 'page' : undefined}
          >
            {name}
          </a>
        ))}
      </nav>
      <a aria-label="Explore Pakistan" className="explorer" href="#explore">
        <Compass size={17} /> <span>Explore Pakistan</span>
        <ArrowUpRight size={16} />
      </a>
    </header>
  )
}

export function Credits() {
  const [open, set] = useState(false)
  return (
    <>
      <button className="credits" onClick={() => set(true)}>
        Credits
      </button>
      {open && (
        <dialog
          aria-label="Journey credits"
          ref={(el) => {
            if (el && !el.open) el.showModal()
          }}
          onCancel={() => set(false)}
          className="sources"
        >
          <button aria-label="Close credits" onClick={() => set(false)}>
            <X />
          </button>
          <h2>Journey credits</h2>
          <p>
            <a href={import.meta.env.BASE_URL + 'gallery/SOURCE.md'}>
              Gallery photographs and licences
            </a>{' '}
            · <a href="https://project-osrm.org/">OSRM</a> ·{' '}
            <a href="https://www.openstreetmap.org/copyright">
              © OpenStreetMap contributors
            </a>
          </p>
          <p>
            <a href="https://commons.wikimedia.org/wiki/File:Attabad_lake,_Hunza_Valley,_Pakistan.jpg">
              Attabad Lake photograph
            </a>{' '}
            by Zawar sheikh, 2017. WebP conversion and responsive crop under{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
            .
          </p>
          <p>
            <a href="https://commons.wikimedia.org/wiki/File:Passu_cones.jpg">
              Passu Cones
            </a>{' '}
            by Jameel ahmed Hunzographer. Resized WebP and responsive crop under{' '}
            <a href="https://creativecommons.org/licenses/by-sa/4.0/">
              CC BY-SA 4.0
            </a>
            .
          </p>
          <h3>Itinerary photography</h3>
          {[
            ['Naran,_Kaghan_Valley.jpg', 'Adnanrail', '3.0'],
            ['Babusar_Top_-_KPK_-_Pakistan.jpg', 'Waseem Abbas', '4.0'],
            ['BALTIT_FORT_HUNZA.jpg', 'Hunzographer', '4.0'],
            ['Karimabad_view.jpg', 'Zulayed', '4.0'],
            ['Rakaposhi_beautiful_view.jpg', 'Fazeela Jamil', '4.0'],
          ].map(([name, author, license]) => (
            <p key={name}>
              <a href={'https://commons.wikimedia.org/wiki/File:' + name}>
                {name.replaceAll('_', ' ')}
              </a>{' '}
              by {author}. Resized WebP and crop under{' '}
              <a
                href={
                  'https://creativecommons.org/licenses/by-sa/' + license + '/'
                }
              >
                CC BY-SA {license}
              </a>
              .
            </p>
          ))}
          <p>
            <a href={import.meta.env.BASE_URL + 'sights/SOURCE.md'}>
              Sightseeing photo credits and licenses
            </a>
            . Globe imagery from NASA Blue Marble and boundaries from Natural
            Earth. Regional relief uses{' '}
            <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md">
              Mapzen Terrain Tiles
            </a>{' '}
            with NASA / USGS SRTM, GMTED2010 and NOAA ETOPO1.
          </p>
          <p>
            Roads, buildings and shoreline ©{' '}
            <a href="https://www.openstreetmap.org/copyright">
              OpenStreetMap contributors
            </a>
            , ODbL. Contains modified Copernicus Sentinel data 2025.
          </p>
          <p>
            Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014
            and © Airbus Defence and Space GmbH 2014-2018 provided under
            COPERNICUS by the European Union and ESA; all rights reserved.
          </p>
          <p>
            The organisations in charge of the Copernicus programme by law or by
            delegation do not incur any liability for any use of the Copernicus
            WorldDEM-30.
          </p>
          <p>
            Terrain produced using Copernicus WorldDEM-90 © DLR e.V. 2010-2014
            and © Airbus Defence and Space GmbH 2014-2018 provided under
            COPERNICUS by the European Union and ESA; all rights reserved.
          </p>
          <p>
            The organisations in charge of the Copernicus programme by law or by
            delegation do not incur any liability for any use of the Copernicus
            WorldDEM-90.
          </p>
          <p>
            Fictional itinerary. Route modeled from mapped roads. No live access
            or navigation information.
          </p>
        </dialog>
      )}
    </>
  )
}
