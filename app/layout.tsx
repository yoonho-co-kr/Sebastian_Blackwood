import type { Metadata } from "next";import { Cormorant_Garamond, Inter } from "next/font/google";import "./globals.css";
const serif=Cormorant_Garamond({subsets:["latin","latin-ext"],variable:"--font-serif",weight:["500","600","700"]});const sans=Inter({subsets:["latin","latin-ext"],variable:"--font-sans"});
export const metadata:Metadata={title:"The Blackwood Affair",description:"A private gathering"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body className={`${serif.variable} ${sans.variable}`}>{children}</body></html>}
