const YOUTUBE_REGEX = /^(https?:\/\/)?(www\.)?(youtube\.com\/(watch\?v=|shorts\/)|youtu\.be\/)[\w-]{11}([&?].*)?$/i;

export const isValidYoutubeUrl = (url: string): boolean => YOUTUBE_REGEX.test(url.trim());
