// Tote interface for tote-details and home
export interface ToteResponse {
  contents: Tote;
}
export interface Tote {
  barcode: string;
  article: Article;
  quantity: number;
}

// Article interface (structure based on usage in tote-details and home)
export interface Article {
  // Add fields as per your backend or API response
  id?: string;
  name?: string;
  [key: string]: any;
}

// Report Issue navigation state
export interface ReportIssueState {
  quantity: number;
  issue: string;
}

// Navigation state for tote-details
export interface ToteDetailsState {
  article: Article;
  quantity: number;
}
export interface IRes {
  message: string;
}
