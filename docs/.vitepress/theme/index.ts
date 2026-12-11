import { defineAsyncComponent } from 'vue';
import type { Theme } from 'vitepress';
import Layout from './Layout.vue';
import './styles/main.css';

// Eager lightweight components needed immediately above-the-fold or on most pages
import KBridgeHero from './components/KBridgeHero.vue';
import FlagshipGuangsuyun from './components/FlagshipGuangsuyun.vue';
import FaqSection from './components/FaqSection.vue';
import CommercialCta from './components/CommercialCta.vue';

// Async code-split heavy data & interactive workbench components (SSR-safe in Vue 3 / VitePress)
const KBridgeCompatibility = defineAsyncComponent(() => import('./components/KBridgeCompatibility.vue'));
const KCompareTool = defineAsyncComponent(() => import('./components/KCompareTool.vue'));
const KDiagnosticsTool = defineAsyncComponent(() => import('./components/KDiagnosticsTool.vue'));
const EvidenceGallery = defineAsyncComponent(() => import('./components/EvidenceGallery.vue'));
const KChartObservatory = defineAsyncComponent(() => import('./components/KChartObservatory.vue'));
const PagefindSearch = defineAsyncComponent(() => import('./components/PagefindSearch.vue'));
const BrandDirectory = defineAsyncComponent(() => import('./components/BrandDirectory.vue'));
const ClientDirectory = defineAsyncComponent(() => import('./components/ClientDirectory.vue'));
const AiDirectory = defineAsyncComponent(() => import('./components/AiDirectory.vue'));
const ResourceDirectory = defineAsyncComponent(() => import('./components/ResourceDirectory.vue'));
const PricingTable = defineAsyncComponent(() => import('./components/PricingTable.vue'));

export default {
  Layout,
  enhanceApp({ app }) {
    app.component('KBridgeHero', KBridgeHero);
    app.component('FlagshipGuangsuyun', FlagshipGuangsuyun);
    app.component('KBridgeCompatibility', KBridgeCompatibility);
    app.component('KCompareTool', KCompareTool);
    app.component('KDiagnosticsTool', KDiagnosticsTool);
    app.component('EvidenceGallery', EvidenceGallery);
    app.component('KChartObservatory', KChartObservatory);
    app.component('PagefindSearch', PagefindSearch);
    app.component('BrandDirectory', BrandDirectory);
    app.component('ClientDirectory', ClientDirectory);
    app.component('AiDirectory', AiDirectory);
    app.component('ResourceDirectory', ResourceDirectory);
    app.component('PricingTable', PricingTable);
    app.component('FaqSection', FaqSection);
    app.component('CommercialCta', CommercialCta);
  }
} satisfies Theme;
