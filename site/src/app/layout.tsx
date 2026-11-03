import type { Metadata } from 'next';
import './globals.css';
import {StudioProvider} from '../features/studio/provider';
export const metadata: Metadata = {title:'Revido Kit — Build something beautiful',description:'Free React components and an AI page composer.'};
export default function RootLayout({children}:{children: React.ReactNode}) {return <html lang="en"><body><StudioProvider>{children}</StudioProvider></body></html>}
