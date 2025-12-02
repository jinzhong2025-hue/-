export interface SearchParams {
  companyName: string;
  industry: string;
  myErpProduct: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}

export interface AnalysisResult {
  rawText: string;
  groundingChunks: GroundingChunk[];
}

export enum AnalysisSection {
  CURRENT_ERP = 'Current ERP & Tech Stack',
  IT_NEWS = 'IT Intelligence & Events',
  VENDORS = 'Vendor Ecosystem',
  INDUSTRY_LEADERS = 'Industry Benchmarks',
  SALES_PITCH = 'Sales Battlecard',
}

export interface ParsedReport {
  [AnalysisSection.CURRENT_ERP]: string;
  [AnalysisSection.IT_NEWS]: string;
  [AnalysisSection.VENDORS]: string;
  [AnalysisSection.INDUSTRY_LEADERS]: string;
  [AnalysisSection.SALES_PITCH]: string;
}

export type UserRole = 'ADMIN' | 'SALES_REP';

export interface User {
  id: string;
  name: string;
  role: UserRole;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  userId: string;
  userName: string;
  params: SearchParams;
  result: AnalysisResult;
}

export interface SavedSearch {
  id: string;
  timestamp: number;
  name: string;
  params: SearchParams;
}