import { Linking } from 'react-native';

/** Every plans button calls this. It does nothing until the app has its own plans page. */
export const openPlans = () => {};

// These open the WhatsApp and Instagram apps when the phone has them.
export const openWhatsApp = () => void Linking.openURL('https://wa.me/966539869809');
export const openInstagram = () => void Linking.openURL('https://www.instagram.com/nextday.sa');
