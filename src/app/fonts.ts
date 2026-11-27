import { Climate_Crisis, Instrument_Sans, Instrument_Serif } from "next/font/google";

/**
 * Polices de la boutique. Pour un autre projet : changer les imports et
 * garder les noms de variables (--font-body / --font-heading / --font-display-face).
 */
const body = Instrument_Sans({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const heading = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-heading", display: "swap" });
const display = Climate_Crisis({ subsets: ["latin"], variable: "--font-display-face", display: "swap" });

export const fontVariables = [body.variable, heading.variable, display.variable].join(" ");
