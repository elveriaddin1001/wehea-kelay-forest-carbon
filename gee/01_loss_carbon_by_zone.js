// =====================================================================
// 01 - Forest loss & biomass by zone, Wehea-Kelay landscape (2001-2025)
// Outputs (Google Drive, CSV):
//   wk_loss_by_year_zone.csv   zone, year, loss_ha
//   wk_zone_summary.csv        zone, area_ha, forest2000_ha, loss_total_ha,
//                              agb_mean, agb_se_mean, agb_sd, n_cells
// =====================================================================

// ---------- PARAMETERS ----------
var AOI_ASSET      = 'users/YOUR_ACCOUNT/wehea_kelay_aoi';   // data/wehea_kelay_aoi.geojson, uploaded as a table asset
var CANOPY_MIN     = 30;      // % canopy cover defining "forest" in 2000 (sensitivity: rerun with 60)
var USE_HL         = false;   // true after drawing HL Wehea as hl_wehea
var GFC_ID         = 'UMD/hansen/global_forest_change_2025_v1_13';
var GEDI_ID        = 'LARSE/GEDI/GEDI04_B_002';
var EXPORT_FOLDER  = 'wehea_kelay_forest_carbon';

// ---------- 1. Zones ----------
// Hutan Lindung Wehea is NOT in WDPA (checked Dec 2026). Zones used: district parts of the AOI.
// Optional: digitize HL Wehea (Fig. 3 in the book), name the drawn layer hl_wehea, set USE_HL = true.
var aoi = ee.FeatureCollection(AOI_ASSET).geometry();
var kab = ee.FeatureCollection('FAO/GAUL/2015/level2')
  .filter(ee.Filter.inList('ADM2_NAME', ['Kutai Timur', 'Berau'])).filterBounds(aoi);
var zoneList = [
  ee.Feature(aoi, {zone: 'landscape_total'}),
  ee.Feature(kab.filter(ee.Filter.eq('ADM2_NAME', 'Kutai Timur')).geometry().intersection(aoi, 100),
             {zone: 'kutai_timur_part'}),
  ee.Feature(kab.filter(ee.Filter.eq('ADM2_NAME', 'Berau')).geometry().intersection(aoi, 100),
             {zone: 'berau_part'})
];
if (USE_HL) {
  var hl = hl_wehea.intersection(aoi, 100);
  zoneList.push(ee.Feature(hl, {zone: 'protected_forest'}));
  zoneList.push(ee.Feature(aoi.difference(hl, 100), {zone: 'rest_of_landscape'}));
  print('HL Wehea area (ha), book reference ~38,000:', hl.area(100).divide(1e4));
}
var zones = ee.FeatureCollection(zoneList);

// ---------- 2. Forest & loss layers ----------
var gfc       = ee.Image(GFC_ID);
var forest00  = gfc.select('treecover2000').gte(CANOPY_MIN);
var loss      = gfc.select('loss').and(forest00);
var lossYear  = gfc.select('lossyear');
var haImg     = ee.Image.pixelArea().divide(1e4);

// ---------- 3. Annual loss per zone ----------
var lossByYear = zones.map(function (z) {
  var grouped = haImg.addBands(lossYear).updateMask(loss).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'code'}),
    geometry: z.geometry(), scale: 30, maxPixels: 1e13, tileScale: 4
  });
  return ee.FeatureCollection(ee.List(grouped.get('groups')).map(function (g) {
    g = ee.Dictionary(g);
    return ee.Feature(null, {
      zone: z.get('zone'),
      year: ee.Number(g.get('code')).add(2000),
      loss_ha: g.get('sum')
    });
  }));
}).flatten();

// ---------- 4. Zone summary + GEDI biomass of never-cleared forest ----------
var gedi   = ee.Image(GEDI_ID).select(['MU', 'SE']);
var intact = forest00.and(gfc.select('loss').not());   // forest in 2000, no loss through 2025

var summary = zones.map(function (z) {
  var g = z.geometry();
  var areas = haImg.addBands(haImg.updateMask(forest00)).addBands(haImg.updateMask(loss))
    .rename(['area_ha', 'forest2000_ha', 'loss_total_ha'])
    .reduceRegion({reducer: ee.Reducer.sum(), geometry: g, scale: 30,
                   maxPixels: 1e13, tileScale: 4});
  // GEDI at native 1 km; a cell counts if most of it is intact forest
  var intactFrac = intact.reduceResolution({reducer: ee.Reducer.mean(), maxPixels: 2048})
                         .reproject({crs: gedi.projection()});
  var agb = gedi.updateMask(intactFrac.gte(0.5)).reduceRegion({
    reducer: ee.Reducer.mean().combine(ee.Reducer.stdDev(), null, true)
                              .combine(ee.Reducer.count(), null, true),
    geometry: g, crs: gedi.projection(), maxPixels: 1e10
  });
  return z.set(areas).set({
    agb_mean:    agb.get('MU_mean'),     // Mg/ha
    agb_sd:      agb.get('MU_stdDev'),   // spatial variability across cells
    agb_se_mean: agb.get('SE_mean'),     // mean per-cell standard error
    n_cells:     agb.get('MU_count')
  }).setGeometry(null);
});

print('Zone summary:', summary);
print('Annual loss (first rows):', lossByYear.limit(10));

// ---------- 5. Map ----------
Map.centerObject(aoi, 9);
Map.setOptions('SATELLITE');
Map.addLayer(forest00.selfMask().clip(aoi), {palette: '1a9850', opacity: 0.5}, 'Forest 2000');
Map.addLayer(lossYear.updateMask(loss).clip(aoi),
             {min: 1, max: 25, palette: ['yellow', 'orange', 'red']}, 'Loss year 2001-2025');
Map.addLayer(ee.Image().paint(zones.filter(ee.Filter.neq('zone', 'landscape_total')), 0, 2),
             {palette: 'white'}, 'Zones');

// ---------- 6. Export ----------
Export.table.toDrive({collection: lossByYear, description: 'wk_loss_by_year_zone',
  folder: EXPORT_FOLDER, fileFormat: 'CSV', selectors: ['zone', 'year', 'loss_ha']});
Export.table.toDrive({collection: summary, description: 'wk_zone_summary',
  folder: EXPORT_FOLDER, fileFormat: 'CSV',
  selectors: ['zone', 'area_ha', 'forest2000_ha', 'loss_total_ha',
              'agb_mean', 'agb_se_mean', 'agb_sd', 'n_cells']});
