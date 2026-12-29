import type { AvatarColor } from '../../profile/avatar'

// Colours of the avatar. `text` is the colour of letters (and of the face of the Thumbs character) on that background, chosen so they can be read.
// Their names are in the texts of each language, like 'avatar.color.blue'.
export const AVATAR_PALETTE: Record<AvatarColor, { hex: string; dark: string; text: string }> = {
  mustard: { hex: '#e8a317', dark: '#b57d0c', text: '#1f2430' },
  blue: { hex: '#1e5aa8', dark: '#154483', text: '#ffffff' },
  brick: { hex: '#c4512f', dark: '#8f3a21', text: '#ffffff' },
  green: { hex: '#2f8a5b', dark: '#1f6140', text: '#ffffff' },
  teal: { hex: '#1c8c8c', dark: '#136363', text: '#ffffff' },
  plum: { hex: '#7a3e8e', dark: '#552a64', text: '#ffffff' },
  coral: { hex: '#e0706a', dark: '#b04a45', text: '#1f2430' },
  ink: { hex: '#2b3140', dark: '#12151c', text: '#ffffff' },
}