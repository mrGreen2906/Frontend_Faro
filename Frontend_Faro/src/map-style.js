/* ==========================================================
   FARO - Stile della mappa (blu navy come nel mockup Figma)
   ----------------------------------------------------------
   Usiamo MapLibre GL (mappe vettoriali, dati OpenStreetMap) con lo
   stile gratuito di OpenFreeMap: nessuna chiave API. Dopo il
   caricamento, applyFaroColors() ricolora TUTTI i livelli (sfondo,
   acqua, parchi, edifici, strade, nomi delle strade) con i colori
   qui sotto.

   PER CAMBIARE I COLORI modifica solo MAP_STYLE.colors.
   ========================================================== */
export const MAP_STYLE = {
    // Stile base (gratuito, senza chiave). Alternative: 'liberty' (più dettagliata), 'bright'
    styleUrl: 'https://tiles.openfreemap.org/styles/positron',

    zoom: 15.8,

    // Nasconde le icone dei punti di interesse (negozi, bar...) per tenere la mappa pulita
    hidePoi: true,

    colors: {
        background:  '#0f1c36',  // sfondo generale
        land:        '#12223f',  // isolati / terra
        water:       '#0a1530',  // acqua
        park:        '#142a4a',  // parchi e verde
        building:    '#172949',  // edifici
        roadMinor:   '#1f3457',  // vie secondarie e vicoli
        roadMid:     '#2c4872',  // strade di quartiere
        roadMajor:   '#3d5f90',  // strade principali
        roadCasing:  '#0f1c36',  // bordo delle strade
        boundary:    '#243a5e',  // confini
        rail:        '#1f3457',  // ferrovia
        label:       '#a9bddb',  // nomi delle strade
        labelMajor:  '#e3ecfb',  // nomi di città / quartieri
        halo:        '#0a1428'   // alone dietro le scritte (leggibilità)
    }
};

/* Sceglie il colore di un livello "fill" in base al suo nome */
function fillColorFor(id) {
    const c = MAP_STYLE.colors;
    if (/water|ocean|sea|lake|river/.test(id)) return c.water;
    if (/building/.test(id)) return c.building;
    if (/park|wood|forest|grass|garden|golf|pitch|cemetery|landcover|green|meadow|scrub|farm/.test(id)) return c.park;
    return c.land;
}

/* Sceglie il colore di un livello "line" in base al suo nome */
function lineColorFor(id) {
    const c = MAP_STYLE.colors;
    if (/water|river|stream|canal|ferry/.test(id)) return c.water;
    if (/boundary|admin|border/.test(id)) return c.boundary;
    if (/rail|transit|subway|tram/.test(id)) return c.rail;
    if (/casing|outline|bridge_.*_casing/.test(id)) return c.roadCasing;
    if (/motorway|trunk|primary|highway/.test(id)) return c.roadMajor;
    if (/secondary|tertiary/.test(id)) return c.roadMid;
    return c.roadMinor;   // tutto il resto (vie, sentieri, servizi...)
}

/* Ricolora tutto lo stile con i colori di MAP_STYLE.colors */
export function applyFaroColors(map) {
    const c = MAP_STYLE.colors;
    const paint = (id, prop, val) => { try { map.setPaintProperty(id, prop, val); } catch (e) {} };
    const layout = (id, prop, val) => { try { map.setLayoutProperty(id, prop, val); } catch (e) {} };

    map.getStyle().layers.forEach(layer => {
        const id = layer.id.toLowerCase();

        switch (layer.type) {
            case 'background':
                paint(layer.id, 'background-color', c.background);
                break;
            case 'fill':
                paint(layer.id, 'fill-color', fillColorFor(id));
                paint(layer.id, 'fill-outline-color', fillColorFor(id));
                break;
            case 'fill-extrusion':
                paint(layer.id, 'fill-extrusion-color', c.building);
                break;
            case 'line':
                paint(layer.id, 'line-color', lineColorFor(id));
                break;
            case 'hillshade':
            case 'raster':
                layout(layer.id, 'visibility', 'none');
                break;
            case 'symbol':
                if (MAP_STYLE.hidePoi && /poi|aeroway|airport|transit|station|rail/.test(id)) {
                    layout(layer.id, 'visibility', 'none');
                    break;
                }
                const major = /place|city|town|country|state|continent|suburb|neighbourhood|neighborhood/.test(id);
                paint(layer.id, 'text-color', major ? c.labelMajor : c.label);
                paint(layer.id, 'text-halo-color', c.halo);
                paint(layer.id, 'text-halo-width', 1.5);
                paint(layer.id, 'text-halo-blur', 0.5);
                break;
        }
    });
}
