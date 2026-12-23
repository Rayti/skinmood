import '@fontsource/figtree/400.css';
import '@fontsource/figtree/500.css';
import '@fontsource/figtree/600.css';
import '@fontsource/figtree/700.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';
import { startStats } from './lib/stats';
import { startSound } from './lib/sound.svelte';

startStats();
startSound();

export default mount(App, { target: document.getElementById('app')! });
