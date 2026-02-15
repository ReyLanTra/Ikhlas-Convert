export interface ConvertRequest {
  url: string;
}

export interface ConvertSuccessResponse {
  success: true;
  title: string;
  thumbnail: string;
  duration: number;
  downloadUrl: string;
}

export interface ErrorResponse {
  success: false;
  error: string;
}

export type ConvertResponse = ConvertSuccessResponse | ErrorResponse;

export interface VideoMetadata {
  id: string;
  title: string;
  thumbnail: string;
  duration: number;
}
