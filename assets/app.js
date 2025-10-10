import { createApp, ref, computed, onMounted } from 'https://unpkg.com/vue@3/dist/vue.esm-browser.js';

createApp({
  setup() {
    const API = 'https://restcountries.com/v3.1/all?fields=name,flags,capital,region,subregion,population,languages,currencies';

    const countries = ref([]);
    const loading = ref(false);
    const error = ref('');
    const query = ref('');
    const region = ref('All');
    const regions = ref(['Africa','Americas','Asia','Europe','Oceania','Antarctic']);

    onMounted(async () => {
      loading.value = true;
      try {
        const res = await fetch(API);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        countries.value = data.sort((a,b) => a.name.common.localeCompare(b.name.common));
      } catch (e) {
        error.value = 'No se pudo cargar la API. Intenta nuevamente más tarde.';
        console.error(e);
      } finally {
        loading.value = false;
      }
    });

    const filtered = computed(() => {
      const q = query.value.trim().toLowerCase();
      return countries.value.filter(c => {
        const matchesRegion = region.value === 'All' || c.region === region.value;
        const haystack = [
          c.name?.common,
          (c.capital || []).join(', '),
          Object.values(c.languages || {}).join(', '),
          ...Object.values(c.currencies || {}).map(cur => cur?.name || '')
        ].join(' ').toLowerCase();
        const matchesQuery = q === '' || haystack.includes(q);
        return matchesRegion && matchesQuery;
      });
    });

    function formatPopulation(n){ return Number(n).toLocaleString('es-MX'); }
    function langList(obj){ return Object.values(obj || {}).join(', ') || '—'; }
    function currencyList(obj){
      return Object.values(obj || {}).map(c => (c?.name || '') + (c?.symbol ? ` (${c.symbol})` : '')).join(', ') || '—';
    }

    return { countries, loading, error, query, region, regions, filtered, formatPopulation, langList, currencyList };
  }
}).mount('#app');
