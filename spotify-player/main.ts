import { logseq, ui } from '@logseq/libs'

/* A compact Spotify remote, not a streaming client: Spotify playback commands
   control the user's active Spotify device. The plugin deliberately keeps the
   surface glanceable and makes authentication/device states explicit. */

type SpotifyImage = { url?: string }
type SpotifyArtist = { name?: string }
type SpotifyTrack = {
  name?: string
  uri?: string
  duration_ms?: number
  preview_url?: string | null
  artists?: SpotifyArtist[]
  album?: { name?: string; images?: SpotifyImage[] }
}
type SpotifyDevice = {
  id?: string
  name?: string
  type?: string
  is_active?: boolean
  volume_percent?: number
}
type Playback = {
  is_playing?: boolean
  progress_ms?: number
  device?: SpotifyDevice
  item?: SpotifyTrack | null
}

type PlayerState = {
  trackName: string
  artists: string
  album: string
  imageUrl: string
  previewUrl: string
  isPlaying: boolean
  progressMs: number
  durationMs: number
  deviceName: string
  volume: number
  empty: boolean
}

type SearchTrack = {
  name: string
  artists: string
  uri: string
  imageUrl: string
}

const TEXT = '#e2e8f0'
const MUTED = '#94a3b8'
const SURFACE = '#0f172a'
const BORDER = '#334155'
const ACCENT = '#1db954'

function preferenceTheme(payload: Record<string, unknown>): 'light' | 'dark' | null {
  const preferences = payload?.preferences as Record<string, unknown> | undefined
  const mode = preferences?.themeMode ?? payload?.themeMode ?? payload?.mode
  return mode === 'dark' || mode === 'light' ? mode : null
}

function text(value: unknown): string {
  return typeof value === 'string' ? value : ''
}

function clip(value: string, length: number): string {
  const chars = Array.from(value)
  return chars.length > length ? `${chars.slice(0, length - 1).join('')}…` : value
}

function formatMs(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000))
  const minutes = Math.floor(total / 60)
  const seconds = total % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

function artistNames(track: SpotifyTrack | null | undefined): string {
  return (track?.artists ?? []).map((artist) => text(artist.name)).filter(Boolean).join(', ')
}

function imageUrl(track: SpotifyTrack | null | undefined): string {
  const images = track?.album?.images ?? []
  return text(images[0]?.url ?? images[1]?.url)
}

function playerState(payload: Playback | null): PlayerState {
  const track = payload?.item
  return {
    trackName: text(track?.name) || 'Nothing playing',
    artists: artistNames(track) || 'Open Spotify on a device, then refresh.',
    album: text(track?.album?.name),
    imageUrl: imageUrl(track),
    previewUrl: text(track?.preview_url),
    isPlaying: payload?.is_playing === true,
    progressMs: payload?.progress_ms ?? 0,
    durationMs: track?.duration_ms ?? 0,
    deviceName: text(payload?.device?.name) || 'No active device',
    volume: payload?.device?.volume_percent ?? 50,
    empty: !track,
  }
}

function searchTrack(track: SpotifyTrack): SearchTrack {
  return {
    name: text(track.name),
    artists: artistNames(track),
    uri: text(track.uri),
    imageUrl: imageUrl(track),
  }
}

void logseq.ready(async () => {
  await logseq.useSettingsSchema([
    {
      key: 'accessToken',
      type: 'string',
      title: 'Spotify access token',
      description: 'User access token with user-read-playback-state and user-modify-playback-state scopes. Manually issued tokens expire.',
    },
    {
      key: 'apiBase',
      type: 'string',
      title: 'API base URL',
      default: 'https://api.spotify.com/v1',
      description: 'Spotify Web API base URL. Custom local test endpoints do not receive the Spotify token.',
    },
  ])

  const player = logseq.state<PlayerState>(playerState(null))
  const status = logseq.state('Connect a Spotify token to control an active device.')
  const loading = logseq.state(false)
  const acting = logseq.state(false)
  const query = logseq.state('')
  const searching = logseq.state(false)
  const results = logseq.state<SearchTrack[]>([])
  const themeMode = logseq.state<'light' | 'dark'>('light')
  const tokenMissing = logseq.state(false)

  function ink(): string {
    return themeMode.value === 'dark' ? TEXT : '#0f172a'
  }

  function soft(): string {
    return themeMode.value === 'dark' ? MUTED : '#475569'
  }

  function line(): string {
    return themeMode.value === 'dark' ? BORDER : '#cbd5e1'
  }

  function failureColor(): string {
    return themeMode.value === 'dark' ? '#fca5a5' : '#dc2626'
  }

  async function credentials(): Promise<{ token: string; base: string }> {
    const settings = await logseq.Settings.all()
    const token = text(settings.accessToken).trim()
    const base = (text(settings.apiBase).trim() || 'https://api.spotify.com/v1').replace(/\/+$/, '')
    tokenMissing.value = !token
    if (!token) throw new Error('Paste a Spotify user access token in the plugin settings, then refresh.')
    return { token, base }
  }

  async function spotify(path: string, method = 'GET', body?: unknown): Promise<any> {
    const { token, base } = await credentials()
    const response = await logseq.Network.fetch({
      url: `${base}${path}`,
      method,
      headers: {
        /* A saved Spotify credential is scoped to Spotify's origin. Custom
           loopback endpoints are for local protocol testing and must not
           receive the production bearer token. */
        ...(base === 'https://api.spotify.com/v1' ? { Authorization: `Bearer ${token}` } : {}),
        'Content-Type': 'application/json',
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    })
    if (response.status === 204) return null
    let payload: any = null
    try {
      payload = response.body ? JSON.parse(response.body) : null
    } catch {
      payload = null
    }
    if (response.status === 401) throw new Error('The Spotify token is invalid or expired. Replace it in the plugin settings.')
    if (response.status === 403) throw new Error('Spotify rejected the request. Premium playback scopes and an active device are required.')
    if (response.status === 404) throw new Error('No active Spotify device was found. Open Spotify on a device, then refresh.')
    if (response.status < 200 || response.status >= 300) {
      throw new Error(text(payload?.error?.message) || `Spotify request failed with status ${response.status}.`)
    }
    return payload
  }

  async function refresh(): Promise<void> {
    if (loading.value) return
    loading.value = true
    try {
      const payload = (await spotify('/me/player')) as Playback | null
      player.value = playerState(payload)
      status.value = payload?.item
        ? `${payload.is_playing ? 'Playing' : 'Paused'} on ${player.value.deviceName}`
        : 'No active playback. Open Spotify on a device, then refresh.'
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      loading.value = false
    }
  }

  async function action(label: string, run: () => Promise<unknown>): Promise<void> {
    if (acting.value) return
    acting.value = true
    try {
      await run()
      const payload = (await spotify('/me/player')) as Playback | null
      player.value = playerState(payload)
      status.value = `${label} — ${player.value.isPlaying ? 'playing' : 'paused'} on ${player.value.deviceName}`
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      acting.value = false
    }
  }

  const playPause = () => action(player.value.isPlaying ? 'Paused' : 'Playing', () =>
    spotify(player.value.isPlaying ? '/me/player/pause' : '/me/player/play', 'PUT', {})
  )
  const next = () => action('Next track', () => spotify('/me/player/next', 'POST'))
  const previous = () => action('Previous track', () => spotify('/me/player/previous', 'POST'))
  let lastVolumeBucket = -1
  let pendingVolume: number | null = null
  let writingVolume = false
  function queueVolumeWrite(nextVolume: number): void {
    pendingVolume = Math.max(0, Math.min(100, Math.round(nextVolume)))
    if (writingVolume) return
    writingVolume = true
    void (async () => {
      while (pendingVolume !== null) {
        const volume = pendingVolume
        pendingVolume = null
        try {
          await spotify(`/me/player/volume?volume_percent=${encodeURIComponent(String(volume))}`, 'PUT')
          status.value = `Volume ${volume}% on ${player.value.deviceName}`
        } catch (error) {
          status.value = error instanceof Error ? error.message : String(error)
        }
      }
      writingVolume = false
    })()
  }

  function volumeSliderChanged(args: unknown): void {
    const event = args as { value?: number }
    if (typeof event.value !== 'number') return
    const bucket = Math.max(0, Math.min(100, Math.round(event.value * 20) * 5))
    player.value = { ...player.value, volume: bucket }
    if (bucket === lastVolumeBucket) return
    lastVolumeBucket = bucket
    queueVolumeWrite(bucket)
  }

  async function search(): Promise<void> {
    const needle = query.value.trim()
    if (!needle || searching.value) return
    searching.value = true
    try {
      const payload = await spotify(`/search?q=${encodeURIComponent(needle)}&type=track&limit=4`)
      results.value = ((payload?.tracks?.items ?? []) as SpotifyTrack[]).slice(0, 3).map(searchTrack).filter((track) => track.uri)
      status.value = results.value.length ? `Found ${results.value.length} tracks.` : 'No matching tracks.'
    } catch (error) {
      status.value = error instanceof Error ? error.message : String(error)
    } finally {
      searching.value = false
    }
  }

  async function playTrack(track: SearchTrack): Promise<void> {
    await action(`Playing “${clip(track.name, 32)}”`, () =>
      spotify('/me/player/play', 'PUT', { uris: [track.uri] })
    )
  }

  function labeledButton(label: string, onPress: () => void, variant: 'primary' | 'outline' | 'ghost' = 'outline', accessibilityLabel = label): unknown {
    /* Composite content keeps changing button text reactive in the current
       portable host; a plain label prop is applied only on the initial mount. */
    return ui.button({
      label: accessibilityLabel,
      variant,
      onPress,
      children: [
        ui.row({ paddingHorizontal: 12, paddingVertical: 8, main: 'center', cross: 'center' }, [
          ui.text({ content: label, size: 13, weight: variant === 'primary' ? 650 : 550 }),
        ]),
      ],
    })
  }

  function transportButton(label: string, onPress: () => void, primary = false, accessibilityLabel = label): unknown {
    const size = primary ? 58 : 42
    return ui.button({
      label: accessibilityLabel,
      variant: 'ghost',
      onPress,
      children: [
        ui.column({
          width: size,
          height: size,
          main: 'center',
          cross: 'center',
          background: primary ? '#f8fafc' : '#ffffff10',
          borderColor: primary ? '#f8fafc' : '#ffffff22',
          borderWidth: 1,
          cornerRadius: primary ? 29 : 21,
        }, [
          ui.text({
            content: acting.value && primary ? '…' : label,
            size: primary ? 24 : 17,
            weight: 750,
            color: primary ? '#020617' : '#e2e8f0',
            lineHeight: primary ? 28 : 20,
          }),
        ]),
      ],
    })
  }

  function progressRail(progress: number): unknown {
    return ui.column({ width: 270, height: 5, background: '#33415588', cornerRadius: 3 }, [
      ui.column({ width: Math.max(5, Math.round(270 * progress)), height: 5, background: '#f8fafc', cornerRadius: 3 }, []),
    ])
  }

  function nowPlayingCard(): unknown {
    const state = player.value
    const progress = state.durationMs > 0 ? Math.max(0, Math.min(1, state.progressMs / state.durationMs)) : 0
    return ui.column({ gap: 13, padding: 16, background: '#07111f', borderColor: '#1e3a5f', borderWidth: 1, cornerRadius: 22, shadow: true }, [
      ui.row({ gap: 15, cross: 'center' }, [
        state.imageUrl
          ? ui.image({ url: state.imageUrl, alt: state.album || 'Album artwork', width: 128, height: 128 })
          : ui.column({ width: 128, height: 128, background: '#102a43', cornerRadius: 16, main: 'center', cross: 'center' }, [
              ui.text({ content: '♪', size: 54, color: '#7dd3fc' }),
            ]),
        ui.column({ gap: 7, shrink: 1, main: 'center' }, [
          ui.row({ gap: 6, cross: 'center' }, [
            ui.circle({ diameter: 7, fill: state.isPlaying ? ACCENT : '#64748b' }),
            ui.text({ content: state.isPlaying ? 'PLAYING NOW' : state.empty ? 'SPOTIFY REMOTE' : 'PAUSED', size: 10, weight: 800, color: state.isPlaying ? ACCENT : '#94a3b8', lineHeight: 13 }),
          ]),
          ui.text({ content: clip(state.trackName, 34), size: 24, weight: 800, color: '#f8fafc', lineHeight: 29 }),
          ui.text({ content: clip(state.artists, 48), size: 14, weight: 550, color: state.empty ? MUTED : '#cbd5e1', lineHeight: 19 }),
          ui.text({ content: state.album ? clip(state.album, 48) : 'Open Spotify on a device, then refresh.', size: 11, color: '#7f8ea3', lineHeight: 15 }),
          ui.text({ content: state.deviceName, size: 10, weight: 650, color: '#38bdf8', lineHeight: 13 }),
        ]),
      ]),
      ui.column({ gap: 5 }, [
        ui.row({ main: 'space-between', cross: 'center' }, [
          ui.text({ content: formatMs(state.progressMs), size: 10, color: '#7f8ea3' }),
          ui.text({ content: formatMs(state.durationMs), size: 10, color: '#7f8ea3' }),
        ]),
        progressRail(progress),
      ]),
      ui.row({ gap: 18, main: 'center', cross: 'center' }, [
        transportButton('‹', previous, false, 'Previous track'),
        transportButton(state.isPlaying ? 'Ⅱ' : '▶', playPause, true, 'Play or pause'),
        transportButton('›', next, false, 'Next track'),
      ]),
      ui.row({ gap: 10, main: 'center', cross: 'center' }, [
        ui.text({ content: 'Volume', size: 10, weight: 650, color: '#7f8ea3' }),
        ui.slider({ value: Math.max(0, Math.min(1, state.volume / 100)), label: 'Volume', onChange: volumeSliderChanged }),
        ui.text({ content: `${state.volume}%`, size: 10, color: '#cbd5e1' }),
      ]),
    ])
  }

  function resultRow(track: SearchTrack): unknown {
    return ui.row({ gap: 10, main: 'space-between', cross: 'center', paddingVertical: 8, paddingHorizontal: 10, borderColor: line(), borderWidth: 1, cornerRadius: 12 }, [
      ui.row({ gap: 10, cross: 'center', shrink: 1 }, [
        track.imageUrl
          ? ui.image({ url: track.imageUrl, alt: track.name, width: 38, height: 38 })
          : ui.column({ width: 38, height: 38, background: '#1e293b', cornerRadius: 8 }, []),
        ui.column({ gap: 6, shrink: 1 }, [
          ui.text({ content: clip(track.name, 34), size: 13, weight: 650, color: ink(), lineHeight: 15 }),
          ui.text({ content: clip(track.artists, 40), size: 11, color: soft(), lineHeight: 13 }),
        ]),
      ]),
      labeledButton('Play', () => void playTrack(track), 'outline', 'Play track'),
    ])
  }

  try {
    const info = await logseq.App.getHostInfo()
    const mode = preferenceTheme(info)
    if (mode) themeMode.value = mode
  } catch {
    /* Hosts without theme projection keep the light defaults. */
  }
  void logseq.App.onThemeModeChanged((payload: Record<string, unknown>) => {
    const mode = preferenceTheme(payload)
    if (mode) themeMode.value = mode
  })

  await logseq.UI.popup({ key: 'main', title: 'Spotify Player', width: 0.44, height: 0.72, chrome: 'framed' }, () => {
    return ui.column({ gap: 12, padding: 4 }, [
      nowPlayingCard(),
      ui.text({ content: status.value, size: 12, color: tokenMissing.value ? failureColor() : soft(), lineHeight: 17 }),
      ui.column({ gap: 10, padding: 12, borderColor: line(), borderWidth: 1, cornerRadius: 14 }, [
        ui.row({ main: 'space-between', cross: 'center' }, [
          ui.text({ content: 'PLAY A TRACK', size: 10, weight: 750, color: soft() }),
          labeledButton(loading.value ? 'Refreshing…' : 'Refresh', () => void refresh(), 'outline', 'Refresh'),
        ]),
        ui.row({ gap: 8, cross: 'end' }, [
          ui.column({ widthViewport: 0.24 }, [
            ui.input({
              value: query,
              placeholder: 'Search Spotify tracks…',
              onChange: (args: any) => {
                query.value = String(args?.value ?? '')
              },
              onSubmit: () => void search(),
            }),
          ]),
          labeledButton(searching.value ? 'Searching…' : 'Search', () => void search(), 'primary', 'Search'),
        ]),
        ...(results.value.length
          ? [ui.column({ gap: 8 }, results.value.map(resultRow))]
          : [
              ui.column({ height: 104, main: 'center', cross: 'center', gap: 6 }, [
                ui.text({ content: searching.value ? 'Searching Spotify…' : 'Search results will appear here.', size: 13, weight: 600, color: ink() }),
                ui.text({ content: 'Pick a result to start it on the active Spotify device.', size: 11, color: soft() }),
              ]),
            ]),
      ]),
      ui.text({
        content: 'Controls the active Spotify device. Manual tokens expire.',
        size: 11,
        color: soft(),
        lineHeight: 16,
      }),
    ])
  })

  async function openPlayer(): Promise<void> {
    await logseq.UI.setPopupVisible('main', true)
    await refresh()
  }

  await logseq.App.registerToolbarItem(
    { key: 'spotify-player', label: 'Open Spotify player', icon: 'music' },
    openPlayer
  )
  await logseq.App.registerShortcut(
    { key: 'spotify-player-open', label: 'Open Spotify player', binding: 'ctrl+alt+m' },
    openPlayer
  )
  await logseq.App.registerCommandPalette(
    { key: 'spotify-player-palette', label: 'Spotify Player: open mini-player' },
    openPlayer
  )
})
