import { PlaybackState } from "./PlaybackState"
import { LyricsFetcher } from "./LyricsFetcher"
import { SpotifyService } from "./SpotifyService"
import { Settings } from "./Settings"
import { ExternalAuthServerAPI } from "./ExternalAuthServerAPI"

interface PlaybackResponse {
    item: {
        name: string
        id: string

        artists: {
            name: string
        }[]

        duration_ms: number
    }

    progress_ms: number

    is_playing: boolean
}

export class PlaybackStateUpdater {
    public playbackState: PlaybackState

    public lyricsFetcher: LyricsFetcher

    constructor(playbackState: PlaybackState, lyricsFetcher: LyricsFetcher) {
        this.playbackState = playbackState

        this.lyricsFetcher = lyricsFetcher
    }

    public async updateFromExternal(data: any): Promise<void> {
        const playbackState = this.playbackState

        playbackState.isPlaying = true // Assuming if we get data, it is playing
        
        // Data mapping
        const title = data.title || "Unknown Title"
        const artist = data.artist || "Unknown Artist"
        const position = data.position || 0
        const duration = data.duration || 0

        playbackState.songProgress = position * 1000
        playbackState.songDuration = duration * 1000

        if (playbackState.songName !== title || playbackState.songAuthor !== artist) {
            playbackState.songName = title
            playbackState.songAuthor = artist

            playbackState.songId = title + artist // Simple ID generation
            
            playbackState.lyrics = await this.lyricsFetcher.fetchLyrics(playbackState.songName, playbackState.songAuthor)
            playbackState.currentLine = null
            playbackState.hasLyrics = !!playbackState.lyrics;
        }

        if (this.lyricsFetcher.lastFetchedFor !== (playbackState.songName + playbackState.songAuthor)) {
             playbackState.lyrics = await this.lyricsFetcher.fetchLyrics(playbackState.songName, playbackState.songAuthor)
        }
    }
}
