export type Tone = "indigo" | "green" | "ruby" | "orange" | "cyan";

export interface Metric {
  label: string;
  value: string;
  delta: string;
  tone?: Tone;
}
