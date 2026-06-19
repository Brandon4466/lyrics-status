"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PlaybackStateUpdater = void 0;
class PlaybackStateUpdater {
    constructor(playbackState, lyricsFetcher) {
        this.playbackState = playbackState;
        this.lyricsFetcher = lyricsFetcher;
    }
    updateFromExternal(data) {
        return __awaiter(this, void 0, void 0, function* () {
            const playbackState = this.playbackState;
            playbackState.isPlaying = true; // Assuming if we get data, it is playing
            // Data mapping
            const title = data.title || "Unknown Title";
            const artist = data.artist || "Unknown Artist";
            const position = data.position || 0;
            const duration = data.duration || 0;
            playbackState.songProgress = position * 1000;
            playbackState.songDuration = duration * 1000;
            if (playbackState.songName !== title || playbackState.songAuthor !== artist) {
                playbackState.songName = title;
                playbackState.songAuthor = artist;
                playbackState.songId = title + artist; // Simple ID generation
                playbackState.lyrics = yield this.lyricsFetcher.fetchLyrics(playbackState.songName, playbackState.songAuthor);
                playbackState.currentLine = null;
                playbackState.hasLyrics = !!playbackState.lyrics;
            }
            if (this.lyricsFetcher.lastFetchedFor !== (playbackState.songName + playbackState.songAuthor)) {
                playbackState.lyrics = yield this.lyricsFetcher.fetchLyrics(playbackState.songName, playbackState.songAuthor);
            }
        });
    }
}
exports.PlaybackStateUpdater = PlaybackStateUpdater;
