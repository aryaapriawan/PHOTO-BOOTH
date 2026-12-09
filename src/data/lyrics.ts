export interface SongLyric {
  id: number;
  startTime: number; // in seconds
  endTime: number;   // in seconds
  text: string;
}

export const SONG_DURATION = 54; // Total seconds of SOUND LAGU BUAT WEB INI 1.mp4

// Exact lyrics and millisecond timestamps from Shane Filan - Beautiful in White (SOUND LAGU BUAT WEB INI 1.mp4)
export const synchronizedLyrics: SongLyric[] = [
  { id: 1,  startTime: 0.0,  endTime: 3.2,  text: "What we have is timeless" },
  { id: 2,  startTime: 3.2,  endTime: 6.2,  text: "My love is endless" },
  { id: 3,  startTime: 6.2,  endTime: 9.2,  text: "And with this ring, I" },
  { id: 4,  startTime: 9.2,  endTime: 12.2, text: "Say to the world" },
  { id: 5,  startTime: 12.2, endTime: 15.2, text: "You're my every reason" },
  { id: 6,  startTime: 15.2, endTime: 18.2, text: "You're all that I believe in" },
  { id: 7,  startTime: 18.2, endTime: 21.2, text: "With all my heart, I" },
  { id: 8,  startTime: 21.2, endTime: 25.0, text: "Mean every word" },
  { id: 9,  startTime: 25.0, endTime: 30.0, text: "So as long as I live, I'll love you" },
  { id: 10, startTime: 30.0, endTime: 33.2, text: "Will have and hold you" },
  { id: 11, startTime: 33.2, endTime: 38.2, text: "You look so beautiful in white" },
  { id: 12, startTime: 38.2, endTime: 43.0, text: "And from now 'til my very last breath" },
  { id: 13, startTime: 43.0, endTime: 46.2, text: "This day I'll cherish" },
  { id: 14, startTime: 46.2, endTime: 51.0, text: "You look so beautiful in white" },
  { id: 15, startTime: 51.0, endTime: 54.0, text: "Tonight... ♡" },
];

// Mapping for all 24 memories from DRAF FOTO FOTO DAN URUTAN
export const memoryLyricsMap: Record<number, number[]> = {
  1:  [1],  // Photo 1: What we have is timeless
  2:  [2],  // Photo 2: My love is endless
  3:  [3],  // Photo 3: And with this ring, I
  4:  [4],  // Photo 4: Say to the world
  5:  [5],  // Photo 5: You're my every reason
  6:  [6],  // Photo 6: You're all that I believe in
  7:  [7],  // Photo 7: With all my heart, I
  8:  [8],  // Photo 8: Mean every word
  9:  [9],  // Photo 9: So as long as I live, I'll love you
  10: [10], // Photo 10: Will have and hold you
  11: [11], // Photo 11: You look so beautiful in white
  12: [12], // Photo 12: And from now 'til my very last breath
  13: [13], // Photo 13: This day I'll cherish
  14: [14], // Photo 14: You look so beautiful in white
  15: [15], // Photo 15: Tonight... ♡
  16: [9],  // Photo 16: So as long as I live, I'll love you
  17: [10], // Photo 17: Will have and hold you
  18: [11], // Photo 18: You look so beautiful in white
  19: [12], // Photo 19: And from now 'til my very last breath
  20: [13], // Photo 20: This day I'll cherish
  21: [14], // Photo 21: You look so beautiful in white
  22: [11], // Photo 22: You look so beautiful in white
  23: [12], // Photo 23: And from now 'til my very last breath
  24: [15], // Photo 24: Tonight... ♡
};
