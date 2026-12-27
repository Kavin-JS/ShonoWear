/*
  SHONOWEAR: your affiliate IDs, in one place. Every Amazon and Myntra link on the site is built from this file.
  These are public by nature (they appear in the links themselves), so they are safe in the code. Never put passwords here.
*/
export const AFFILIATE = {
  // Your Amazon.in Associates tag, for example 'yourname-21'. While it is the placeholder, links work but earn nothing.
  amazonTag: 'YOUR-TAG-21',

  // Myntra has no direct programme, so links go through a network (Cuelinks, EarnKaro, Admitad...).
  // Paste the network's deep-link format here. {url} becomes the encoded Myntra address, {id} our product id (optional, for reports).
  // Example shape only, copy the real one from your network:  'https://NETWORK-ADDRESS/?cid=YOUR-ID&subid={id}&url={url}'
  // Leave empty if you paste ready-made tracking links into each product instead.
  myntraTemplate: '',
};
