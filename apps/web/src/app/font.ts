import {
  Montserrat,
  Hind,
  Caveat,
  Rozha_One,
  Darker_Grotesque,
  Alumni_Sans,
  Roboto,
} from "next/font/google";

export const montserrat = Montserrat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-montserrat",
  weight: ["100", "200", "300", "400", "500", "600", "700"],
});

export const hind = Hind({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-hind",
  weight: ["300", "400", "500", "600", "700"],
});

export const caveat = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caveat",
  weight: ["400", "500", "600", "700"],
});

export const rozhaOne = Rozha_One({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-rozhaone",
  weight: ["400"],
});

export const darkerGrotesque = Darker_Grotesque({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-darkergrotesque",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const alumniSans = Alumni_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-alumnusans",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

export const roboto = Roboto({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-roboto",
  weight: ["100", "200", "300", "400", "500", "600", "700", "800", "900"],
});
