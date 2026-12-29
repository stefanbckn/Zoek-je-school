import { afterEach, describe, expect, it, vi } from 'vitest'
import { bekendeOvReis, berekenOvReis, transitousPlannerUrl, volgendeSchooldagOchtend } from './ov'

// Deze tests draaien in Europe/Brussels (zie het npm-script `test`): de functies rekenen in
// lokale tijd, en op GitHub staat de klok op UTC.

describe('volgendeSchooldagOchtend', () => {
  it('neemt vandaag 8u30 als dat nog moet komen', () => {
    const doel = volgendeSchooldagOchtend(new Date(2026, 9, 8, 7, 0)) // donderdag
    expect(doel).toEqual(new Date(2026, 9, 8, 8, 30))
  })

  it('schuift door naar morgen zodra 8u30 bereikt is', () => {
    const doel = volgendeSchooldagOchtend(new Date(2026, 9, 8, 8, 30))
    expect(doel).toEqual(new Date(2026, 9, 9, 8, 30))
  })

  it('slaat het weekend over op vrijdag na 8u30', () => {
    const doel = volgendeSchooldagOchtend(new Date(2026, 9, 9, 10, 0))
    expect(doel).toEqual(new Date(2026, 9, 12, 8, 30))
  })

  it('slaat het weekend over op zondagochtend', () => {
    const doel = volgendeSchooldagOchtend(new Date(2026, 9, 11, 7, 0))
    expect(doel).toEqual(new Date(2026, 9, 12, 8, 30))
  })

  it('blijft op 8u30 lokale tijd over de overgang naar wintertijd heen', () => {
    // In de nacht van 24 op 25 oktober 2026 gaat de klok een uur terug.
    const doel = volgendeSchooldagOchtend(new Date(2026, 9, 24, 20, 0))
    expect(doel.getDate()).toBe(26)
    expect(doel.getHours()).toBe(8)
    expect(doel.getMinutes()).toBe(30)
  })
})

describe('transitousPlannerUrl', () => {
  const van = { lat: 51.2172, lon: 4.4211 }
  const naar = { lat: 51.1784, lon: 4.3925 }

  it('zet de aankomst in lokale tijd, niet in UTC', () => {
    // Met toISOString() werd dit in de zomer 06:30.
    const url = new URL(
      transitousPlannerUrl(van, naar, { van: 'Thuis', naar: 'School' }, new Date(2026, 8, 14, 8, 30)),
    )
    expect(url.searchParams.get('time')).toBe('2026-09-14T08:30')
    expect(url.searchParams.get('arriveBy')).toBe('true')
  })

  it('geeft coördinaten als lat,lon en houdt namen met een schuine streep heel', () => {
    const url = new URL(
      transitousPlannerUrl(van, naar, { van: 'Thuis', naar: 'Campus A/B' }, new Date(2026, 8, 14, 8, 30)),
    )
    expect(url.searchParams.get('fromPlace')).toBe('51.2172,4.4211')
    expect(url.searchParams.get('toName')).toBe('Campus A/B')
  })
})

describe('bekendeOvReis', () => {
  const van = { lat: 51.21, lon: 4.42 }
  const naar = { lat: 51.17, lon: 4.39 }
  const rit = (minuten: number) => ({
    itineraries: [
      {
        duration: minuten * 60,
        transfers: 0,
        startTime: '2026-10-08T06:00:00Z',
        endTime: '2026-10-08T06:30:00Z',
        legs: [],
      },
    ],
  })
  const antwoord = (body: unknown) =>
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })))

  afterEach(() => vi.unstubAllGlobals())

  // De fiche rekende misschien vóór 8u30 en de klik komt erna: het moment van toen telt nog.
  it('geeft de laatst berekende reis, voor welk moment ook, zonder iets op te halen', async () => {
    antwoord(rit(30))
    expect(bekendeOvReis(van, naar)).toBeNull()
    expect(fetch).not.toHaveBeenCalled()

    await berekenOvReis(van, naar, new Date(2026, 9, 8, 8, 30))
    expect(bekendeOvReis(van, naar)).toMatchObject({ status: 'ok', reis: { duurMin: 30 } })
    expect(fetch).toHaveBeenCalledTimes(1)

    antwoord(rit(40))
    await berekenOvReis(van, naar, new Date(2026, 9, 9, 8, 30))
    expect(bekendeOvReis(van, naar)).toMatchObject({ status: 'ok', reis: { duurMin: 40 } })
  })

  it('geeft niets voor een ander vertrekpunt', async () => {
    antwoord(rit(30))
    await berekenOvReis(van, naar, new Date(2026, 9, 8, 8, 30))
    expect(bekendeOvReis({ lat: 51.2, lon: 4.42 }, naar)).toBeNull()
    expect(bekendeOvReis(van, { lat: 51.17, lon: 4.3 })).toBeNull()
  })
})
