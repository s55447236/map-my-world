
export interface CountryData {
  id: string;
  name: string;
  chineseName: string;
  area: number; // in square kilometers
}

export interface ConquestState {
  conqueredIds: Set<string>;
  totalArea: number;
  latestConquest: string | null;
}

export interface Proclamation {
  title: string;
  message: string;
}
